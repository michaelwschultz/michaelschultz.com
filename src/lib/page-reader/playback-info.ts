export const PLAYBACK_INFO_TEXT =
  "Pre-generated audio narration synced to the article text. Reader design inspired by";

export const STANDARD_READER_URL = "https://standard-reader.app";
export const STANDARD_READER_LABEL = "standard-reader.app";

let playbackInfoTooltipCount = 0;

export function createPlaybackInfoTooltipId(): string {
  return `playback-info-${++playbackInfoTooltipCount}`;
}
