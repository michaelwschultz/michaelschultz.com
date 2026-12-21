# Local GPU Blog Audio Generator (`Qwen3-TTS`)

Generates pre-rendered 64 kbps CBR mono MP3 narration and synchronized sentence-timing JSON manifests for thoughts in `src/content/thoughts/*.md`, then uploads them to Cloudflare R2 (`michaelschultz-audio`).

## Prerequisites

- GPU recommended: NVIDIA CUDA GPU on Windows/Linux (tested on RTX 3080 Ti, 12 GB VRAM) or Apple Silicon (`mps`) on macOS (falls back to CPU)
- `uv` (`uv --version`)
- `ffmpeg` and `ffprobe` on `PATH`
- Logged-in Wrangler (`pnpm dlx wrangler whoami`)

## First-Time Setup (on any machine)

```bash
pnpm audio:setup
# (runs: uv sync --project tools/audio-gen)
```

## Cloning Your Voice

1. Record **8–12 seconds** of clean, natural speech in a quiet room (conversational reading pace, no background music/reverb).
2. Drop the audio clip into `tools/audio-gen/voices/michael.wav` (`.mp3`, `.m4a`, `.flac`, `.ogg`, or `.webm` also work — `ffmpeg` normalizes automatically). This folder is gitignored so your raw recording never enters git.
3. Save the exact word-for-word transcript as `tools/audio-gen/voices/michael.txt`.

When `tools/audio-gen/voices/michael.*` is present, `pnpm audio:generate` automatically defaults to `--voice michael` (otherwise it falls back to Qwen3-TTS's built-in `ryan` speaker).

## Generating Audio

```bash
# Single post (generates + uploads to R2 + updates frontmatter)
pnpm audio:generate short-story-chapter-1

# All published posts in one GPU model load
pnpm audio:generate-all

# Local dev preview (writes to temp/audio/ and serves at /temp-audio/ in `pnpm dev`)
pnpm audio:generate short-story-chapter-1 --local

# Override voice explicitly (e.g. built-in speaker)
pnpm audio:generate short-story-chapter-1 --voice ryan
```

Because uploaded filenames include a content hash (`thoughts/<slug>.<hash8>.mp3`), regenerating in a new voice automatically busts CDN and browser caches.

## Pronunciation Overrides

To fix how a URL, acronym, or proper noun is spoken without changing the visible text or sentence highlighting:

- **Site-wide:** add entries to `tools/audio-gen/pronunciations.json` (e.g. `"branches.build": "branches dot build"`).
- **Per-post:** add a `pronunciations` map to that post's YAML frontmatter:
  ```yaml
  pronunciations:
    branches.build: branches dot build
    Omelas: Oh-meh-lahs
  ```
- Any remaining `http(s)://...` URLs are automatically spoken without the protocol and with `"dot"` / `"slash"`.
