import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  VSL_RESUME_MIN_SECONDS,
  VSL_SEEK_KEYS,
  VSL_SEEK_TOLERANCE_SECONDS,
  clearVslProgress,
  readVslProgress,
  safePlay,
  seekVideo,
  vturbFakeProgress,
  writeVslProgress,
} from "@/lib/vturb-vsl";

export interface VturbVslPlayerProps {
  src: string;
  poster?: string | undefined;
  /** When set, real watched time is stored here for the returning-visitor resume prompt. */
  resumeKey?: string | undefined;
  /** Fires only during real unmuted playback, never during the muted autoplay preview. */
  onUnmutedProgress?: ((seconds: number) => void) | undefined;
  onEnded?: (() => void) | undefined;
}

type PlayerPhase = "preview" | "resume" | "watching";

function startMutedPreview(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.playbackRate = 1;
  safePlay(video);
}

/**
 * Classic VTurb-style sales player: muted looping preview, unmute overlay,
 * fake progress, anti-seek, pause card, and returning-visitor resume.
 */
export function VturbVslPlayer({
  src,
  poster,
  resumeKey,
  onUnmutedProgress,
  onEnded,
}: VturbVslPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const watchedTime = useRef(0);
  const allowSeek = useRef(false);
  const resumeAt = useRef(0);
  const ended = useRef(false);
  const phaseRef = useRef<PlayerPhase>("preview");
  const [phase, setPhase] = useState<PlayerPhase>("preview");
  const [paused, setPaused] = useState(false);
  const [pct, setPct] = useState(0);

  const setPlayerPhase = (next: PlayerPhase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  useEffect(() => {
    const saved = resumeKey ? readVslProgress(resumeKey) : null;
    if (saved != null) {
      resumeAt.current = saved;
      setPlayerPhase("resume");
    }
    const video = videoRef.current;
    if (video) startMutedPreview(video);
  }, [resumeKey]);

  useEffect(() => {
    if (phase !== "watching") return;
    const blockSeekKeys = (event: globalThis.KeyboardEvent) => {
      if (!VSL_SEEK_KEYS.has(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", blockSeekKeys, true);
    return () => window.removeEventListener("keydown", blockSeekKeys, true);
  }, [phase]);

  const rememberWatched = (video: HTMLVideoElement) => {
    if (phaseRef.current !== "watching" || video.seeking) return;
    if (video.currentTime + VSL_SEEK_TOLERANCE_SECONDS >= watchedTime.current) {
      watchedTime.current = Math.max(watchedTime.current, video.currentTime);
    }
  };

  const lockSeek = (video: HTMLVideoElement) => {
    if (phaseRef.current !== "watching" || allowSeek.current) return;
    const allowed = watchedTime.current;
    if (
      video.currentTime > allowed + VSL_SEEK_TOLERANCE_SECONDS ||
      video.currentTime + VSL_SEEK_TOLERANCE_SECONDS < allowed
    ) {
      allowSeek.current = true;
      seekVideo(video, allowed);
      allowSeek.current = false;
    }
  };

  const beginWatching = (fromSeconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    ended.current = false;
    allowSeek.current = true;
    seekVideo(video, fromSeconds);
    watchedTime.current = fromSeconds;
    allowSeek.current = false;
    video.loop = false;
    video.muted = false;
    video.playbackRate = 1;
    safePlay(video);
    setPlayerPhase("watching");
    setPaused(false);
    if (resumeKey && fromSeconds < VSL_RESUME_MIN_SECONDS) clearVslProgress(resumeKey);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || phaseRef.current !== "watching") return;
    if (ended.current) {
      beginWatching(0);
      return;
    }
    if (video.paused) {
      safePlay(video);
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const onPreviewActivate = () => {
    beginWatching(0);
  };

  const blockContextMenu = (event: MouseEvent) => {
    event.preventDefault();
  };

  const blockVideoSeekKeys = (event: KeyboardEvent<HTMLVideoElement>) => {
    if (VSL_SEEK_KEYS.has(event.key)) event.preventDefault();
  };

  const watching = phase === "watching";

  return (
    <div
      className="relative h-full w-full"
      onContextMenu={blockContextMenu}
      data-vturb-phase={phase}
    >
      <style>{`
        @keyframes vturbPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(184, 136, 18, 0.55); }
          50% { transform: scale(1.045); box-shadow: 0 0 28px 6px rgba(184, 136, 18, 0.35); }
        }
        @keyframes vturbSpeakerPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.72; transform: scale(1.08); }
        }
      `}</style>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted={!watching}
        loop={!watching}
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload noplaybackrate noremoteplayback"
        onContextMenu={blockContextMenu}
        onClick={phase === "preview" ? onPreviewActivate : watching ? togglePlay : undefined}
        onKeyDown={blockVideoSeekKeys}
        onSeeking={(event) => lockSeek(event.currentTarget)}
        onSeeked={(event) => lockSeek(event.currentTarget)}
        onRateChange={(event) => {
          if (event.currentTarget.playbackRate !== 1) event.currentTarget.playbackRate = 1;
        }}
        onPlay={() => {
          if (phaseRef.current === "watching") setPaused(false);
        }}
        onPause={() => {
          if (phaseRef.current === "watching" && !ended.current) setPaused(true);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          rememberWatched(video);
          if (phaseRef.current !== "watching") return;
          onUnmutedProgress?.(video.currentTime);
          if (video.duration) setPct(vturbFakeProgress(video.currentTime, video.duration));
          if (resumeKey) writeVslProgress(resumeKey, video.currentTime);
        }}
        onEnded={() => {
          if (phaseRef.current !== "watching") {
            const video = videoRef.current;
            if (video) startMutedPreview(video);
            return;
          }
          ended.current = true;
          setPaused(false);
          setPct(100);
          if (resumeKey) clearVslProgress(resumeKey);
          onEnded?.();
        }}
        className="h-full w-full cursor-pointer object-cover"
      />

      {phase === "preview" && (
        <button
          type="button"
          onClick={onPreviewActivate}
          aria-label="Your video has already started. Click to listen"
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#0d1730]/35 p-4"
        >
          <span
            className="flex max-w-[280px] flex-col items-center gap-2 rounded-2xl border-2 border-[#b88812] bg-[#0d1730] px-6 py-5 text-center text-[#fffaf0] shadow-[0_12px_40px_rgba(13,23,48,0.45)]"
            style={{ animation: "vturbPulse 1.4s ease-in-out infinite" }}
          >
            <span className="text-sm font-semibold tracking-wide">
              Your video has already started
            </span>
            <svg
              viewBox="0 0 24 24"
              className="h-12 w-12 text-[#b88812]"
              fill="currentColor"
              aria-hidden="true"
              style={{ animation: "vturbSpeakerPulse 1.4s ease-in-out infinite" }}
            >
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
            </svg>
            <span className="text-base font-bold text-[#b88812]">Click to listen</span>
          </span>
        </button>
      )}

      {phase === "resume" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0d1730]/55 p-4">
          <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-2xl border-2 border-[#b88812] bg-[#0d1730] px-5 py-5 text-center text-[#fffaf0] shadow-[0_12px_40px_rgba(13,23,48,0.5)]">
            <p className="text-sm font-semibold tracking-wide">You already started watching</p>
            <button
              type="button"
              onClick={() => beginWatching(resumeAt.current)}
              className="w-full rounded-xl bg-[#b88812] px-4 py-3 text-base font-bold text-[#fffaf0] shadow-lg"
            >
              Continue watching
            </button>
            <button
              type="button"
              onClick={() => beginWatching(0)}
              className="w-full rounded-xl border-2 border-[#b88812] bg-transparent px-4 py-3 text-base font-bold text-[#fffaf0]"
            >
              Watch from the beginning
            </button>
          </div>
        </div>
      )}

      {watching && paused && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Video paused. Click to continue watching"
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#0d1730]/45 p-4"
        >
          <span className="flex max-w-[280px] flex-col items-center gap-3 rounded-2xl border-2 border-[#b88812] bg-[#0d1730] px-6 py-5 text-center text-[#fffaf0] shadow-[0_12px_40px_rgba(13,23,48,0.45)]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#b88812] text-[#fffaf0] shadow-[0_0_24px_rgba(184,136,18,0.5)]">
              <svg viewBox="0 0 24 24" className="h-9 w-9" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="text-base font-bold">Video paused</span>
            <span className="text-sm font-semibold text-[#b88812]">Click to continue watching</span>
          </span>
        </button>
      )}

      {watching && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 bg-[#fffaf0]/25"
          aria-hidden="true"
          data-testid="vturb-progress"
        >
          <div
            className="h-full bg-[#b88812] transition-[width] duration-300 ease-linear"
            style={{ width: `${pct}%` }}
            data-testid="vturb-progress-fill"
          />
        </div>
      )}
    </div>
  );
}
