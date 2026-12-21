export type ReaderCapability = {
  supported: boolean;
  reason: string | null;
};

/** Whether this browser can play pre-generated audio via HTMLAudioElement. */
export function getReaderCapability(): ReaderCapability {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return {
      supported: false,
      reason: "Audio playback is not supported in this browser.",
    };
  }
  return { supported: true, reason: null };
}

/** Whether this browser supports the CSS Custom Highlight API for synced sentence highlighting. */
export function supportsCssHighlight(): boolean {
  if (typeof window === "undefined") return false;
  return "Highlight" in window && typeof CSS !== "undefined" && "highlights" in CSS;
}
