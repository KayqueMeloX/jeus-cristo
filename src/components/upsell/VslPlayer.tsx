import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface VslPlayerProps {
  src: string;
  poster?: string | undefined;
  /** Called on every time update with the current second. */
  onProgress?: (seconds: number) => void;
  /** Called when playback reaches the end. */
  onEnded?: () => void;
  /**
   * Default true: autoplay muted with a tap-to-unmute overlay, matching /offer.
   * False: wait for a play tap, then play with sound.
   */
  autoPlayMuted?: boolean;
  className?: string;
  /** Overlay shown until the first play when autoPlayMuted is false. */
  startOverlay?: ReactNode;
  /** Overlay shown while paused after playback has started. */
  pausedOverlay?: ReactNode;
  /** Persistent overlay on the video, used for pitch-time offer cards. */
  pitchOverlay?: ReactNode;
  /** Thin non-seekable progress bar. Default sits inside the video frame. */
  progressPlacement?: "inside" | "below";
}

/** Ignore tiny currentTime jitter so normal playback is never treated as a seek. */
const SEEK_TOLERANCE_SECONDS = 0.45;
const SEEK_KEYS = new Set([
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
  "MediaTrackNext",
  "MediaTrackPrevious",
  "MediaFastForward",
  "MediaRewind",
]);
const CONTROLS_LIST = "nodownload nofullscreen noremoteplayback noplaybackrate";
const DEFAULT_FRAME =
  "relative mx-auto mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-card shadow-2xl";

/**
 * Sales video matching the /offer VSL: no native seek/scrub controls,
 * tap/click only to play or pause, and skip-ahead snapped back.
 */
