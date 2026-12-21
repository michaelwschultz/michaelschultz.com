import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { extractThoughtNarration, thoughtsDir } from "./lib/extract-thought-text.mjs";
import { hashFileShort, uploadThoughtAudio } from "./lib/upload-audio.mjs";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const tempAudioDir = join(rootDir, "temp", "audio");
const audioGenDir = join(rootDir, "tools", "audio-gen");
const voicesDir = join(audioGenDir, "voices");
const AUDIO_EXTS = [".wav", ".flac", ".m4a", ".mp3", ".ogg", ".webm"];

function defaultVoice() {
  for (const ext of AUDIO_EXTS) {
    if (existsSync(join(voicesDir, `michael${ext}`))) {
      return "michael";
    }
  }
  return "ryan";
}

function parseArgs(argv) {
  const options = {
    all: false,
    includeDrafts: false,
    local: false,
    skipUpload: false,
    uploadOnly: false,
    voice: null,
    instruct: "",
    seed: 42,
    maxSentences: null,
    slugs: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--all") {
      options.all = true;
    } else if (arg === "--include-drafts") {
      options.includeDrafts = true;
    } else if (arg === "--local") {
      options.local = true;
    } else if (arg === "--skip-upload") {
      options.skipUpload = true;
    } else if (arg === "--upload-only") {
      options.uploadOnly = true;
    } else if (arg === "--voice" && argv[i + 1]) {
      options.voice = argv[++i];
    } else if (arg === "--instruct" && argv[i + 1]) {
      options.instruct = argv[++i];
    } else if (arg === "--seed" && argv[i + 1]) {
      options.seed = Number.parseInt(argv[++i], 10);
    } else if (arg === "--max-sentences" && argv[i + 1]) {
      options.maxSentences = Number.parseInt(argv[++i], 10);
    } else if (!arg.startsWith("--")) {
      options.slugs.push(arg);
    } else {
      console.error(`Unknown option: ${arg}`);
      process.exit(1);
    }
  }

  options.voice ??= defaultVoice();
  return options;
}

function listAllSlugs() {
  return readdirSync(thoughtsDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
    .sort();
}

function runPythonBatch({ batchPath, voice, instruct, seed, maxSentences }) {
  const args = [
    "run",
    "--project",
    audioGenDir,
    "python",
    join(audioGenDir, "generate.py"),
    "--batch",
    batchPath,
    "--voice",
    voice,
    "--seed",
    String(seed),
  ];

  if (instruct) {
    args.push("--instruct", instruct);
  }
  if (maxSentences && maxSentences > 0) {
    args.push("--max-sentences", String(maxSentences));
  }

  const result = spawnSync("uv", args, {
    stdio: "inherit",
    cwd: rootDir,
    env: {
      HF_HUB_DISABLE_SYMLINKS_WARNING: "1",
      ...process.env,
      PYTHONUNBUFFERED: "1",
    },
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`Audio generator exited with code ${result.status}`);
  }
}

function updatePostFrontmatter(filePath, data, content, audioMeta) {
  const updated = matter.stringify(content, {
    ...data,
    audio: audioMeta,
  });
  writeFileSync(filePath, updated, "utf8");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const targetSlugs = options.all ? listAllSlugs() : options.slugs;

  if (targetSlugs.length === 0) {
    console.error(
      "Usage: pnpm audio:generate <slug...> [--voice michael|ryan|aiden] [--local] [--skip-upload] [--upload-only]",
    );
    console.error("       pnpm audio:generate --all [--voice michael|ryan|aiden] [--local]");
    process.exit(1);
  }

  mkdirSync(tempAudioDir, { recursive: true });

  const jobs = [];
  for (const slug of targetSlugs) {
    const extracted = extractThoughtNarration(slug);
    if (options.all && extracted.data.draft && !options.includeDrafts) {
      console.log(`Skipping draft: ${slug}`);
      continue;
    }

    const inputPath = join(tempAudioDir, `${slug}.input.json`);
    const mp3Path = join(tempAudioDir, `${slug}.mp3`);
    const timingsPath = join(tempAudioDir, `${slug}.timings.json`);

    writeFileSync(
      inputPath,
      JSON.stringify(
        {
          slug,
          title: extracted.data.title,
          sentences: extracted.sentences,
        },
        null,
        2,
      ),
      "utf8",
    );

    jobs.push({ slug, extracted, inputPath, mp3Path, timingsPath });
  }

  if (jobs.length === 0) {
    console.log("No posts to process.");
    return;
  }

  if (!options.uploadOnly) {
    const batchPath = join(tempAudioDir, "batch.json");
    writeFileSync(
      batchPath,
      JSON.stringify(
        jobs.map(({ inputPath, mp3Path, timingsPath }) => ({
          inputPath,
          mp3Path,
          timingsPath,
        })),
        null,
        2,
      ),
      "utf8",
    );

    console.log(
      `Generating audio for ${jobs.length} post(s) [voice=${options.voice}]: ${jobs.map((j) => j.slug).join(", ")}`,
    );

    runPythonBatch({
      batchPath,
      voice: options.voice,
      instruct: options.instruct,
      seed: options.seed,
      maxSentences: options.maxSentences,
    });
  }

  for (const { slug, extracted, mp3Path, timingsPath } of jobs) {
    const manifest = JSON.parse(readFileSync(timingsPath, "utf8"));
    const duration = Math.round((manifest.duration ?? 0) * 10) / 10;
    const voiceLabel = manifest.voice ?? options.voice;

    if (options.skipUpload) {
      console.log(
        `Saved local files without modifying frontmatter:\n  ${mp3Path}\n  ${timingsPath}`,
      );
      continue;
    }

    if (options.local) {
      const hash = hashFileShort(mp3Path);
      const localMp3Name = `${slug}.${hash}.mp3`;
      const localTimingsName = `${slug}.${hash}.timings.json`;
      copyFileSync(mp3Path, join(tempAudioDir, localMp3Name));
      copyFileSync(timingsPath, join(tempAudioDir, localTimingsName));

      const audioMeta = {
        url: `/temp-audio/${localMp3Name}`,
        timingsUrl: `/temp-audio/${localTimingsName}`,
        duration,
        voice: voiceLabel,
      };
      updatePostFrontmatter(extracted.filePath, extracted.data, extracted.content, audioMeta);
      console.log(`Updated ${slug}.md with local preview URLs (${duration}s).`);
      continue;
    }

    const uploaded = uploadThoughtAudio({ slug, mp3Path, timingsPath });
    const audioMeta = {
      url: uploaded.url,
      timingsUrl: uploaded.timingsUrl,
      duration,
      voice: voiceLabel,
    };
    updatePostFrontmatter(extracted.filePath, extracted.data, extracted.content, audioMeta);
    console.log(`Updated ${slug}.md:\n  audio.url = ${uploaded.url}\n  duration  = ${duration}s`);
  }
}

main();
