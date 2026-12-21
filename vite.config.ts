import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin, type PluginOption } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const pagefindDir = path.join(root, "build", "client", "pagefind");
const tempAudioDir = path.join(root, "temp", "audio");
const pagefindIndexBuilt = fs.existsSync(path.join(pagefindDir, "pagefind-entry.json"));

const mimeTypes: Record<string, string> = {
  ".js": "application/javascript",
  ".css": "text/css",
  ".wasm": "application/wasm",
  ".json": "application/json",
  ".html": "text/html; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".pf_meta": "application/octet-stream",
};

function pagefindDevPlugin(): Plugin {
  return {
    name: "pagefind-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (!url.startsWith("/pagefind/")) {
          next();
          return;
        }

        if (!fs.existsSync(pagefindDir)) {
          next();
          return;
        }

        const relative = url.slice("/pagefind/".length);
        const filePath = path.join(pagefindDir, relative);

        if (
          !filePath.startsWith(pagefindDir) ||
          !fs.existsSync(filePath) ||
          !fs.statSync(filePath).isFile()
        ) {
          next();
          return;
        }

        const ext = path.extname(filePath);
        res.setHeader("Content-Type", mimeTypes[ext] ?? "application/octet-stream");
        fs.createReadStream(filePath).pipe(res);
      });
    },
  };
}

function localAudioDevPlugin(): Plugin {
  return {
    name: "local-audio-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (!url.startsWith("/temp-audio/")) {
          next();
          return;
        }

        const relative = url.slice("/temp-audio/".length);
        const filePath = path.resolve(tempAudioDir, relative);
        if (
          !filePath.startsWith(tempAudioDir) ||
          !fs.existsSync(filePath) ||
          !fs.statSync(filePath).isFile()
        ) {
          next();
          return;
        }

        const stat = fs.statSync(filePath);
        const ext = path.extname(filePath);
        const contentType = mimeTypes[ext] ?? "application/octet-stream";
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Content-Type", contentType);

        const range = req.headers.range;
        if (range) {
          const match = /bytes=(\d*)-(\d*)/.exec(range);
          if (match) {
            const start = match[1] ? Number.parseInt(match[1], 10) : 0;
            const end = match[2]
              ? Math.min(Number.parseInt(match[2], 10), stat.size - 1)
              : stat.size - 1;
            if (start <= end && start < stat.size) {
              res.statusCode = 206;
              res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
              res.setHeader("Content-Length", String(end - start + 1));
              fs.createReadStream(filePath, { start, end }).pipe(res);
              return;
            }
          }
        }

        res.setHeader("Content-Length", String(stat.size));
        fs.createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    tailwindcss(),
    sveltekit(),
    pagefindDevPlugin(),
    localAudioDevPlugin(),
  ] as PluginOption[],
  server: {
    host: true,
    watch: {
      ignored: ["**/tools/**", "**/temp/**"],
    },
  },
  define: {
    __PAGEFIND_INDEX_BUILT__: JSON.stringify(mode === "production" ? true : pagefindIndexBuilt),
  },
  build: {
    chunkSizeWarningLimit: 2500,
    cssMinify: "esbuild",
    sourcemap: false,
    reportCompressedSize: false,
  },
  ssr: {
    external: ["better-sqlite3"],
  },
}));
