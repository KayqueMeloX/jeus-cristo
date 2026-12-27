/** Ignore tiny currentTime jitter so normal playback is never treated as a seek. */
export const VSL_SEEK_TOLERANCE_SECONDS = 0.45;

/** Resume prompts only appear after the viewer has watched this many real seconds. */
export const VSL_RESUME_MIN_SECONDS = 10;

/**
 * VTurb-style exponent: values below 1 push the bar forward early, then ease toward 100%.
 * At 30% of real time the bar is already past 50%; at 40% it is about 60%.
 */
export const VTURB_PROGRESS_EXPONENT = 0.55;

export const VSL_SEEK_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "j",
  "J",
  "l",
  "L",
  ",",
  ".",
]);

/** Map real playback ratio onto the classic VTurb fake progress curve (0–100). */
export function vturbFakeProgress(currentTime: number, duration: number): number {
  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, currentTime / duration));
  return Math.pow(ratio, VTURB_PROGRESS_EXPONENT) * 100;
}

export function readVslProgress(key: string): number | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const seconds = Number(raw);
    if (!Number.isFinite(seconds) || seconds < VSL_RESUME_MIN_SECONDS) return null;
    return seconds;
  } catch {
    return null;
  }
}

export function writeVslProgress(key: string, seconds: number): void {
  if (!Number.isFinite(seconds) || seconds < VSL_RESUME_MIN_SECONDS) return;
  try {
    localStorage.setItem(key, String(seconds));
  } catch {
    /* storage unavailable */
  }
}

export function clearVslProgress(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export function safePlay(video: HTMLVideoElement): void {
  try {
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  } catch {
    /* autoplay or jsdom may reject playback */
  }
}

export function seekVideo(video: HTMLVideoElement, seconds: number): void {
  try {
    video.currentTime = Math.max(0, seconds);
  } catch {
    /* currentTime may be read-only in tests */
  }
}
