import { site } from "$lib/config/site";

const STATE_TICK_MS = 200;
const MIN_RATE = 0.5;
const MAX_RATE = 2;
const DEFAULT_SKIP_SECONDS = 15;

let lastRate = 1;

export type ReaderStatus = "idle" | "loading" | "playing" | "paused" | "error";

export interface ReaderState {
  status: ReaderStatus;
  currentTime: number;
  duration: number;
  rate: number;
  hasTimings: boolean;
  error: string | null;
}

export interface AudioTrackMeta {
  slug: string;
  title: string;
  url: string;
  timingsUrl?: string;
  duration: number;
  voice?: string;
  artwork?: string;
}

export interface SentenceTiming {
  text: string;
  start: number;
  end: number;
}

interface TimingManifest {
  version?: number;
  slug?: string;
  duration?: number;
  sentences?: Array<SentenceTiming>;
}

const INITIAL_STATE: ReaderState = {
  status: "idle",
  currentTime: 0,
  duration: 0,
  rate: 1,
  hasTimings: false,
  error: null,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function setPreservesPitch(audio: HTMLAudioElement): void {
  const extended = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  if ("preservesPitch" in extended) extended.preservesPitch = true;
  if ("mozPreservesPitch" in extended) extended.mozPreservesPitch = true;
  if ("webkitPreservesPitch" in extended) extended.webkitPreservesPitch = true;
}

function resolveArtworkUrl(artwork?: string): string | undefined {
  if (!artwork || typeof window === "undefined") return undefined;
  try {
    return new URL(artwork, window.location.origin).href;
  } catch {
    return undefined;
  }
}

export class PageReaderEngine {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<(state: ReaderState) => void>();
  private rate = lastRate;
  private state: ReaderState = { ...INITIAL_STATE, rate: lastRate };
  private track: AudioTrackMeta | null = null;
  private timings: Array<SentenceTiming> = [];
  private sentences: Array<string> = [];
  private timingsAbort: AbortController | null = null;
  private ticker: ReturnType<typeof setInterval> | null = null;
  private playSeq = 0;

  private readonly onLoadedMetadata = () => {
    const audio = this.audio;
    if (!audio || !this.track) return;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      this.setState({ duration: audio.duration });
      this.updateMediaSessionPosition();
    }
  };

  private readonly onWaiting = () => {
    const audio = this.audio;
    if (!audio || !this.track || audio.paused || audio.ended) return;
    this.setState({ status: "loading" });
  };

  private readonly onPlaying = () => {
    const audio = this.audio;
    if (!audio || !this.track) return;
    this.startTicker();
    this.setState({
      status: "playing",
      currentTime: audio.currentTime,
      duration:
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : this.state.duration,
      error: null,
    });
    this.updateMediaSessionPlaybackState("playing");
    this.updateMediaSessionPosition();
  };

  private readonly onPause = () => {
    const audio = this.audio;
    if (!audio || !this.track || audio.ended) return;
    this.stopTicker();
    this.setState({ status: "paused", currentTime: audio.currentTime });
    this.updateMediaSessionPlaybackState("paused");
    this.updateMediaSessionPosition();
  };

  private readonly onEnded = () => {
    const audio = this.audio;
    if (!audio || !this.track) return;
    this.stopTicker();
    const duration =
      Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : this.state.duration;
    this.setState({ status: "paused", currentTime: duration, duration });
    this.updateMediaSessionPlaybackState("paused");
    this.updateMediaSessionPosition();
  };

  private readonly onTimeUpdate = () => {
    const audio = this.audio;
    if (!audio || !this.track || audio.ended) return;
    this.setState({ currentTime: audio.currentTime });
  };

  private readonly onError = () => {
    if (!this.track) return;
    this.stopTicker();
    this.setState({
      status: "error",
      error: "Couldn’t load the audio. Tap retry to try again.",
    });
    this.updateMediaSessionPlaybackState("none");
  };

  subscribe(listener: (state: ReaderState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): ReaderState {
    return this.state;
  }

  getSentences(): Array<string> {
    return this.sentences;
  }

  getProgress(): { index: number; fraction: number } | null {
    const timings = this.timings;
    if (timings.length === 0) return null;

    const time = this.currentTime();
    let lo = 0;
    let hi = timings.length - 1;
    let index = 0;

    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      if (timings[mid].start <= time) {
        index = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    const active = timings[index];
    const span = active.end - active.start;
    const fraction = span > 0 ? clamp((time - active.start) / span, 0, 1) : 0;
    return { index, fraction };
  }

  private setState(patch: Partial<ReaderState>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener(this.state);
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof document === "undefined") return null;
    if (this.audio) return this.audio;

    const audio = document.createElement("audio");
    audio.preload = "none";
    audio.setAttribute("playsinline", "");
    audio.addEventListener("loadedmetadata", this.onLoadedMetadata);
    audio.addEventListener("durationchange", this.onLoadedMetadata);
    audio.addEventListener("waiting", this.onWaiting);
    audio.addEventListener("playing", this.onPlaying);
    audio.addEventListener("pause", this.onPause);
    audio.addEventListener("ended", this.onEnded);
    audio.addEventListener("timeupdate", this.onTimeUpdate);
    audio.addEventListener("error", this.onError);

    this.audio = audio;
    return audio;
  }

  private currentTime(): number {
    return this.audio ? this.audio.currentTime : this.state.currentTime;
  }

  private startTicker(): void {
    this.stopTicker();
    this.ticker = globalThis.setInterval(() => {
      if (this.audio && !this.audio.paused && !this.audio.ended) {
        this.setState({ currentTime: this.audio.currentTime });
      }
    }, STATE_TICK_MS);
  }

  private stopTicker(): void {
    if (this.ticker !== null) {
      globalThis.clearInterval(this.ticker);
      this.ticker = null;
    }
  }

  private abortTimingsFetch(): void {
    this.timingsAbort?.abort();
    this.timingsAbort = null;
  }

  private fetchTimings(url: string | undefined, trackUrl: string): void {
    this.abortTimingsFetch();
    if (!url || typeof fetch === "undefined") return;

    const controller = new AbortController();
    this.timingsAbort = controller;

    void fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<TimingManifest>;
      })
      .then((manifest) => {
        if (controller.signal.aborted || this.track?.url !== trackUrl) return;
        const sentences = Array.isArray(manifest.sentences) ? manifest.sentences : [];
        this.timings = sentences;
        this.sentences = sentences.map((item) => item.text);
        const patch: Partial<ReaderState> = { hasTimings: sentences.length > 0 };
        if (
          this.state.duration <= 0 &&
          typeof manifest.duration === "number" &&
          manifest.duration > 0
        ) {
          patch.duration = manifest.duration;
        }
        this.setState(patch);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.warn("[page-reader] timings manifest unavailable; continuing audio only", error);
      });
  }

  private setupMediaSession(track: AudioTrackMeta): void {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const artworkUrl = resolveArtworkUrl(
      track.artwork ?? "/static/favicons/android-chrome-512x512.png",
    );

    try {
      ms.metadata = new MediaMetadata({
        title: track.title,
        artist: site.author,
        album: "Thoughts",
        artwork: artworkUrl ? [{ src: artworkUrl }] : [],
      });
    } catch {
      // Ignore environments with partial MediaMetadata support.
    }

    const setHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null,
    ): void => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported actions in older browsers.
      }
    };

    setHandler("play", () => this.play());
    setHandler("pause", () => this.pause());
    setHandler("seekbackward", (details) =>
      this.skip(-(details?.seekOffset ?? DEFAULT_SKIP_SECONDS)),
    );
    setHandler("seekforward", (details) => this.skip(details?.seekOffset ?? DEFAULT_SKIP_SECONDS));
    setHandler("seekto", (details) => {
      if (typeof details?.seekTime === "number") {
        this.seekTo(details.seekTime);
      }
    });
    setHandler("stop", () => this.reset());
  }

  private clearMediaSession(): void {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    try {
      ms.metadata = null;
      ms.playbackState = "none";
    } catch {
      // Ignore partial support.
    }
    const actions: Array<MediaSessionAction> = [
      "play",
      "pause",
      "seekbackward",
      "seekforward",
      "seekto",
      "stop",
    ];
    for (const action of actions) {
      try {
        ms.setActionHandler(action, null);
      } catch {
        // Ignore unsupported actions.
      }
    }
  }

  private updateMediaSessionPlaybackState(state: MediaSessionPlaybackState): void {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.playbackState = state;
    } catch {
      // Ignore partial support.
    }
  }

  private updateMediaSessionPosition(): void {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    if (typeof ms.setPositionState !== "function") return;
    const duration = this.state.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;

    try {
      ms.setPositionState({
        duration,
        playbackRate: this.rate,
        position: clamp(this.currentTime(), 0, duration),
      });
    } catch {
      // Ignore invalid position state ranges during buffering transitions.
    }
  }

  private startAudioPlayback(audio: HTMLAudioElement): void {
    const seq = ++this.playSeq;
    audio.playbackRate = this.rate;
    setPreservesPitch(audio);

    const playPromise = audio.play();
    if (!playPromise) return;

    playPromise.catch((error: unknown) => {
      if (seq !== this.playSeq || !this.track) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      this.stopTicker();
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        this.setState({
          status: "paused",
          error: null,
        });
        return;
      }
      this.setState({
        status: "error",
        error: "Couldn’t play audio. Tap retry to try again.",
      });
    });
  }

  /**
   * Load (if needed) and start playing a track synchronously inside a user gesture
   * so iOS Safari unlocks playback on the first tap.
   */
  loadAndPlay(track: AudioTrackMeta): void {
    const audio = this.ensureAudio();
    if (!audio) {
      this.setState({
        status: "error",
        error: "Audio isn’t supported in this browser.",
      });
      return;
    }

    const isSameTrack = this.track?.url === track.url && this.state.status !== "error";

    if (!isSameTrack) {
      this.track = track;
      this.timings = [];
      this.sentences = [];
      audio.pause();
      audio.src = track.url;
      audio.currentTime = 0;
      this.setupMediaSession(track);
      this.fetchTimings(track.timingsUrl, track.url);
    } else if (audio.ended) {
      audio.currentTime = 0;
    }

    this.setState({
      status: "loading",
      currentTime: isSameTrack ? audio.currentTime : 0,
      duration:
        isSameTrack && Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : track.duration,
      hasTimings: isSameTrack ? this.timings.length > 0 : false,
      error: null,
    });

    this.startAudioPlayback(audio);
  }

  play(): void {
    const audio = this.audio;
    if (!audio || !this.track) return;
    if (
      audio.ended ||
      (this.state.duration > 0 && audio.currentTime >= this.state.duration - 0.1)
    ) {
      audio.currentTime = 0;
    }
    this.setState({ status: "loading", error: null });
    this.startAudioPlayback(audio);
  }

  pause(): void {
    const audio = this.audio;
    if (!audio) return;
    this.playSeq += 1;
    audio.pause();
    this.stopTicker();
    this.setState({ status: "paused", currentTime: audio.currentTime });
    this.updateMediaSessionPlaybackState("paused");
    this.updateMediaSessionPosition();
  }

  toggle(): void {
    if (this.state.status === "playing" || this.state.status === "loading") {
      this.pause();
    } else {
      this.play();
    }
  }

  seekTo(seconds: number): void {
    const audio = this.audio;
    if (!audio || !this.track) return;
    const duration =
      Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : this.state.duration;
    const target = duration > 0 ? clamp(seconds, 0, duration) : Math.max(0, seconds);
    audio.currentTime = target;
    this.setState({ currentTime: target });
    this.updateMediaSessionPosition();
  }

  skip(deltaSeconds: number): void {
    this.seekTo(this.currentTime() + deltaSeconds);
  }

  setRate(rate: number): void {
    const next = clamp(rate, MIN_RATE, MAX_RATE);
    if (next === this.rate) return;
    this.rate = next;
    lastRate = next;
    if (this.audio) {
      this.audio.playbackRate = next;
      setPreservesPitch(this.audio);
    }
    this.setState({ rate: next });
    this.updateMediaSessionPosition();
  }

  reset(): void {
    this.playSeq += 1;
    this.abortTimingsFetch();
    this.stopTicker();
    this.track = null;
    this.timings = [];
    this.sentences = [];
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute("src");
      this.audio.load();
    }
    this.clearMediaSession();
    this.setState({ ...INITIAL_STATE, rate: this.rate });
  }

  dispose(): void {
    this.reset();
    if (this.audio) {
      this.audio.removeEventListener("loadedmetadata", this.onLoadedMetadata);
      this.audio.removeEventListener("durationchange", this.onLoadedMetadata);
      this.audio.removeEventListener("waiting", this.onWaiting);
      this.audio.removeEventListener("playing", this.onPlaying);
      this.audio.removeEventListener("pause", this.onPause);
      this.audio.removeEventListener("ended", this.onEnded);
      this.audio.removeEventListener("timeupdate", this.onTimeUpdate);
      this.audio.removeEventListener("error", this.onError);
      this.audio = null;
    }
    this.listeners.clear();
  }
}
