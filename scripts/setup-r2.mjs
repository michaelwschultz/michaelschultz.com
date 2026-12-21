import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getR2Config } from "./lib/upload-audio.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const corsFile = join(scriptDir, "lib", "r2-cors.json");
const { bucket, publicBaseUrl } = getR2Config();

function runWrangler(args, allowFailure = false) {
  const result = spawnSync("pnpm", ["dlx", "wrangler", ...args], {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      WRANGLER_HIDE_BANNER: "true",
    },
  });
  if (!allowFailure && result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log(`Configuring Cloudflare R2 bucket "${bucket}"...`);
runWrangler(["r2", "bucket", "create", bucket], true);
runWrangler(["r2", "bucket", "dev-url", "enable", bucket, "--force"]);
runWrangler(["r2", "bucket", "cors", "set", bucket, "--file", corsFile, "--force"]);

console.log(`\nDone. Public base URL: ${publicBaseUrl}`);
