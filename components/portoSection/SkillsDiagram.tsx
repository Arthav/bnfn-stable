"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import SkillsDiagramScene, { stackLayers, type StackLayer } from "./SkillsDiagramScene";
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
  const stageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const rotateButtonRef = useRef<HTMLButtonElement>(null);
  const yaw = useRef(HOME_YAW);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const [activeLayer, setActiveLayer] = useState<StackLayer | null>(null);
  const [rotated, setRotated] = useState(false);
  const [motionVisible, setMotionVisible] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      setMotionVisible(entry.isIntersecting);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  function writeYaw(next: number) {
    yaw.current = next;
    const camera = cameraRef.current;
    if (!camera) return;

    const profile = Math.abs(Math.sin(next * Math.PI / 180));
    // A side-on rail comes closer to the camera and needs more clearance.
    const scale = 1 - 0.19 * Math.max(0, (profile - 0.46) / 0.54);
    camera.style.transform = `rotateX(${PITCH}deg) rotateY(${next}deg)`;
    camera.style.scale = String(scale);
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
    if (event.target instanceof Element && event.target.closest("[data-stack-ui]")) return;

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
    writeYaw(current.startYaw + dx * DEGREES_PER_PIXEL);
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>, coast: boolean) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!current.dragging) return;

    event.currentTarget.removeAttribute("data-stack-dragging");
    const recent = event.timeStamp - current.lastTime < 90;
    const allowMomentum = coast && recent && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drift = allowMomentum ? Math.min(42, Math.max(-42, current.velocity * 52)) : 0;
    settleYaw(yaw.current + drift);
  }

  function routeSurfaceClick(event: MouseEvent<HTMLDivElement>) {
    if (suppressClick.current && event.detail > 0) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.detail === 0 || !(event.target instanceof Element) || event.target.closest("button")) return;
    const layer = event.target.closest<HTMLElement>("[data-stack-layer]")?.dataset.stackLayer;
    if (isLayer(layer)) selectLayer(layer);
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || gesture.current?.dragging) return;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        event.preventDefault();
        if (event.target instanceof Element && event.target.closest("[data-stack-layer]")) {
          rotateButtonRef.current?.focus({ preventScroll: true });
        }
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
    <div
      ref={stageRef}
      className={styles.stage}
      role="group"
      aria-label="Interactive technology stack"
      aria-describedby="stack-gesture-help"
      data-skills-interactive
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
      onClickCapture={routeSurfaceClick}
      onKeyDown={handleKeys}
    >
      <SkillsDiagramScene
        cameraRef={cameraRef}
        activeLayer={activeLayer}
        onSelectLayer={selectLayer}
        onFocusLayer={() => { if (rotated) resetRotation(); }}
        motionVisible={motionVisible}
      />
      <div className={styles.controls} data-stack-ui>
        <p className={styles.cue} aria-hidden="true">
          <span className={styles.mouseCue}>Select a layer · Drag to spin</span>
          <span className={styles.touchCue}>Tap a layer · Swipe to spin</span>
        </p>
        <span id="stack-gesture-help" className="sr-only">
          Select a layer to expand it. Drag or swipe sideways to spin, or use the arrow keys.
          Press Escape to close the layer and reset the view.
        </span>
        <div className={styles.actions}>
          <button
            ref={rotateButtonRef}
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
  );
}
