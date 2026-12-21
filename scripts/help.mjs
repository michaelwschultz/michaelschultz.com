import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(rootDir, "package.json"), "utf8"));
const allScripts = Object.keys(pkg.scripts ?? {});

const isTty = process.stdout.isTTY;
const bold = (s) => (isTty ? `\x1b[1m${s}\x1b[0m` : s);
const cyan = (s) => (isTty ? `\x1b[36m${s}\x1b[0m` : s);
const dim = (s) => (isTty ? `\x1b[2m${s}\x1b[0m` : s);

const GROUPS = [
  {
    title: "Development & Build",
    items: [
      {
        name: "dev",
        desc: "Start Vite dev server on port 5173 (LAN accessible, serves /temp-audio/ in dev).",
      },
      {
        name: "build",
        desc: "Build SvelteKit production bundle, inject standard.site tags, and index search with Pagefind.",
      },
      {
        name: "start",
        desc: "Run the built Node production server on port 3000 (`node build`).",
      },
      {
        name: "preview",
        desc: "Alias for `start` — preview the built production site locally on port 3000.",
      },
      {
        name: "check",
        desc: "Run `svelte-kit sync`, `svelte-check`, and `tsc --noEmit` (also runs in pre-commit hook).",
      },
      {
        name: "check:watch",
        desc: "Run `svelte-check` continuously in watch mode.",
      },
      {
        name: "prepare",
        desc: "Post-install setup: syncs SvelteKit types and configures Husky git hooks.",
      },
      {
        name: "help",
        desc: "Show this script reference.",
      },
    ],
  },
  {
    title: "Blog Audio (Qwen3-TTS / F5-TTS + Cloudflare R2)",
    items: [
      {
        name: "audio:setup",
        desc: "Install/sync the local Python audio-gen environment via `uv` (CUDA on Windows/Linux, MPS on macOS).",
      },
      {
        name: "audio:setup-r2",
        desc: "One-time Cloudflare R2 setup: creates bucket, enables public URL, and applies CORS rules.",
      },
      {
        name: "audio:generate",
        desc: "Synthesize MP3 + sentence timings for one or more posts, upload to R2, and update frontmatter.",
        usage:
          "pnpm audio:generate <slug...> [--engine qwen3|f5] [--voice ryan|aiden|michael] [--local] [--skip-upload] [--upload-only]",
      },
      {
        name: "audio:generate-all",
        desc: "Batch-generate and upload audio for all published thoughts in a single GPU model load.",
        usage: "pnpm audio:generate-all [--engine qwen3|f5] [--voice ryan|aiden|michael] [--local]",
      },
      {
        name: "audio:compare",
        desc: "Generate a short A/B sample comparing Qwen3-TTS vs F5-TTS using your voice clip and build a local HTML comparison page.",
        usage: "pnpm audio:compare [slug] [--voice michael] [--sentences 8]",
      },
    ],
  },
  {
    title: "Publishing & Syndication (Bluesky / standard.site)",
    items: [
      {
        name: "status",
        desc: "Publish your homepage status line to Bluesky (`com.michaelschultz.status/self`).",
        usage: 'pnpm status "your status message"',
      },
      {
        name: "publish-publication",
        desc: "Create or update your standard.site publication record on the ATmosphere.",
      },
      {
        name: "publish-thought",
        desc: "Syndicate a single thought post to standard.site and save `atprotoRkey` to frontmatter.",
        usage: "pnpm publish-thought <slug>",
      },
      {
        name: "publish-thoughts",
        desc: "Syndicate all published thoughts to standard.site.",
      },
      {
        name: "write-well-known",
        desc: "Write `static/.well-known/site.standard.publication` from your ATProto config.",
      },
    ],
  },
  {
    title: "Data Sync",
    items: [
      {
        name: "sync:listening",
        desc: "Manually fetch recent Last.fm scrobbles into the local SQLite database.",
      },
    ],
  },
];

const documented = new Set();
const padWidth = Math.max(...allScripts.map((name) => name.length)) + 2;

console.log(bold("\nmichaelschultz.com — Available pnpm Scripts\n"));

for (const group of GROUPS) {
  console.log(bold(group.title));
  for (const item of group.items) {
    if (!allScripts.includes(item.name)) continue;
    documented.add(item.name);
    const label = cyan(`pnpm ${item.name}`).padEnd(padWidth + (isTty ? 14 : 5));
    console.log(`  ${label}${item.desc}`);
    if (item.usage) {
      console.log(`  ${" ".repeat(padWidth + 5)}${dim(item.usage)}`);
    }
  }
  console.log("");
}

const undocumented = allScripts.filter((name) => !documented.has(name));
if (undocumented.length > 0) {
  console.log(bold("Other Scripts"));
  for (const name of undocumented) {
    const label = cyan(`pnpm ${name}`).padEnd(padWidth + (isTty ? 14 : 5));
    console.log(`  ${label}${dim(pkg.scripts[name])}`);
  }
  console.log("");
}

console.log(
  dim(
    "Voice cloning tip: place your 8-12s clip + transcript in tools/audio-gen/voices/michael.wav & michael.txt (gitignored).\n",
  ),
);
