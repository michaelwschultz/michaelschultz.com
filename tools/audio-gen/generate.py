#!/usr/bin/env python3
"""Generate pre-rendered MP3 audio + exact sentence timings for blog posts using Qwen3-TTS or F5-TTS."""

from __future__ import annotations

import argparse
import json
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
import torch

SCRIPT_DIR = Path(__file__).resolve().parent
VOICES_DIR = SCRIPT_DIR / "voices"

CUSTOM_VOICE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
BASE_CLONE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"

AUDIO_EXTENSIONS = (".wav", ".flac", ".m4a", ".mp3", ".ogg", ".webm")

BUILTIN_SPEAKERS = {
    "ryan": "Ryan",
    "aiden": "Aiden",
    "vivian": "Vivian",
    "serena": "Serena",
    "uncle_fu": "Uncle_Fu",
    "dylan": "Dylan",
    "eric": "Eric",
    "ono_anna": "Ono_Anna",
    "sohee": "Sohee",
}

DEFAULT_INSTRUCT = (
    "Warm, clear, natural conversational American English essay narration at a steady pace."
)


def trim_and_fade(
    wav: np.ndarray,
    sr: int,
    threshold_db: float = -42.0,
    pad_ms: float = 35.0,
    fade_ms: float = 15.0,
) -> np.ndarray:
    """Trim leading/trailing dead silence and apply short edge fades to avoid clicks."""
    audio = np.asarray(wav, dtype=np.float32).squeeze()
    if audio.ndim > 1:
        audio = audio.mean(axis=-1)
    if audio.size == 0:
        return audio

    peak = float(np.max(np.abs(audio)))
    if peak < 1e-6:
        return np.zeros(int(sr * 0.1), dtype=np.float32)

    threshold = peak * (10.0 ** (threshold_db / 20.0))
    active = np.flatnonzero(np.abs(audio) >= threshold)
    if active.size == 0:
        return audio

    pad = int(sr * (pad_ms / 1000.0))
    start = max(0, int(active[0]) - pad)
    end = min(audio.size, int(active[-1]) + 1 + pad)
    trimmed = audio[start:end].copy()

    fade_samples = min(int(sr * (fade_ms / 1000.0)), trimmed.size // 4)
    if fade_samples > 1:
        ramp = 0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, fade_samples, dtype=np.float32)))
        trimmed[:fade_samples] *= ramp
        trimmed[-fade_samples:] *= ramp[::-1]

    # Gentle per-sentence RMS leveling so volume doesn't drift across a long article.
    rms = float(np.sqrt(np.mean(trimmed**2)))
    if rms > 1e-4:
        target_rms = 0.08
        gain = min(target_rms / rms, 3.0)
        trimmed = np.clip(trimmed * gain, -0.95, 0.95)

    return trimmed


def probe_duration_seconds(path: Path) -> float | None:
    """Read exact encoded duration from ffprobe if available."""
    try:
        out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            text=True,
        ).strip()
        value = float(out)
        return value if value > 0 else None
    except Exception:
        return None


def encode_mp3(wav_path: Path, mp3_path: Path) -> None:
    """Apply broadcast loudness normalization and encode 64 kbps CBR mono MP3."""
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(wav_path),
        "-af",
        "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ac",
        "1",
        "-ar",
        "24000",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "64k",
        "-write_xing",
        "1",
        str(mp3_path),
    ]
    subprocess.run(cmd, check=True)


def find_voice_reference(voice: str, temp_dir: Path) -> tuple[Path, str]:
    """Locate `tools/audio-gen/voices/<voice>.(wav|m4a|mp3|...)` and normalize to 24kHz mono WAV."""
    source_path: Path | None = None
    for ext in AUDIO_EXTENSIONS:
        candidate = VOICES_DIR / f"{voice}{ext}"
        if candidate.exists():
            source_path = candidate
            break

    if source_path is None:
        tried = ", ".join(f"{voice}{ext}" for ext in AUDIO_EXTENSIONS)
        raise FileNotFoundError(
            f"Voice sample not found in {VOICES_DIR} (looked for: {tried})."
        )

    ref_txt_path = VOICES_DIR / f"{voice}.txt"
    ref_text = ref_txt_path.read_text(encoding="utf-8").strip() if ref_txt_path.exists() else ""

    # Normalize to clean 24 kHz mono PCM WAV so both Qwen3-TTS and F5-TTS read it identically.
    normalized_wav = temp_dir / f"{voice}.ref.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(source_path),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-c:a",
            "pcm_s16le",
            str(normalized_wav),
        ],
        check=True,
    )
    return normalized_wav, ref_text


def pick_device() -> tuple[str, torch.dtype]:
    if torch.cuda.is_available():
        return "cuda:0", torch.bfloat16
    mps = getattr(torch.backends, "mps", None)
    if mps is not None and mps.is_available():
        return "mps", torch.float32
    return "cpu", torch.float32


