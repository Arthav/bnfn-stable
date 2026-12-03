"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import SkillsDiagramScene, { stackLayers, stackLayerOrder, type StackLayer } from "./SkillsDiagramScene";
import styles from "./SkillsDiagramControls.module.css";

const HOME_YAW = -27;
const PITCH = -25;
const DRAG_THRESHOLD = 9;
const DEGREES_PER_PIXEL = 0.44;
const TURN_STEP = 45;

type Gesture = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  startYaw: number;
  velocity: number;
  dragging: boolean;
};

function turnDelta(from: number, to: number) {
  return (((to - from) % 360 + 540) % 360) - 180;
}

function visibleYaw(camera: HTMLDivElement | null, target: number) {
  if (!camera) return target;
  const matrix = new DOMMatrixReadOnly(getComputedStyle(camera).transform);
  const degrees = Math.atan2(matrix.m31, matrix.m11) * 180 / Math.PI;
  return target + turnDelta(target, degrees);
}

function isLayer(value: string | undefined): value is StackLayer {
  return value !== undefined && Object.prototype.hasOwnProperty.call(stackLayers, value);
}

export default function SkillsDiagram() {
  const modelRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const yaw = useRef(HOME_YAW);
  const gesture = useRef<Gesture | null>(null);
  const paintFrame = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const [activeLayer, setActiveLayer] = useState<StackLayer | null>(null);
  const [rotated, setRotated] = useState(false);

  useEffect(() => {
    const model = modelRef.current;
    if (!model) return;
    if (typeof IntersectionObserver === "undefined") {
      model.setAttribute("data-stack-motion-visible", "");
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      model.toggleAttribute("data-stack-motion-visible", entry.isIntersecting);
    });
    observer.observe(model);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    if (paintFrame.current !== null) cancelAnimationFrame(paintFrame.current);
  }, []);

  function writeYaw(next: number) {
    yaw.current = next;
    const camera = cameraRef.current;
    if (!camera) return;

    const profile = Math.abs(Math.sin(next * Math.PI / 180));
    // A side-on rail comes closer to the camera and needs more clearance.
    const scale = 1 - 0.19 * Math.max(0, (profile - 0.46) / 0.54);
    camera.style.transform = `scale(${scale}) rotateX(${PITCH}deg) rotateY(${next}deg)`;
  }

  function settleYaw(next: number) {
    writeYaw(next);
    setRotated(Math.abs(turnDelta(next, HOME_YAW)) > 0.5);
  }

  function resetRotation() {
    settleYaw(yaw.current + turnDelta(yaw.current, HOME_YAW));
  }

  function selectLayer(layer: StackLayer) {
    setActiveLayer((current) => current === layer ? null : layer);
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;

    suppressClick.current = false;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      startYaw: yaw.current,
      velocity: 0,
      dragging: false,
    };
  }

  function moveGesture(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;

    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }

      current.startYaw = visibleYaw(cameraRef.current, yaw.current);
      current.dragging = true;
      suppressClick.current = true;
      event.currentTarget.setAttribute("data-stack-dragging", "");
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const elapsed = event.timeStamp - current.lastTime;
    if (elapsed > 0) {
      const velocity = (event.clientX - current.lastX) / elapsed;
      current.velocity = current.velocity * 0.5 + velocity * 0.5;
    }
    current.lastX = event.clientX;
    current.lastTime = event.timeStamp;
    if (paintFrame.current === null) {
      paintFrame.current = requestAnimationFrame(() => {
        paintFrame.current = null;
        writeYaw(current.startYaw + (current.lastX - current.startX) * DEGREES_PER_PIXEL);
      });
    }
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>, coast: boolean) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!current.dragging) return;

    if (paintFrame.current !== null) {
      cancelAnimationFrame(paintFrame.current);
      paintFrame.current = null;
    }
    event.currentTarget.removeAttribute("data-stack-dragging");
    const recent = event.timeStamp - current.lastTime < 90;
    const allowMomentum = coast && recent && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drift = allowMomentum ? Math.min(42, Math.max(-42, current.velocity * 52)) : 0;
    // Release can arrive before the queued frame has drawn the latest pointer position.
    settleYaw(current.startYaw + (current.lastX - current.startX) * DEGREES_PER_PIXEL + drift);
  }

  function routeSurfaceClick(event: MouseEvent<HTMLDivElement>) {
    if (suppressClick.current && event.detail > 0) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.detail === 0 || !(event.target instanceof Element)) return;
    const layer = event.target.closest<HTMLElement>("[data-stack-layer]")?.dataset.stackLayer;
    if (isLayer(layer)) selectLayer(layer);
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || gesture.current?.dragging) return;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        event.preventDefault();
        settleYaw(yaw.current + (event.key === "ArrowLeft" ? -TURN_STEP : TURN_STEP));
        break;
      case "Escape":
        if (!activeLayer && !rotated) return;
        event.preventDefault();
        event.stopPropagation();
        setActiveLayer(null);
        resetRotation();
        break;
    }
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- The group delegates gestures and shortcuts for its native controls.
    <div className={styles.stage} role="group" aria-labelledby="skills-title" aria-describedby="stack-gesture-help" data-skills-interactive onKeyDown={handleKeys}>
      <h2 id="skills-title" className={styles.title}>Tech Stack</h2>
      <div className={styles.figure}>
        <div
          ref={modelRef}
          className={styles.model}
          onPointerDown={startGesture}
          onPointerMove={moveGesture}
          onPointerUp={(event) => finishGesture(event, true)}
          onPointerCancel={(event) => finishGesture(event, false)}
          onLostPointerCapture={(event) => {
            if (event.target === event.currentTarget) finishGesture(event, false);
          }}
          onPointerLeave={(event) => {
            if (!gesture.current?.dragging) finishGesture(event, false);
          }}
          role="presentation"
          onClickCapture={routeSurfaceClick}
        >
          <SkillsDiagramScene cameraRef={cameraRef} activeLayer={activeLayer} />
        </div>
        <div className={styles.controls}>
          <p className={styles.cue} aria-hidden="true">
            <span className={styles.mouseCue}>Drag to spin</span>
            <span className={styles.touchCue}>Swipe to spin</span>
          </p>
          <span id="stack-gesture-help" className="sr-only">
            Select a layer to highlight it. Use the arrow keys to rotate the model.
            Press Escape to clear the selection and reset the view.
          </span>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Rotate model clockwise"
              title="Rotate clockwise"
              onClick={() => settleYaw(yaw.current + TURN_STEP)}
            >
              <RotateCw size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Reset model rotation"
              title="Reset view"
              aria-disabled={!rotated}
              onClick={() => { if (rotated) resetRotation(); }}
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <div className={styles.layerIndex}>
        {stackLayerOrder.map((layer) => {
          const { label, tools } = stackLayers[layer];
          return (
            <div className={styles.layerItem} key={layer} data-stack-layer={layer} data-selected={activeLayer === layer || undefined}>
              <h3 className={styles.layerTitle}>
                <button
                  type="button"
                  className={styles.layerButton}
                  aria-pressed={activeLayer === layer}
                  onClick={() => selectLayer(layer)}
                >
                  {label}
                </button>
              </h3>
              {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit drops list semantics with list-style: none. */}
              <ul className={styles.tools} role="list">
                {tools.map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
