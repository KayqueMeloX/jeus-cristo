import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VslPlayer } from "@/components/upsell/VslPlayer";

afterEach(cleanup);

describe("locked VSL player", () => {
  beforeEach(() => {
    HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
    HTMLMediaElement.prototype.pause = vi.fn();
  });

  it("autoplays muted with a tap-to-unmute overlay and no native controls", () => {
    const { container } = render(<VslPlayer src="/media/friend-offer-vsl.mp4" />);
    const video = container.querySelector("video");
    if (!video) throw new Error("The VSL video must exist");
    expect(video).not.toHaveAttribute("controls");
    expect(video).toHaveAttribute("autoplay");
    expect(video.muted).toBe(true);
    expect(screen.getByRole("button", { name: /Click to listen/i })).toBeTruthy();
    fireEvent.contextMenu(video);
    expect(video.getAttribute("controlslist")).toContain("nofullscreen");
  });

  it("waits for a play tap when autoPlayMuted is false, then toggles pause", () => {
    const { container } = render(
      <VslPlayer
        src="/media/videos/vip-blessing-vsl.mp4"
        autoPlayMuted={false}
        startOverlay={<span>Tap to Watch Your Private Blessing Message</span>}
      />,
    );
    const video = container.querySelector("video");
    if (!video) throw new Error("The VSL video must exist");
    expect(video).not.toHaveAttribute("autoplay");
    expect(video).not.toHaveAttribute("controls");
    expect(screen.getByText("Tap to Watch Your Private Blessing Message")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Play video" }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(screen.queryByText("Tap to Watch Your Private Blessing Message")).toBeNull();
    Object.defineProperty(video, "paused", { configurable: true, get: () => false });
    fireEvent.play(video);
    fireEvent.click(video);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    fireEvent.pause(video);
    expect(screen.getByRole("button", { name: "Resume video" })).toBeTruthy();
  });
});
