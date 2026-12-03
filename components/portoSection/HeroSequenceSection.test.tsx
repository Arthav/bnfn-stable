import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import OpeningHero from "./HeroSequenceSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderOnPhone(reducedMotion = false) {
  vi.stubGlobal("innerWidth", 390);
  vi.stubGlobal("matchMedia", (query: string) => {
    const minWidth = query.match(/min-width:\s*(\d+)px/);

    return Object.assign(new EventTarget(), {
      matches: !reducedMotion && (!minWidth || window.innerWidth >= Number(minWidth[1])),
    });
  });

  let enterViewport = () => {};
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
      enterViewport = () => callback([{ isIntersecting: true, intersectionRatio: 1 }]);
    }

    observe() {}
    disconnect() {}
  });

  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event("playing"));

    return Promise.resolve();
  });

  const { container } = render(<OpeningHero />);
  const video = container.querySelector("video")!;

  return { enterViewport, play, video };
}

it("starts and reveals the portrait video once the hero enters a phone viewport", () => {
  const { enterViewport, play, video } = renderOnPhone();

  expect(video).not.toHaveAttribute("src");
  act(enterViewport);

  expect(play).toHaveBeenCalledTimes(1);
  expect(video).toHaveAttribute("src", "/images/opening/portrait-turn.mp4");
  expect(video).toHaveAttribute("data-visible", "true");
});

it("leaves the still portrait in place on a phone with reduced motion enabled", () => {
  const { enterViewport, play, video } = renderOnPhone(true);

  act(enterViewport);

  expect(play).not.toHaveBeenCalled();
  expect(video).not.toHaveAttribute("src");
  expect(video).not.toHaveAttribute("data-visible");
});

it("lets the user start motion when the phone blocks autoplay", async () => {
  const { enterViewport, play, video } = renderOnPhone();
  play.mockRejectedValueOnce(new DOMException("Autoplay blocked", "NotAllowedError"));

  act(enterViewport);
  const playButton = await screen.findByRole("button", { name: "Play portrait motion" });
  expect(video).not.toHaveAttribute("data-visible");

  fireEvent.click(playButton);

  expect(play).toHaveBeenCalledTimes(2);
  expect(video).toHaveAttribute("data-visible", "true");
  expect(screen.getByRole("button", { name: "Pause portrait motion" })).toBe(playButton);
});
