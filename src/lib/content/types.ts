export type PostAudio = {
  /** Public audio URL (Cloudflare R2 or local dev preview path). */
  url: string;
  /** Public sentence-timing JSON URL for synchronized text highlighting. */
  timingsUrl?: string;
  /** Precomputed total duration in seconds. */
  duration: number;
  /** Voice identifier used to synthesize this audio (e.g. "qwen3-ryan" or "michael-v1"). */
  voice?: string;
};

export type PostMeta = {
  title: string;
  date: string;
  tags: string[];
  draft?: boolean;
  summary?: string;
  lastmod?: string;
  layout?: string;
  /** Cover image URL path (e.g. /static/images/...) or absolute URL. */
  hero?: string;
  images?: string[];
  canonicalUrl?: string;
  atprotoRkey?: string;
  audio?: PostAudio;
  /** Optional word/phrase pronunciation overrides used only during TTS generation. */
  pronunciations?: Record<string, string>;
};

export type PostListItem = PostMeta & {
  slug: string;
  path: string;
  wordCount: number;
  readingTime: string;
};

export type Post = PostListItem & {
  body: string;
};