def load_qwen3_synthesizer(voice: str, instruct: str, temp_dir: Path):
    from qwen_tts import Qwen3TTSModel

    device, dtype = pick_device()
    print(f"[qwen3] Using device={device}, dtype={dtype}", flush=True)

    normalized = voice.strip().lower()
    if normalized in BUILTIN_SPEAKERS:
        speaker = BUILTIN_SPEAKERS[normalized]
        style = instruct.strip() or DEFAULT_INSTRUCT
        print(f"[qwen3] Loading {CUSTOM_VOICE_MODEL} (speaker={speaker})...", flush=True)
        model = Qwen3TTSModel.from_pretrained(
            CUSTOM_VOICE_MODEL,
            device_map=device,
            dtype=dtype,
            attn_implementation="sdpa",
        )

        def synth(text: str, seed: int) -> tuple[np.ndarray, int]:
            torch.manual_seed(seed)
            if torch.cuda.is_available():
                torch.cuda.manual_seed_all(seed)
            wavs, sr = model.generate_custom_voice(
                text=text,
                language="English",
                speaker=speaker,
                instruct=style,
            )
            return wavs[0], int(sr)

        return f"qwen3-{normalized}", synth

    ref_wav, ref_text = find_voice_reference(voice, temp_dir)
    print(f"[qwen3] Loading {BASE_CLONE_MODEL} for voice clone '{voice}'...", flush=True)
    model = Qwen3TTSModel.from_pretrained(
        BASE_CLONE_MODEL,
        device_map=device,
        dtype=dtype,
        attn_implementation="sdpa",
    )

    print("[qwen3] Encoding reusable voice clone prompt...", flush=True)
    clone_prompt = model.create_voice_clone_prompt(
        ref_audio=str(ref_wav),
        ref_text=ref_text if ref_text else None,
        x_vector_only_mode=not bool(ref_text),
    )

    def synth_clone(text: str, seed: int) -> tuple[np.ndarray, int]:
        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)
        wavs, sr = model.generate_voice_clone(
            text=text,
            language="English",
            voice_clone_prompt=clone_prompt,
        )
        return wavs[0], int(sr)

    return f"qwen3-clone-{normalized}", synth_clone


def load_f5_synthesizer(voice: str, temp_dir: Path):
    from f5_tts.api import F5TTS

    raw_device, _dtype = pick_device()
    device = "cuda" if raw_device.startswith("cuda") else raw_device
    ref_wav, ref_text = find_voice_reference(voice, temp_dir)
    if not ref_text:
        print(
            f"[f5] Note: {VOICES_DIR / f'{voice}.txt'} not found; F5-TTS will auto-transcribe the reference clip.",
            flush=True,
        )

    print(f"[f5] Loading F5TTS_v1_Base on device={device} for voice '{voice}'...", flush=True)
    model = F5TTS(model="F5TTS_v1_Base", device=device)

    def synth_f5(text: str, seed: int) -> tuple[np.ndarray, int]:
        wav, sr, _spec = model.infer(
            ref_file=str(ref_wav),
            ref_text=ref_text,
            gen_text=text,
            seed=seed,
            nfe_step=32,
            cfg_strength=2.0,
            remove_silence=False,
            show_info=lambda *_args, **_kwargs: None,
        )
        return np.asarray(wav, dtype=np.float32), int(sr)

    return f"f5-{voice.strip().lower()}", synth_f5


def load_synthesizer(engine: str, voice: str, instruct: str, temp_dir: Path):
    normalized_engine = engine.strip().lower()
    if normalized_engine == "qwen3":
        return load_qwen3_synthesizer(voice, instruct, temp_dir)
    if normalized_engine == "f5":
        return load_f5_synthesizer(voice, temp_dir)
    raise ValueError(f"Unsupported engine '{engine}'. Choose 'qwen3' or 'f5'.")


