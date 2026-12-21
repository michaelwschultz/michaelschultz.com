# Local GPU Blog Audio Generator (`Qwen3-TTS` & `F5-TTS`)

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

## Generating Audio

### 1. Built-in male narrator (`ryan` or `aiden`, Qwen3-TTS)

```bash
# Single post (generates + uploads to R2 + updates frontmatter)
pnpm audio:generate short-story-chapter-1 --voice ryan

# All published posts
pnpm audio:generate-all --voice ryan

# Local dev preview (writes to temp/audio/ and serves at /temp-audio/ in `pnpm dev`)
pnpm audio:generate short-story-chapter-1 --voice ryan --local
```

### 2. Cloning & A/B Comparing Your Own Voice (`Qwen3-TTS` vs `F5-TTS`)

1. Record **8–12 seconds** of clean, natural speech in a quiet room (normal conversational reading pace, no background music/reverb).
2. Drop the audio clip into `tools/audio-gen/voices/michael.wav` (`.m4a`, `.mp3`, `.flac`, `.ogg`, or `.webm` also work — `ffmpeg` converts automatically). This folder is gitignored so your raw recording never enters git.
3. Save the exact word-for-word transcript of your clip as `tools/audio-gen/voices/michael.txt`.
4. Run a quick side-by-side comparison on the first 8 sentences of a post:

```bash
pnpm audio:compare building-branches --voice michael --sentences 8
```

Then open `http://127.0.0.1:5173/temp-audio/compare/index.html` (with `pnpm dev` running) to listen side-by-side.

5. Once you pick the winner (`qwen3` or `f5`), regenerate and publish all posts:

```bash
pnpm audio:generate-all --engine qwen3 --voice michael
# or
pnpm audio:generate-all --engine f5 --voice michael
```

Because uploaded filenames include a content hash (`thoughts/<slug>.<hash8>.mp3`), regenerating in a new voice automatically busts CDN and browser caches.
