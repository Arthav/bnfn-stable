import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ProjectsShowcase from "./ProjectsShowcase";
import { WALKTHROUGH_MEDIA } from "./smallWorksLayout";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

it("renders a single preview with navigation when reduced motion is enabled", () => {
    vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: false }));

    const { container } = render(<ProjectsShowcase />);

    expect(container.querySelector("#showcase")).toHaveAttribute("data-gallery-mode", "compact");
    expect(container.querySelector("[data-gallery-bay]")).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")).toHaveAttribute("src", "/images/small-works/compact/rezor.webp");
    expect(container.querySelector("img")).toHaveAttribute("loading", "lazy");

    const previous = screen.getByRole("button", { name: "Previous project" });
    const next = screen.getByRole("button", { name: "Next project" });
    expect(previous).toHaveAttribute("aria-disabled", "true");

    fireEvent.click(next);

    expect(screen.getByRole("heading", { name: "Keep the Horde Out" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Keep the Horde Out");
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")).toHaveAttribute("src", "/images/small-works/compact/keep-the-horde-out.webp");
    expect(container.querySelector("img")).toHaveAttribute("loading", "eager");

    fireEvent.click(previous);

    expect(screen.getByRole("heading", { name: "Rezor" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Visit project" })).toHaveAttribute("href", "https://rezor.bnfn.my.id/");
});

it("loads the lightweight scrolling hall near a phone viewport when motion is allowed", async () => {
    vi.stubGlobal("matchMedia", (query: string) => Object.assign(new EventTarget(), {
        matches: query === WALKTHROUGH_MEDIA,
    }));
    vi.stubGlobal("ResizeObserver", class {
        observe() {}
        disconnect() {}
    });
    let intersect: (() => void) | undefined;
    vi.stubGlobal("IntersectionObserver", class {
        constructor(onIntersection: (entries: { isIntersecting: boolean }[]) => void) {
            intersect = () => onIntersection([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
    });

    const { container } = render(<ProjectsShowcase />);
    const section = container.querySelector("#showcase");
    expect(section).toHaveAttribute("data-gallery-mode", "pending");
    expect(section).toHaveAttribute("data-gallery-detail", "lightweight");
    expect(container.querySelector("[data-gallery-bay]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Next project" })).toBeNull();
    expect(intersect).toBeDefined();

    await act(async () => {
        intersect?.();
        await import("./SmallWorksWalkthrough");
    });

    expect(section).toHaveAttribute("data-gallery-mode", "walkthrough");
    expect(container.querySelector("[data-gallery-track]")).toHaveAttribute("data-walk", "true");
    expect(container.querySelector("[data-gallery-bay]")).toBeInTheDocument();
    expect(container.querySelector("[data-outside-view]")).toBeInTheDocument();
    const artwork = Array.from(container.querySelectorAll("[data-gallery-panel] img"));
    expect(artwork.map((image) => image.getAttribute("src"))).toEqual([
        "/images/small-works/compact/rezor.webp",
        "/images/small-works/compact/keep-the-horde-out.webp",
        "/images/small-works/compact/gress-event.webp",
    ]);
    artwork.forEach((image) => expect(image).toHaveAttribute("loading", "eager"));
});
