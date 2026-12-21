import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractThoughtNarration } from "./lib/extract-thought-text.mjs";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const compareDir = join(rootDir, "temp", "audio", "compare");
const audioGenDir = join(rootDir, "tools", "audio-gen");

function parseArgs(argv) {
  const options = {
    slug: "building-branches",
    voice: "michael",
    sentences: 8,
    seed: 42,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--voice" && argv[i + 1]) {
      options.voice = argv[++i];
    } else if (arg === "--sentences" && argv[i + 1]) {
      options.sentences = Number.parseInt(argv[++i], 10);
    } else if (arg === "--seed" && argv[i + 1]) {
      options.seed = Number.parseInt(argv[++i], 10);
    } else if (!arg.startsWith("--")) {
      options.slug = arg;
    } else {
      console.error(`Unknown option: ${arg}`);
      process.exit(1);
    }
  }

  return options;
}

function runEngine({ engine, inputPath, mp3Path, timingsPath, voice, seed, sentences }) {
  const result = spawnSync(
    "uv",
    [
      "run",
      "--project",
      audioGenDir,
      "python",
      join(audioGenDir, "generate.py"),
      "--input",
      inputPath,
      "--out-mp3",
      mp3Path,
      "--out-timings",
      timingsPath,
      "--engine",
      engine,
      "--voice",
      voice,
      "--seed",
      String(seed),
      "--max-sentences",
      String(sentences),
    ],
    {
      stdio: "inherit",
      cwd: rootDir,
      env: { ...process.env, PYTHONUNBUFFERED: "1" },
    },
  );

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${engine} generation failed with exit code ${result.status}`);
  }
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildComparisonHtml({ slug, title, voice, qwenManifest, f5Manifest, ts }) {
  const sentences = qwenManifest.sentences ?? [];
  const sentenceList = sentences
    .map((s, i) => `<li><span class="idx">${i + 1}.</span> ${escapeHtml(s.text)}</li>`)
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Voice Clone A/B: ${escapeHtml(voice)} (${escapeHtml(slug)})</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; background: #111; color: #eee; line-height: 1.5; }
    h1 { font-size: 1.4rem; margin-bottom: 0.25rem; }
    .sub { color: #9ca3af; font-size: 0.9rem; margin-bottom: 1.5rem; }
    .grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .card { border: 1px solid #2e2e2e; border-radius: 12px; padding: 1rem 1.25rem; background: #1a1a1a; }
    .card h2 { margin: 0 0 0.25rem; font-size: 1.1rem; }
    .meta { color: #9ca3af; font-size: 0.85rem; margin-bottom: 0.75rem; }
    audio { width: 100%; }
    ol { margin-top: 1.5rem; padding-left: 1.25rem; color: #d1d5db; }
    li { margin-bottom: 0.45rem; }
    .idx { color: #6b7280; margin-right: 0.35rem; }
  </style>
</head>
<body>
  <h1>Voice Clone A/B Comparison</h1>
  <p class="sub">Post: <strong>${escapeHtml(title)}</strong> (<code>${escapeHtml(slug)}</code>) · Voice: <code>${escapeHtml(voice)}</code> · First ${sentences.length} sentences</p>
  <div class="grid">
    <div class="card">
      <h2>Qwen3-TTS 1.7B Base</h2>
      <p class="meta">Duration: ${qwenManifest.duration}s</p>
      <audio controls preload="metadata" src="/temp-audio/compare/${encodeURIComponent(slug)}.qwen3.mp3?t=${ts}"></audio>
    </div>
    <div class="card">
      <h2>F5-TTS v1 Base</h2>
      <p class="meta">Duration: ${f5Manifest.duration}s</p>
      <audio controls preload="metadata" src="/temp-audio/compare/${encodeURIComponent(slug)}.f5.mp3?t=${ts}"></audio>
    </div>
  </div>
  <h3>Excerpt Spoken</h3>
  <ol>${sentenceList}</ol>
</body>
</html>
`;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const extracted = extractThoughtNarration(options.slug);

  mkdirSync(compareDir, { recursive: true });
  const inputPath = join(compareDir, `${options.slug}.input.json`);
  writeFileSync(
    inputPath,
    JSON.stringify(
      {
        slug: options.slug,
        title: extracted.data.title,
        sentences: extracted.sentences,
      },
      null,
      2,
    ),
    "utf8",
  );

  const qwenMp3 = join(compareDir, `${options.slug}.qwen3.mp3`);
  const qwenTimings = join(compareDir, `${options.slug}.qwen3.timings.json`);
  const f5Mp3 = join(compareDir, `${options.slug}.f5.mp3`);
  const f5Timings = join(compareDir, `${options.slug}.f5.timings.json`);

  console.log(
    `\n=== A/B Voice Comparison: "${options.slug}" (first ${options.sentences} sentences, voice="${options.voice}") ===`,
  );

  runEngine({
    engine: "qwen3",
    inputPath,
    mp3Path: qwenMp3,
    timingsPath: qwenTimings,
    voice: options.voice,
    seed: options.seed,
    sentences: options.sentences,
  });

  runEngine({
    engine: "f5",
    inputPath,
    mp3Path: f5Mp3,
    timingsPath: f5Timings,
    voice: options.voice,
    seed: options.seed,
    sentences: options.sentences,
  });

  const qwenManifest = JSON.parse(readFileSync(qwenTimings, "utf8"));
  const f5Manifest = JSON.parse(readFileSync(f5Timings, "utf8"));
  const htmlPath = join(compareDir, "index.html");
  writeFileSync(
    htmlPath,
    buildComparisonHtml({
      slug: options.slug,
      title: extracted.data.title,
      voice: options.voice,
      qwenManifest,
      f5Manifest,
      ts: Date.now(),
    }),
    "utf8",
  );

  console.log("\n=== Comparison ready! ===");
  console.log(`Open in browser (with pnpm dev running):`);
  console.log(`  http://127.0.0.1:5173/temp-audio/compare/index.html`);
  console.log(`Or listen directly to files:`);
  console.log(`  Qwen3-TTS: ${qwenMp3}`);
  console.log(`  F5-TTS:    ${f5Mp3}`);
}

main();
