import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VturbVslPlayer } from "@/components/vsl/VturbVslPlayer";
import { VIP_VIDEO_POSTER, VIP_VIDEO_SRC, VIP_VSL_PROGRESS_KEY } from "@/lib/vip-blessing";
import { vturbFakeProgress } from "@/lib/vturb-vsl";

function mockMedia(): void {
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    configurable: true,
    writable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLMediaElement.prototype, "pause", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
}

function playerVideo(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector("video");
  if (!video) throw new Error("The VSL video must exist");
  return video;
}

function setCurrentTime(video: HTMLVideoElement, seconds: number): { get: () => number } {
  let currentTime = seconds;
  Object.defineProperty(video, "currentTime", {
    configurable: true,
    get: () => currentTime,
    set: (value: number) => {
      currentTime = value;
    },
  });
  return { get: () => currentTime };
}

beforeEach(() => {
  localStorage.clear();
  mockMedia();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("VTurb VSL player", () => {
  it("autoplays a muted looping preview without native controls", () => {
    const { container } = render(<VturbVslPlayer src={VIP_VIDEO_SRC} poster={VIP_VIDEO_POSTER} />);
    const video = playerVideo(container);
    expect(video).not.toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("disablepictureinpicture");
    expect(video.getAttribute("controlslist")).toContain("nodownload");
    expect(video.getAttribute("controlslist")).toContain("noplaybackrate");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(screen.getByText("Your video has already started")).toBeTruthy();
    expect(screen.getByText("Click to listen")).toBeTruthy();
    expect(screen.queryByTestId("vturb-progress")).toBeNull();
  });

  it("unmutes from the start, drops looping, and reports only unmuted progress", () => {
    const onUnmutedProgress = vi.fn();
    const { container } = render(
      <VturbVslPlayer
        src={VIP_VIDEO_SRC}
        poster={VIP_VIDEO_POSTER}
        onUnmutedProgress={onUnmutedProgress}
      />,
    );
    const video = playerVideo(container);
    const time = setCurrentTime(video, 18);
    Object.defineProperty(video, "duration", { configurable: true, value: 100 });
    fireEvent.timeUpdate(video);
    expect(onUnmutedProgress).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Click to listen/i }));
    expect(video.muted).toBe(false);
    expect(video.loop).toBe(false);
    expect(time.get()).toBe(0);
    expect(screen.queryByText("Your video has already started")).toBeNull();
    expect(screen.getByTestId("vturb-progress")).toBeTruthy();

    time.get();
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => 40,
      set: () => {},
    });
    fireEvent.timeUpdate(video);
    expect(onUnmutedProgress).toHaveBeenCalledWith(40);
    expect(screen.getByTestId("vturb-progress-fill")).toHaveStyle({
      width: `${vturbFakeProgress(40, 100)}%`,
    });
  });

  it("pauses with a continue overlay and blocks skip-ahead seeks", () => {
    const { container } = render(<VturbVslPlayer src={VIP_VIDEO_SRC} poster={VIP_VIDEO_POSTER} />);
    const video = playerVideo(container);
    fireEvent.click(screen.getByRole("button", { name: /Click to listen/i }));
    const time = setCurrentTime(video, 12);
    fireEvent.timeUpdate(video);
    fireEvent.click(video);
    fireEvent.pause(video);
    expect(screen.getByText("Video paused")).toBeTruthy();
    expect(screen.getByText("Click to continue watching")).toBeTruthy();

    time.get();
    let currentTime = 12;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => currentTime,
      set: (value: number) => {
        currentTime = value;
      },
    });
    fireEvent.timeUpdate(video);
    currentTime = 48;
    fireEvent.seeking(video);
    expect(currentTime).toBe(12);
  });

  it("blocks the context menu and seek keyboard shortcuts", () => {
    const { container } = render(<VturbVslPlayer src={VIP_VIDEO_SRC} poster={VIP_VIDEO_POSTER} />);
    const video = playerVideo(container);
    fireEvent.click(screen.getByRole("button", { name: /Click to listen/i }));
    const context = fireEvent.contextMenu(video);
    expect(context).toBe(false);
    const key = fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(key).toBe(false);
  });

  it("offers continue or restart when a returning visitor has saved progress", () => {
    localStorage.setItem(VIP_VSL_PROGRESS_KEY, "27");
    const { container } = render(
      <VturbVslPlayer
        src={VIP_VIDEO_SRC}
        poster={VIP_VIDEO_POSTER}
        resumeKey={VIP_VSL_PROGRESS_KEY}
      />,
    );
    const video = playerVideo(container);
    const time = setCurrentTime(video, 0);
    expect(screen.getByRole("button", { name: "Continue watching" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Watch from the beginning" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue watching" }));
    expect(video.muted).toBe(false);
    expect(time.get()).toBe(27);
  });

  it("saves watched time after 10 seconds and clears it when the video ends", () => {
    const onEnded = vi.fn();
    const { container } = render(
      <VturbVslPlayer
        src={VIP_VIDEO_SRC}
        poster={VIP_VIDEO_POSTER}
        resumeKey={VIP_VSL_PROGRESS_KEY}
        onEnded={onEnded}
      />,
    );
    const video = playerVideo(container);
    fireEvent.click(screen.getByRole("button", { name: /Click to listen/i }));
    setCurrentTime(video, 9);
    fireEvent.timeUpdate(video);
    expect(localStorage.getItem(VIP_VSL_PROGRESS_KEY)).toBeNull();
    setCurrentTime(video, 16);
    fireEvent.timeUpdate(video);
    expect(localStorage.getItem(VIP_VSL_PROGRESS_KEY)).toBe("16");
    fireEvent.ended(video);
    expect(localStorage.getItem(VIP_VSL_PROGRESS_KEY)).toBeNull();
    expect(onEnded).toHaveBeenCalledTimes(1);
  });
});