export function VslPlayer({
  src,
  poster,
  onProgress,
  onEnded,
  autoPlayMuted = true,
  className,
  startOverlay,
  pausedOverlay,
  pitchOverlay,
  progressPlacement = "inside",
}: VslPlayerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const watchedTime = useRef(0);
  const allowSeek = useRef(false);
  const clickToStart = autoPlayMuted === false;
  const [muted, setMuted] = useState(!clickToStart);
  const [started, setStarted] = useState(!clickToStart);
  const [paused, setPaused] = useState(clickToStart);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.controls = false;
    video.disablePictureInPicture = true;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("controlslist", CONTROLS_LIST);
    if (clickToStart && !started) {
      video.autoplay = false;
      video.muted = false;
    }
  }, [clickToStart, started]);

  useEffect(() => {
    const blockWindowSeekKeys = (event: globalThis.KeyboardEvent) => {
      if (!event.key.startsWith("Media")) return;
      if (!SEEK_KEYS.has(event.key)) return;
      event.preventDefault();
    };
    window.addEventListener("keydown", blockWindowSeekKeys);
    return () => window.removeEventListener("keydown", blockWindowSeekKeys);
  }, []);

  const rememberWatched = (video: HTMLVideoElement) => {
    if (video.seeking) return;
    if (video.currentTime + SEEK_TOLERANCE_SECONDS >= watchedTime.current) {
      watchedTime.current = Math.max(watchedTime.current, video.currentTime);
    }
  };

  const lockSeek = (video: HTMLVideoElement) => {
    if (allowSeek.current) return;
    const allowed = watchedTime.current;
    if (
      video.currentTime > allowed + SEEK_TOLERANCE_SECONDS ||
      video.currentTime + SEEK_TOLERANCE_SECONDS < allowed
    ) {
      video.currentTime = allowed;
    }
  };

  const playSafe = (video: HTMLVideoElement) => {
    const play = video.play();
    if (play && play.catch) play.catch(() => {});
  };

  const startWithSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    setMuted(false);
    setStarted(true);
    setPaused(false);
    playSafe(v);
  };

  const unmute = () => {
    const v = ref.current;
    if (!v) return;
    allowSeek.current = true;
    v.currentTime = 0;
    watchedTime.current = 0;
    allowSeek.current = false;
    v.muted = false;
    setMuted(false);
    setPaused(false);
    playSafe(v);
  };

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      playSafe(v);
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const onSurfaceClick = () => {
    if (clickToStart && !started) {
      startWithSound();
      return;
    }
    if (muted) {
      unmute();
      return;
    }
    toggle();
  };

  const blockSeekKeys = (e: KeyboardEvent<HTMLVideoElement>) => {
    if (SEEK_KEYS.has(e.key)) e.preventDefault();
  };

  const progressBar = (!clickToStart || started) && (
    <div
      className={
        progressPlacement === "below"
          ? "pointer-events-none mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#3a2a16]"
          : "pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-background/30"
      }
      aria-hidden="true"
    >
      <div
        className={`h-full transition-[width] duration-500 ease-linear ${progressPlacement === "below" ? "bg-[#f0c14b]" : "bg-primary"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );

  return (
    <div className={progressPlacement === "below" ? "relative mx-auto w-full" : undefined}>
    <div className={`vsl-locked-player ${className ?? DEFAULT_FRAME}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay={!clickToStart}
        muted={!clickToStart}
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        controlsList={CONTROLS_LIST}
        onContextMenu={(e) => e.preventDefault()}
        onClick={onSurfaceClick}
        onKeyDown={blockSeekKeys}
        onSeeking={(e) => lockSeek(e.currentTarget)}
        onSeeked={(e) => lockSeek(e.currentTarget)}
        onRateChange={(e) => {
          if (e.currentTarget.playbackRate !== 1) e.currentTarget.playbackRate = 1;
        }}
        onPlay={() => {
          setStarted(true);
          setPaused(false);
        }}
        onPause={() => {
          if (!muted && started) setPaused(true);
        }}
        onEnded={() => {
          setPaused(true);
          onEnded?.();
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          rememberWatched(v);
          onProgress?.(v.currentTime);
          // Fast-start curve: the bar looks quicker early on, like VTurb.
          if (v.duration) setPct(Math.sqrt(v.currentTime / v.duration) * 100);
        }}
        className="h-full w-full cursor-pointer object-cover"
      />
      {clickToStart && !started && (
        <button
          type="button"
          onClick={startWithSound}
          aria-label="Play video"
          className="absolute inset-0 z-30"
        >
          {startOverlay ?? (
            <span className="flex h-full w-full items-center justify-center bg-background/40">
              <span className="rounded-full bg-primary p-5 text-primary-foreground shadow-2xl">
                <svg
                  viewBox="0 0 24 24"
                  className="h-10 w-10"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          )}
        </button>
      )}
      {muted && (
        <button
          type="button"
          onClick={unmute}
          aria-label="Your video has started. Click to listen with sound"
          className="absolute inset-0 flex items-center justify-center bg-background/40 p-4"
        >
          <span className="flex max-w-[260px] animate-pulse flex-col items-center gap-2 rounded-2xl bg-primary px-5 py-4 font-bold text-primary-foreground shadow-2xl">
            <span className="text-sm">Your video has already started</span>
            <svg viewBox="0 0 24 24" className="h-12 w-12" fill="currentColor" aria-hidden="true">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
            </svg>
            <span className="text-sm">Click to listen</span>
          </span>
        </button>
      )}
      {!muted && started && paused && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Resume video"
          className="absolute inset-0 z-10 flex items-center justify-center bg-background/40"
        >
          {pausedOverlay ?? (
            <span className="rounded-full bg-primary p-5 text-primary-foreground shadow-2xl">
              <svg viewBox="0 0 24 24" className="h-10 w-10" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </button>
      )}
      {pitchOverlay ? <div className="pointer-events-none absolute inset-0 z-40">{pitchOverlay}</div> : null}
      {progressPlacement === "inside" ? progressBar : null}
    </div>
    {progressPlacement === "below" ? progressBar : null}
    </div>
  );
}
