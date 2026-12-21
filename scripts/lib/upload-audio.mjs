import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { loadEnvFile } from "../load-env.mjs";

const DEFAULT_R2_BUCKET = "michaelschultz-audio";
const DEFAULT_PUBLIC_BASE_URL = "https://pub-183ceb7cbc164dff808bacc413e70a04.r2.dev";

export function hashFileShort(filePath) {
  const bytes = readFileSync(filePath);
  return createHash("sha256").update(bytes).digest("hex").slice(0, 8);
}

export function getR2Config() {
  loadEnvFile();
  const bucket = process.env.AUDIO_R2_BUCKET?.trim() || DEFAULT_R2_BUCKET;
  const publicBaseUrl = (
    process.env.AUDIO_PUBLIC_BASE_URL?.trim() || DEFAULT_PUBLIC_BASE_URL
  ).replace(/\/+$/, "");
  return { bucket, publicBaseUrl };
}

function runWrangler(args) {
  const safeArgs =
    process.platform === "win32"
      ? args.map((arg) => (/\s/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg))
      : args;

  const result = spawnSync("pnpm", ["dlx", "wrangler", ...safeArgs], {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      WRANGLER_HIDE_BANNER: "true",
    },
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`wrangler exited with status ${result.status}`);
  }
}

/**
 * Upload an MP3 and its sentence timings manifest to Cloudflare R2 under
 * content-hashed immutable keys so voice updates bust caches automatically.
 */
export function uploadThoughtAudio({ slug, mp3Path, timingsPath }) {
  const { bucket, publicBaseUrl } = getR2Config();
  const hash = hashFileShort(mp3Path);

  const mp3Key = `thoughts/${slug}.${hash}.mp3`;
  const timingsKey = `thoughts/${slug}.${hash}.timings.json`;

  console.log(`Uploading ${mp3Key} to R2 bucket "${bucket}"...`);
  runWrangler([
    "r2",
    "object",
    "put",
    `${bucket}/${mp3Key}`,
    "--file",
    mp3Path,
    "--content-type",
    "audio/mpeg",
    "--cache-control",
    "public,max-age=31536000,immutable",
    "--remote",
  ]);

  console.log(`Uploading ${timingsKey} to R2 bucket "${bucket}"...`);
  runWrangler([
    "r2",
    "object",
    "put",
    `${bucket}/${timingsKey}`,
    "--file",
    timingsPath,
    "--content-type",
    "application/json",
    "--cache-control",
    "public,max-age=31536000,immutable",
    "--remote",
  ]);

  return {
    hash,
    url: `${publicBaseUrl}/${mp3Key}`,
    timingsUrl: `${publicBaseUrl}/${timingsKey}`,
  };
}
