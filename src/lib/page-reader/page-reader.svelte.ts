import { browser } from "$app/environment";
import { PageReaderEngine, type AudioTrackMeta, type ReaderState } from "./page-reader-engine";

export type NowPlaying = {
  slug: string;
  title: string;
};

const INITIAL_STATE: ReaderState = {
  status: "idle",
  currentTime: 0,
  duration: 0,
  rate: 1,
  hasTimings: false,
  error: null,
};

let engine: PageReaderEngine | null = null;
let unsubscribe: (() => void) | null = null;
let lastTrack: AudioTrackMeta | null = null;

export const pageReader = $state({
  state: { ...INITIAL_STATE },
  nowPlaying: null as NowPlaying | null,
  scrollLocked: true,
});

function ensureEngine(): PageReaderEngine | null {
  if (!browser) return null;
  if (engine) return engine;

  const instance = new PageReaderEngine();
  unsubscribe?.();
  unsubscribe = instance.subscribe((next) => {
    pageReader.state.status = next.status;
    pageReader.state.currentTime = next.currentTime;
    pageReader.state.duration = next.duration;
    pageReader.state.rate = next.rate;
    pageReader.state.hasTimings = next.hasTimings;
    pageReader.state.error = next.error;
  });
  engine = instance;
  return instance;
}

export function disposePageReader(): void {
  unsubscribe?.();
  unsubscribe = null;
  engine?.dispose();
  engine = null;
  lastTrack = null;
  Object.assign(pageReader.state, INITIAL_STATE);
  pageReader.nowPlaying = null;
  pageReader.scrollLocked = true;
}

export function isReaderActive(): boolean {
  return pageReader.state.status !== "idle";
}

export function isCurrentThought(slug: string): boolean {
  return pageReader.nowPlaying?.slug === slug;
}

/**
 * Start playing (or toggle pause/resume for) a thought's pre-generated audio.
 * Must be called directly inside a user click/tap handler for iOS Safari autoplay.
 */
export function playThought(track: AudioTrackMeta): void {
  const activeEngine = ensureEngine();
  if (!activeEngine) return;

  if (
    isCurrentThought(track.slug) &&
    lastTrack?.url === track.url &&
    pageReader.state.status !== "idle" &&
    pageReader.state.status !== "error"
  ) {
    activeEngine.toggle();
    return;
  }

  lastTrack = track;
  pageReader.nowPlaying = { slug: track.slug, title: track.title };
  pageReader.scrollLocked = true;
  activeEngine.loadAndPlay(track);
}

export function retryPlayback(): void {
  if (!lastTrack) return;
  const activeEngine = ensureEngine();
  if (!activeEngine) return;
  pageReader.nowPlaying = { slug: lastTrack.slug, title: lastTrack.title };
  pageReader.scrollLocked = true;
  activeEngine.loadAndPlay(lastTrack);
}

export function togglePlayback(): void {
  engine?.toggle();
}

export function skipPlayback(seconds: number): void {
  engine?.skip(seconds);
}

export function seekPlayback(seconds: number): void {
  engine?.seekTo(seconds);
}

export function setPlaybackRate(rate: number): void {
  engine?.setRate(rate);
}

export function stopPlayback(): void {
  lastTrack = null;
  pageReader.nowPlaying = null;
  pageReader.scrollLocked = true;
  engine?.reset();
}

export function getSentences(): Array<string> {
  return engine?.getSentences() ?? [];
}

export function getProgress(): { index: number; fraction: number } | null {
  return engine?.getProgress() ?? null;
}

export function unlockScroll(): void {
  pageReader.scrollLocked = false;
}

export function lockScroll(): void {
  pageReader.scrollLocked = true;
}
