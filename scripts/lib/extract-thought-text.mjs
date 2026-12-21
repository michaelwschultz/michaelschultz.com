import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const thoughtsDir = join(rootDir, "src/content/thoughts");

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
});

function escapeAttr(value) {
  return md.utils.escapeHtml(value);
}

/** Mirror `src/lib/utils/markdown.ts` so extracted captions match the rendered DOM. */
md.renderer.rules.image = (tokens, idx) => {
  const token = tokens[idx];
  const alt = token.content.trim();
  const src = token.attrGet("src") ?? "";
  const title = token.attrGet("title");

  const srcAttr = escapeAttr(src);
  const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
  const img = `<img src="${srcAttr}" alt=""${titleAttr} loading="lazy" decoding="async" />`;

  if (!alt) return img;

  const caption = escapeAttr(`An image of ${alt}`);
  return `<figure class="md-figure">${img}<figcaption>${caption}</figcaption></figure>`;
};

function unwrapLoneFigureParagraphs(html) {
  return html.replace(/<p>\s*(<figure class="md-figure">[\s\S]*?<\/figure>)\s*<\/p>/gi, "$1");
}

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
};

function decodeHtmlEntities(input) {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, entity) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? full;
  });
}

function normalizeWhitespace(text) {
  return text
    .replace(/[\n\r\t\f\v]+/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();
}

function cleanSpokenText(text) {
  // Strip emoji / pictographs for TTS while preserving exact DOM text in `text`.
  return normalizeWhitespace(text.replace(/\p{Extended_Pictographic}+/gu, ""));
}

const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });

/**
 * Split a single block into sentences. Keeps sentences short enough for clean TTS
 * prosody while ensuring every piece maps cleanly onto rendered DOM words.
 */
function splitBlockIntoSentences(blockText) {
  const raw = [];
  for (const { segment } of sentenceSegmenter.segment(blockText)) {
    const trimmed = normalizeWhitespace(segment);
    if (trimmed) raw.push(trimmed);
  }

  // Merge fragments that lack any letters or digits (e.g. stray punctuation) into the previous sentence.
  const merged = [];
  for (const piece of raw) {
    if (merged.length > 0 && !/[\p{L}\p{N}]/u.test(piece)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${piece}`.trim();
    } else {
      merged.push(piece);
    }
  }

  return merged;
}

/**
 * Convert rendered HTML into an ordered list of `{ kind, text }` blocks.
 * Respects `data-reader-skip` if present on any element, while preserving `<figcaption>`.
 */
function htmlToBlocks(html) {
  let cleaned = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<([a-z0-9]+)\b[^>]*\bdata-reader-skip\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    // Collapse soft HTML/markdown line wraps inside elements before marking real block boundaries.
    .replace(/[\r\n]+/g, " ");

  // Mark block-level boundaries with sentinel tokens so we can identify headings & captions.
  cleaned = cleaned
    .replace(/<(h[1-6])\b[^>]*>/gi, "\n@@HEADING@@")
    .replace(/<\/h[1-6]>/gi, "\n@@END@@")
    .replace(/<figcaption\b[^>]*>/gi, "\n@@CAPTION@@")
    .replace(/<\/figcaption>/gi, "\n@@END@@")
    .replace(/<(?:p|li|blockquote|pre|tr|div|figure|section|article)\b[^>]*>/gi, "\n@@BLOCK@@")
    .replace(/<\/(?:p|li|blockquote|pre|tr|div|figure|section|article)>/gi, "\n@@END@@")
    .replace(/<br\s*\/?>/gi, "\n@@BLOCK@@");

  // Strip remaining inline HTML tags.
  cleaned = cleaned.replace(/<[^>]+>/g, "");
  cleaned = decodeHtmlEntities(cleaned);

  const blocks = [];
  let currentKind = "paragraph";

  for (const line of cleaned.split("\n")) {
    let text = line;
    if (text.includes("@@HEADING@@")) {
      currentKind = "heading";
      text = text.replaceAll("@@HEADING@@", "");
    } else if (text.includes("@@CAPTION@@")) {
      currentKind = "caption";
      text = text.replaceAll("@@CAPTION@@", "");
    } else if (text.includes("@@BLOCK@@")) {
      currentKind = "paragraph";
      text = text.replaceAll("@@BLOCK@@", "");
    }
    text = text.replaceAll("@@END@@", "");
    const normalized = normalizeWhitespace(text);
    if (!normalized || !/[\p{L}\p{N}]/u.test(normalized)) continue;

    blocks.push({ kind: currentKind, text: normalized });
    currentKind = "paragraph";
  }

  return blocks;
}

/**
 * Extract ordered narration sentences for a thought post matching the rendered DOM.
 */
export function extractThoughtNarration(slug) {
  const filePath = join(thoughtsDir, `${slug}.md`);
  const raw = readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const html = unwrapLoneFigureParagraphs(md.render(content));
  const blocks = [];

  if (data.title && String(data.title).trim()) {
    blocks.push({ kind: "title", text: normalizeWhitespace(String(data.title)) });
  }

  blocks.push(...htmlToBlocks(html));

  const sentences = [];
  for (const block of blocks) {
    const pieces = splitBlockIntoSentences(block.text);
    for (let i = 0; i < pieces.length; i++) {
      const text = pieces[i];
      const spokenText = cleanSpokenText(text);
      if (!spokenText) continue;

      const isLastInBlock = i === pieces.length - 1;
      let pauseAfterMs = 220;
      if (block.kind === "title") {
        pauseAfterMs = 650;
      } else if (isLastInBlock) {
        pauseAfterMs = block.kind === "heading" ? 420 : 480;
      }

      sentences.push({
        text,
        spokenText,
        kind: block.kind,
        pauseAfterMs,
      });
    }
  }

  return {
    slug,
    filePath,
    data,
    content,
    sentences,
  };
}
