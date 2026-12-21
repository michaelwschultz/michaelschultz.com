import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const thoughtsDir = join(rootDir, "src/content/thoughts");
const globalPronunciationsPath = join(rootDir, "tools/audio-gen/pronunciations.json");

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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function loadGlobalPronunciations() {
  if (!existsSync(globalPronunciationsPath)) return {};
  try {
    const parsed = JSON.parse(readFileSync(globalPronunciationsPath, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function speakBareUrl(url) {
  const trimmed = url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
  return trimmed.replaceAll(".", " dot ").replaceAll("/", " slash ");
}

function applyPronunciations(text, pronunciations) {
  let out = text;

  // Apply explicit overrides longest-first so "https://branches.build" wins over "branches.build".
  const entries = Object.entries(pronunciations)
    .filter(([key, val]) => typeof key === "string" && key.trim() && typeof val === "string")
    .sort((a, b) => b[0].length - a[0].length);

  for (const [rawKey, spoken] of entries) {
    const key = rawKey.trim();
    const isPlainWord = /^[\p{L}\p{N}_-]+$/u.test(key);
    const pattern = isPlainWord ? `\\b${escapeRegExp(key)}\\b` : escapeRegExp(key);
    out = out.replace(new RegExp(pattern, "giu"), spoken);
  }

  // Fallback: turn any remaining explicit http(s) URLs into natural speech.
  out = out.replace(/https?:\/\/[^\s),;!?]+/gi, (match) => {
    const trailing = match.match(/[.,;:!?]+$/)?.[0] ?? "";
    const core = trailing ? match.slice(0, -trailing.length) : match;
    return `${speakBareUrl(core)}${trailing}`;
  });

  return out;
}

const MONTH_NAMES = {
  Jan: "January",
  January: "January",
  Feb: "February",
  February: "February",
  Mar: "March",
  March: "March",
  Apr: "April",
  April: "April",
  May: "May",
  Jun: "June",
  June: "June",
  Jul: "July",
  July: "July",
  Aug: "August",
  August: "August",
  Sep: "September",
  Sept: "September",
  September: "September",
  Oct: "October",
  October: "October",
  Nov: "November",
  November: "November",
  Dec: "December",
  December: "December",
};

const MONTH_NUMBER_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_PATTERN = Object.keys(MONTH_NAMES)
  .sort((a, b) => b.length - a.length)
  .join("|");

const MONTH_DAY_RE = new RegExp(
  `\\b(${MONTH_PATTERN})\\.?\\s+([1-9]|[12]\\d|3[01])(?:st|nd|rd|th)?\\b(?!\\s*(?:%|percent))`,
  "g",
);

const ABBREV_MONTH_YEAR_RE =
  /\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\.?\s+((?:19|20)\d{2})\b/g;

const ISO_DATE_RE = /\b((?:19|20)\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/g;

function toOrdinal(day) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  const mod10 = day % 10;
  if (mod10 === 1) return `${day}st`;
  if (mod10 === 2) return `${day}nd`;
  if (mod10 === 3) return `${day}rd`;
  return `${day}th`;
}

function expandSpokenDates(text) {
  return text
    .replace(ISO_DATE_RE, (_m, year, monthStr, dayStr) => {
      const month = MONTH_NUMBER_NAMES[Number.parseInt(monthStr, 10)];
      const day = Number.parseInt(dayStr, 10);
      return `${month} ${toOrdinal(day)}, ${year}`;
    })
    .replace(MONTH_DAY_RE, (_m, monthKey, dayStr) => {
      const month = MONTH_NAMES[monthKey] ?? monthKey;
      const day = Number.parseInt(dayStr, 10);
      return `${month} ${toOrdinal(day)}`;
    })
    .replace(ABBREV_MONTH_YEAR_RE, (_m, monthKey, year) => {
      const month = MONTH_NAMES[monthKey] ?? monthKey;
      return `${month} ${year}`;
    });
}

function cleanSpokenText(text, pronunciations = {}) {
  // Strip emoji / pictographs, expand dates, and apply pronunciation overrides while preserving exact DOM text in `text`.
  const withoutEmoji = text.replace(/\p{Extended_Pictographic}+/gu, "");
  const withDates = expandSpokenDates(withoutEmoji);
  return normalizeWhitespace(
    applyPronunciations(withDates, pronunciations).replace(/\s+([.,;:!?)\]])/g, "$1"),
  );
}

const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });

/**
 * Abbreviations and dotted initialisms (`U.S.`, `U.K.`, `D.C.`, `Mr.`, `Dr.`, `e.g.`, etc.)
 * that `Intl.Segmenter` may split on when followed by a capitalized word.
 */
const NON_TERMINAL_ABBREV_RE =
  /(?:(?:\b[A-Z]\.){2,}|\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Mt|vs|etc|e\.g|i\.e|Jan|Feb|Mar|Apr|Aug|Sept|Oct|Nov|Dec|No)\.)$/;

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

  // Merge punctuation-only fragments and false splits after abbreviations like "U.S. House".
  const merged = [];
  for (const piece of raw) {
    if (
      merged.length > 0 &&
      (!/[\p{L}\p{N}]/u.test(piece) || NON_TERMINAL_ABBREV_RE.test(merged[merged.length - 1]))
    ) {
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
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, "")
    .replace(/<p>\s*<code\b[^>]*>[\s\S]*?<\/code>\s*<\/p>/gi, "")
    .replace(/<([a-z0-9]+)\b[^>]*\bdata-reader-skip\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    // Collapse soft HTML/markdown line wraps inside elements before marking real block boundaries.
    .replace(/[\r\n]+/g, " ");

  // Mark block-level boundaries with sentinel tokens so we can identify headings & captions.
  cleaned = cleaned
    .replace(/<(h[1-6])\b[^>]*>/gi, "\n@@HEADING@@")
    .replace(/<\/h[1-6]>/gi, "\n@@END@@")
    .replace(/<figcaption\b[^>]*>/gi, "\n@@CAPTION@@")
    .replace(/<\/figcaption>/gi, "\n@@END@@")
    .replace(/<(?:p|li|blockquote|tr|div|figure|section|article)\b[^>]*>/gi, "\n@@BLOCK@@")
    .replace(/<\/(?:p|li|blockquote|tr|div|figure|section|article)>/gi, "\n@@END@@")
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

  const pronunciations = {
    ...loadGlobalPronunciations(),
    ...(data.pronunciations && typeof data.pronunciations === "object" ? data.pronunciations : {}),
  };

  const sentences = [];
  for (const block of blocks) {
    const pieces = splitBlockIntoSentences(block.text);
    for (let i = 0; i < pieces.length; i++) {
      const text = pieces[i];
      const spokenText = cleanSpokenText(text, pronunciations);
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
