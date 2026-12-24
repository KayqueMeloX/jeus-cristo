import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfferPage } from "@/routes/offer";

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

function offerVideo(container: HTMLElement) {
  const video = container.querySelector("video");
  if (!video) throw new Error("The offer video must exist");
  return video;
}

function pitch() {
  return document.getElementById("offerPitch");
}

describe("offer pitch reveal", () => {
  it("keeps kits and offer content hidden until the VSL reaches 542 seconds", () => {
    const { container } = render(<OfferPage />);
    const video = offerVideo(container);

    expect(pitch()).toHaveAttribute("hidden");
    expect(screen.queryByRole("heading", { name: "Make your choice now" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Your themes for reflection:" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Seed of Faith — $27" })).toBeNull();

    Object.defineProperty(video, "currentTime", { configurable: true, value: 541 });
    fireEvent.timeUpdate(video);
    expect(pitch()).toHaveAttribute("hidden");
    expect(screen.queryByRole("heading", { name: "Make your choice now" })).toBeNull();

    Object.defineProperty(video, "currentTime", { configurable: true, value: 542 });
    fireEvent.timeUpdate(video);
    expect(pitch()).not.toHaveAttribute("hidden");
    expect(screen.getByRole("heading", { name: "Make your choice now" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Your themes for reflection:" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Seed of Faith — $27" })).toBeInTheDocument();
  });

  it("reveals immediately when the viewer seeks past 542 seconds", () => {
    const { container } = render(<OfferPage />);
    const video = offerVideo(container);

    Object.defineProperty(video, "currentTime", { configurable: true, value: 600 });
    fireEvent.seeked(video);
    expect(pitch()).not.toHaveAttribute("hidden");
    expect(screen.getByRole("heading", { name: "Make your choice now" })).toBeInTheDocument();
  });

  it("keeps the pitch visible if the video loops or seeks backward", () => {
    const { container } = render(<OfferPage />);
    const video = offerVideo(container);

    Object.defineProperty(video, "currentTime", { configurable: true, value: 542 });
    fireEvent.timeUpdate(video);
    expect(screen.getByRole("heading", { name: "Make your choice now" })).toBeInTheDocument();

    Object.defineProperty(video, "currentTime", { configurable: true, value: 0 });
    fireEvent.timeUpdate(video);
    fireEvent.seeked(video);
    expect(pitch()).not.toHaveAttribute("hidden");
    expect(screen.getByRole("heading", { name: "Make your choice now" })).toBeInTheDocument();
  });

  it("reveals the offers if the video fails to load", () => {
    const { container } = render(<OfferPage />);
    const video = offerVideo(container);

    expect(pitch()).toHaveAttribute("hidden");
    fireEvent.error(video);
    expect(pitch()).not.toHaveAttribute("hidden");
    expect(screen.getByRole("heading", { name: "Make your choice now" })).toBeInTheDocument();
  });
});
