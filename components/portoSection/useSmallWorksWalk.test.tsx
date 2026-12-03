import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import useSmallWorksWalk from "./useSmallWorksWalk";

const TRACK_START = 2000;
const TRACK_HEIGHT = 1660;
const STICKY_HEIGHT = 400;
const beforeStopChange = vi.fn();
let scrollY = 0;
let allowsMotion = true;
let frame: FrameRequestCallback | undefined;

function Gallery() {
    const { trackRef, stickyRef, cameraRef, activeIndex, step } = useSmallWorksWalk(3, beforeStopChange);

    return (
        <div ref={trackRef} data-gallery-track>
            <div ref={stickyRef} data-gallery-viewport>
                <div ref={cameraRef}>
                    <div data-gallery-bay />
                    {[0, 1, 2].map((index) => (
                        <div key={index} data-gallery-bay data-current={index === 0}>
                            <div data-gallery-panel />
                        </div>
                    ))}
                </div>
                <output>{activeIndex}</output>
                <button type="button" onClick={() => step(1)}>Next</button>
            </div>
        </div>
    );
}

function scrollTo(top: number) {
    scrollY = top;
    fireEvent.scroll(window);
}

function paintFrame() {
    const pending = frame;
    frame = undefined;
    act(() => pending?.(0));
}

beforeEach(() => {
    scrollY = 0;
    allowsMotion = true;
    frame = undefined;
    beforeStopChange.mockClear();
    vi.stubGlobal("ResizeObserver", class {
        observe() {}
        disconnect() {}
    });
    vi.stubGlobal("matchMedia", () => ({ matches: allowsMotion, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => {
        frame = callback;
        return 1;
    }));
    vi.spyOn(window, "scrollY", "get").mockImplementation(() => scrollY);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
        return this.hasAttribute("data-gallery-track") ? TRACK_HEIGHT : STICKY_HEIGHT;
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => (
        { top: TRACK_START - scrollY } as DOMRect
    ));
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

it("schedules camera updates while walking and when jumping past either end", () => {
    const { container } = render(<Gallery />);
    paintFrame();

    scrollTo(250);
    expect(frame).toBeUndefined();

    scrollTo(2500);
    expect(frame).toBeDefined();
    paintFrame();
    expect(screen.getByRole("status")).toHaveTextContent("1");
    expect(container.querySelectorAll("[data-gallery-bay]")[2]).toHaveAttribute("data-current", "true");

    scrollTo(3500);
    expect(frame).toBeDefined();
    paintFrame();
    expect(screen.getByRole("status")).toHaveTextContent("2");

    scrollTo(3600);
    expect(frame).toBeUndefined();

    scrollTo(0);
    expect(frame).toBeDefined();
    paintFrame();
    expect(screen.getByRole("status")).toHaveTextContent("0");
    expect(container.querySelectorAll("[data-gallery-bay]")[1]).toHaveAttribute("data-current", "true");
    expect(container.querySelectorAll("[data-gallery-bay]")[3]).toHaveAttribute("data-current", "false");
    expect(beforeStopChange).toHaveBeenCalledTimes(3);
});

it("switches the active artwork directly in reduced motion", () => {
    allowsMotion = false;
    const { container } = render(<Gallery />);
    const bays = container.querySelectorAll("[data-gallery-bay]");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByRole("status")).toHaveTextContent("1");
    expect(bays[1]).toHaveAttribute("data-current", "false");
    expect(bays[2]).toHaveAttribute("data-current", "true");
    expect(frame).toBeUndefined();
});