def generate_one(
    input_path: Path,
    out_mp3: Path,
    out_timings: Path,
    voice_label: str,
    synthesize,
    seed: int,
    max_sentences: int | None = None,
) -> None:
    payload: dict[str, Any] = json.loads(input_path.read_text(encoding="utf-8"))
    slug: str = payload["slug"]
    items: list[dict[str, Any]] = payload["sentences"]
    if max_sentences is not None and max_sentences > 0:
        items = items[:max_sentences]
    if not items:
        raise ValueError(f"No sentences found in {input_path}")

    started = time.time()
    print(f"\n--- Synthesizing '{slug}' ({len(items)} sentences, {voice_label}) ---", flush=True)

    segments: list[np.ndarray] = []
    timings: list[dict[str, Any]] = []
    sample_rate: int | None = None
    cursor_samples = 0

    total = len(items)
    for idx, item in enumerate(items, start=1):
        spoken = str(item.get("spokenText") or item["text"]).strip()
        display_text = str(item["text"]).strip()
        pause_ms = float(item.get("pauseAfterMs", 220))

        t0 = time.time()
        wav, sr = synthesize(spoken, seed)
        if sample_rate is None:
            sample_rate = sr
        elif sr != sample_rate:
            raise RuntimeError(f"Inconsistent sample rate: expected {sample_rate}, got {sr}")

        cleaned = trim_and_fade(wav, sr)
        start_sec = cursor_samples / sr
        cursor_samples += cleaned.size
        end_sec = cursor_samples / sr

        segments.append(cleaned)
        timings.append(
            {
                "text": display_text,
                "start": round(start_sec, 3),
                "end": round(end_sec, 3),
            }
        )

        if idx < total and pause_ms > 0:
            silence = np.zeros(int(sr * (pause_ms / 1000.0)), dtype=np.float32)
            segments.append(silence)
            cursor_samples += silence.size

        elapsed_s = time.time() - t0
        audio_s = cleaned.size / sr
        preview = display_text[:60] + ("…" if len(display_text) > 60 else "")
        print(f"[{idx}/{total}] {audio_s:.1f}s audio in {elapsed_s:.1f}s — {preview}", flush=True)

    assert sample_rate is not None
    full_audio = np.concatenate(segments)
    raw_duration = full_audio.size / sample_rate

    with tempfile.TemporaryDirectory() as tmpdir:
        wav_path = Path(tmpdir) / f"{slug}.wav"
        sf.write(wav_path, full_audio, sample_rate, subtype="FLOAT")
        print(f"Encoding 64 kbps CBR mono MP3 -> {out_mp3}", flush=True)
        encode_mp3(wav_path, out_mp3)

    encoded_duration = probe_duration_seconds(out_mp3) or raw_duration
    if raw_duration > 0 and abs(encoded_duration - raw_duration) / raw_duration > 0.002:
        scale = encoded_duration / raw_duration
        for entry in timings:
            entry["start"] = round(entry["start"] * scale, 3)
            entry["end"] = round(entry["end"] * scale, 3)

    out_timings.parent.mkdir(parents=True, exist_ok=True)
    manifest = {
        "version": 1,
        "slug": slug,
        "voice": voice_label,
        "duration": round(encoded_duration, 3),
        "sentences": timings,
    }
    out_timings.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    mp3_kb = out_mp3.stat().st_size / 1024.0
    total_elapsed = time.time() - started
    print(
        f"Done '{slug}' ({voice_label}): {encoded_duration:.1f}s audio ({mp3_kb:.0f} KB MP3, {total} sentences) "
        f"in {total_elapsed:.1f}s.",
        flush=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate blog audio + sentence timings with Qwen3-TTS or F5-TTS")
    parser.add_argument("--input", type=Path, help="Input JSON from extract-thought-text.mjs")
    parser.add_argument("--out-mp3", type=Path, help="Output MP3 path")
    parser.add_argument("--out-timings", type=Path, help="Output timings JSON path")
    parser.add_argument("--batch", type=Path, help="Batch JSON array of {inputPath, mp3Path, timingsPath}")
    parser.add_argument("--engine", default="qwen3", choices=["qwen3", "f5"], help="TTS engine (qwen3 or f5)")
    parser.add_argument("--voice", default="ryan", help="Built-in speaker (ryan, aiden) or voice clone name")
    parser.add_argument("--instruct", default="", help="Optional style instruction for built-in Qwen3 voices")
    parser.add_argument("--seed", type=int, default=42, help="Deterministic seed per sentence")
    parser.add_argument("--max-sentences", type=int, default=None, help="Limit synthesis to first N sentences (for quick A/B tests)")
    args = parser.parse_args()

    jobs: list[tuple[Path, Path, Path]] = []
    if args.batch:
        batch_items = json.loads(args.batch.read_text(encoding="utf-8"))
        for job in batch_items:
            jobs.append((Path(job["inputPath"]), Path(job["mp3Path"]), Path(job["timingsPath"])))
    elif args.input and args.out_mp3 and args.out_timings:
        jobs.append((args.input, args.out_mp3, args.out_timings))
    else:
        parser.error("Provide either --batch or all of --input, --out-mp3, and --out-timings")

    with tempfile.TemporaryDirectory() as ref_tmp:
        voice_label, synthesize = load_synthesizer(args.engine, args.voice, args.instruct, Path(ref_tmp))
        for input_path, out_mp3, out_timings in jobs:
            generate_one(
                input_path,
                out_mp3,
                out_timings,
                voice_label,
                synthesize,
                args.seed,
                max_sentences=args.max_sentences,
            )


if __name__ == "__main__":
    main()
