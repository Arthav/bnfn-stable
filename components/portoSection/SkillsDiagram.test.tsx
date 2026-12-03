import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import SkillsDiagram from "./SkillsDiagram";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("paints only the latest drag position in a frame and keeps the last movement on release", () => {
  const frames = new Map<number, FrameRequestCallback>();
  let nextFrame = 0;
  const requestFrame = vi.fn((callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal("requestAnimationFrame", requestFrame);
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  vi.stubGlobal("DOMMatrixReadOnly", class {
    m11 = Math.cos(-27 * Math.PI / 180);
    m31 = Math.sin(-27 * Math.PI / 180);
  });

  const { container } = render(<SkillsDiagram />);
  const scene = container.querySelector<HTMLElement>("[data-skills-diagram]")!;
  const model = scene.parentElement!;
  const camera = scene.querySelector<HTMLElement>(":scope > div > div")!;
  model.setPointerCapture = vi.fn();
  const pointer = { pointerId: 1, pointerType: "touch", isPrimary: true, button: 0 };

  fireEvent.pointerDown(model, { ...pointer, clientX: 60, clientY: 70 });
  fireEvent.pointerMove(model, { ...pointer, clientX: 80, clientY: 70 });
  fireEvent.pointerMove(model, { ...pointer, clientX: 85, clientY: 70 });
  expect(requestFrame).toHaveBeenCalledTimes(1);
  expect(camera.style.transform).toBe("");

  act(() => {
    const paint = frames.get(1)!;
    frames.delete(1);
    paint(0);
  });
  expect(camera.style.transform).toContain("rotateY(-16deg)");

  fireEvent.pointerMove(model, { ...pointer, clientX: 110, clientY: 70 });
  fireEvent.pointerUp(model, { ...pointer, clientX: 110, clientY: 70 });
  expect(frames.size).toBe(0);
  expect(camera.style.transform).toContain("rotateY(-5deg)");
  expect(screen.getByRole("button", { name: "Reset model rotation" })).toHaveAttribute("aria-disabled", "false");
});
