import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ProjectsShowcase from "./ProjectsShowcase";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

it("renders a single static preview and uses buttons to browse on a phone", () => {
    vi.stubGlobal("matchMedia", (query: string) => Object.assign(new EventTarget(), {
        matches: !query.includes("min-width"),
    }));
    vi.stubGlobal("ResizeObserver", class {
        observe() {}
        disconnect() {}
    });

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
