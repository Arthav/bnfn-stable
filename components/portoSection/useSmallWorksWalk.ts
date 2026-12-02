import { useCallback, useEffect, useRef, useState } from "react";
import { positionHall } from "./SmallWorksHall";

const WALK_MOTION = "(prefers-reduced-motion: no-preference)";
const END_HOLD = 0.52;
const STOP_TRANSITION_MS = 420;
const WHEEL_PAUSE_MS = 180;
const WHEEL_INTENT_PX = 26;
const SWIPE_INTENT_PX = 24;
const CONTROLS = "a, button, input, select, textarea, summary, [contenteditable], [role='button'], [role='link'], [role='slider']";

type Direction = -1 | 1;

type WheelBurst = {
    lastEventAt: number;
    direction: Direction;
    pixels: number;
    used: boolean;
    native: boolean;
};

type TouchGesture = {
    id: number;
    x: number;
    y: number;
    captured: boolean;
    used: boolean;
};

type Transition = {
    stop: number;
    startedAt: number;
    startY: number;
    lastY: number;
};

export default function useSmallWorksWalk(projectCount: number, beforeStopChange: () => void) {
    const trackRef = useRef<HTMLDivElement>(null);
    const stickyRef = useRef<HTMLDivElement>(null);
    const cameraRef = useRef<HTMLDivElement>(null);
    const currentStop = useRef(0);
    const lastPosition = useRef(-1);
    const requestedStop = useRef<number | null>(null);
    const navigate = useRef<((stop: number, behavior: ScrollBehavior) => void) | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const finalStop = projectCount - 1;
    const trackStops = finalStop + END_HOLD;

    const updateStop = useCallback((position: number) => {
        if (cameraRef.current && position !== lastPosition.current) {
            positionHall(cameraRef.current, position);
            lastPosition.current = position;
        }

        const index = Math.round(position);
        if (index !== currentStop.current) {
            beforeStopChange();
            currentStop.current = index;
            setActiveIndex(index);
        }
    }, [beforeStopChange]);

    useEffect(() => {
        if (!trackRef.current || !stickyRef.current) return;
        const track = trackRef.current;
        const sticky = stickyRef.current;

        const motion = window.matchMedia(WALK_MOTION);
        let frame = 0;
        let top = 0;
        let distance = 0;
        let transition: Transition | null = null;
        let wheel: WheelBurst | null = null;
        let touch: TouchGesture | null = null;

        function syncScroll() {
            const progress = (top - track.getBoundingClientRect().top) / distance;
            const position = Math.max(0, Math.min(finalStop, progress * trackStops));
            const nearestStop = Math.round(position);
            const errorInPixels = Math.abs(position - nearestStop) * distance / trackStops;
            updateStop(errorInPixels <= 0.75 ? nearestStop : position);
        }

        function queueScroll() {
            if (motion.matches && !frame) frame = window.requestAnimationFrame(paint);
        }

        function measure() {
            top = Number.parseFloat(getComputedStyle(sticky).top) || 0;
            distance = track.offsetHeight - sticky.offsetHeight;
            queueScroll();
        }

        function cancelTransition() {
            transition = null;
            requestedStop.current = null;
        }

        function stopScrollY(stop: number) {
            return window.scrollY + track.getBoundingClientRect().top - top + distance * stop / trackStops;
        }

        function paint(now: number) {
            frame = 0;
            if (!motion.matches || distance <= 0) return;

            if (transition && Math.abs(window.scrollY - transition.lastY) > 1) cancelTransition();
            if (transition) {
                const elapsed = Math.max(0, Math.min(1, (now - transition.startedAt) / STOP_TRANSITION_MS));
                const eased = 1 - Math.pow(1 - elapsed, 3);
                const targetY = stopScrollY(transition.stop);
                const nextY = transition.startY + (targetY - transition.startY) * eased;

                window.scrollTo({ top: nextY, behavior: "instant" });
                transition.lastY = window.scrollY;
                if (elapsed === 1) cancelTransition();
            }

            syncScroll();
            if (transition) queueScroll();
        }

        function navigateToStop(stop: number, behavior: ScrollBehavior) {
            cancelTransition();
            if (!motion.matches || distance <= 0 || finalStop === 0) {
                updateStop(stop);
                return;
            }

            const startY = window.scrollY;
            const targetY = stopScrollY(stop);
            if (behavior !== "smooth" || Math.abs(targetY - startY) <= 1) {
                window.scrollTo({ top: targetY, behavior: "instant" });
                syncScroll();
                return;
            }

            requestedStop.current = stop;
            transition = { stop, startedAt: performance.now(), startY, lastY: startY };
            queueScroll();
        }

        function isFullViewport() {
            if (!motion.matches || distance <= 0 || finalStop === 0) return false;

            const trackTop = track.getBoundingClientRect().top;
            if (trackTop > top + 2 || trackTop < top - distance - 2) return false;

            const box = sticky.getBoundingClientRect();
            const viewportTop = window.visualViewport?.offsetTop ?? 0;
            const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
            return box.top <= viewportTop + 2 && box.bottom >= viewportTop + viewportHeight - 2;
        }

        function allowsNativeTouch(target: EventTarget | null) {
            return Boolean(
                sticky.querySelector("details[open]") ||
                (target instanceof Element && target.closest(CONTROLS)),
            );
        }

        function allowsNativeWheel(target: EventTarget | null) {
            if (sticky.querySelector("details[open]")) return true;
            if (!(target instanceof Element)) return false;
            if (target.closest("input, select, textarea, [contenteditable], [role='slider']")) return true;

            for (let element: Element | null = target; element && element !== sticky; element = element.parentElement) {
                if (element.scrollHeight <= element.clientHeight) continue;

                const overflow = getComputedStyle(element).overflowY;
                if (overflow === "auto" || overflow === "scroll") return true;
            }

            return false;
        }

        function canStep(direction: Direction) {
            return direction < 0 ? currentStop.current > 0 : currentStop.current < finalStop;
        }

        function onWheel(event: WheelEvent) {
            if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

            const direction = event.deltaY < 0 ? -1 : 1;
            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
            const pixels = Math.abs(event.deltaY) * unit;
            const lastEventAt = event.timeStamp;
            const nativeInput = !isFullViewport() || allowsNativeWheel(event.target) || event.defaultPrevented;
            if (nativeInput) {
                wheel = { lastEventAt, direction, pixels: 0, used: false, native: true };
                return;
            }

            const idle = !wheel || lastEventAt - wheel.lastEventAt >= WHEEL_PAUSE_MS;
            const deliberateReverse = wheel?.used && !transition && !wheel.native &&
                direction !== wheel.direction && pixels >= WHEEL_INTENT_PX * 2;

            if (!wheel || idle || deliberateReverse) {
                wheel = {
                    lastEventAt,
                    direction,
                    pixels: 0,
                    used: transition !== null,
                    native: !transition && !canStep(direction),
                };
            }

            wheel.lastEventAt = lastEventAt;
            if (wheel.native || !event.cancelable) return;
            if (!wheel.used && direction !== wheel.direction) {
                wheel.direction = direction;
                wheel.pixels = 0;
                if (!canStep(direction)) {
                    wheel.native = true;
                    return;
                }
            }

            event.preventDefault();
            if (wheel.used) return;
            wheel.pixels += pixels;

            if (wheel.pixels >= WHEEL_INTENT_PX) {
                wheel.used = true;
                navigateToStop(currentStop.current + direction, "smooth");
            }
        }

        function onTouchStart(event: TouchEvent) {
            touch = null;
            if (event.touches.length !== 1 || !isFullViewport() || allowsNativeTouch(event.target)) return;

            const point = event.touches[0];
            touch = { id: point.identifier, x: point.clientX, y: point.clientY, captured: false, used: transition !== null };
        }

        function onTouchMove(event: TouchEvent) {
            if (!touch) return;
            if (event.touches.length !== 1 || !event.cancelable || event.defaultPrevented || !isFullViewport()) {
                touch = null;
                return;
            }

            const point = event.touches[0];
            if (point.identifier !== touch.id) return;
            const vertical = touch.y - point.clientY;
            const horizontal = Math.abs(touch.x - point.clientX);
            const direction = vertical < 0 ? -1 : 1;

            if (!touch.captured) {
                if (horizontal > Math.abs(vertical) && horizontal >= 6) {
                    touch = null;
                    return;
                }

                if (Math.abs(vertical) <= Math.max(2, horizontal)) return;
                if (!transition && !canStep(direction)) {
                    touch = null;
                    return;
                }

                touch.captured = true;
            }

            event.preventDefault();
            if (touch.used || Math.abs(vertical) < SWIPE_INTENT_PX) return;

            touch.used = true;
            if (!transition && canStep(direction)) navigateToStop(currentStop.current + direction, "smooth");
        }

        function clearTouch() {
            touch = null;
        }

        const syncMode = () => {
            const trackTop = track.getBoundingClientRect().top;
            const wasPinned = track.dataset.walk === "true" && trackTop <= top && trackTop >= top - distance;
            track.dataset.walk = String(motion.matches);
            cancelTransition();
            wheel = null;
            clearTouch();

            if (motion.matches) {
                measure();
                return;
            }

            updateStop(currentStop.current);
            if (wasPinned) {
                window.scrollTo({
                    top: window.scrollY + track.getBoundingClientRect().top - top,
                    behavior: "instant",
                });
            }
        };

        navigate.current = navigateToStop;
        syncMode();
        const observer = new ResizeObserver(measure);
        observer.observe(track);
        observer.observe(sticky);
        motion.addEventListener("change", syncMode);
        window.addEventListener("scroll", queueScroll, { passive: true });
        window.addEventListener("popstate", cancelTransition);
        window.addEventListener("hashchange", cancelTransition);
        sticky.addEventListener("wheel", onWheel, { passive: false });
        sticky.addEventListener("touchstart", onTouchStart, { passive: true });
        sticky.addEventListener("touchmove", onTouchMove, { passive: false });
        sticky.addEventListener("touchend", clearTouch);
        sticky.addEventListener("touchcancel", clearTouch);

        return () => {
            navigate.current = null;
            cancelTransition();
            observer.disconnect();
            if (frame) window.cancelAnimationFrame(frame);
            motion.removeEventListener("change", syncMode);
            window.removeEventListener("scroll", queueScroll);
            window.removeEventListener("popstate", cancelTransition);
            window.removeEventListener("hashchange", cancelTransition);
            sticky.removeEventListener("wheel", onWheel);
            sticky.removeEventListener("touchstart", onTouchStart);
            sticky.removeEventListener("touchmove", onTouchMove);
            sticky.removeEventListener("touchend", clearTouch);
            sticky.removeEventListener("touchcancel", clearTouch);
        };
    }, [finalStop, trackStops, updateStop]);

    function selectStop(index: number, behavior: ScrollBehavior = "instant") {
        const stop = Math.max(0, Math.min(finalStop, index));
        if (navigate.current) navigate.current(stop, behavior);
        else updateStop(stop);

        return stop;
    }

    function step(direction: Direction) {
        return selectStop((requestedStop.current ?? currentStop.current) + direction, "smooth");
    }

    return { trackRef, stickyRef, cameraRef, activeIndex, trackStops, selectStop, step };
}
