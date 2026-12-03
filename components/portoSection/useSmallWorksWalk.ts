import { useEffect, useRef, useState } from "react";
import { positionHall } from "./SmallWorksHall";
import { WALK_END_HOLD } from "./smallWorksLayout";

const WALK_MOTION = "(prefers-reduced-motion: no-preference)";
const STOP_ALIGNMENT_PX = 0.75;
const NAVIGATION_TIMEOUT_MS = 800;

type Direction = -1 | 1;

export default function useSmallWorksWalk(projectCount: number, beforeStopChange: (index: number) => void) {
    const trackRef = useRef<HTMLDivElement>(null);
    const stickyRef = useRef<HTMLDivElement>(null);
    const cameraRef = useRef<HTMLDivElement>(null);
    const currentStop = useRef(0);
    const navigate = useRef<((direction: Direction) => number) | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const finalStop = projectCount - 1;
    const trackStops = finalStop + WALK_END_HOLD;

    useEffect(() => {
        const track = trackRef.current;
        const sticky = stickyRef.current;
        const camera = cameraRef.current;
        if (!track || !sticky || !camera) return;

        const motion = window.matchMedia(WALK_MOTION);
        const bays = Array.from(camera.querySelectorAll<HTMLElement>("[data-gallery-bay]"));
        const panels = Array.from(camera.querySelectorAll<HTMLElement>("[data-gallery-panel]"));
        let frame = 0;
        let trackStart = 0;
        let pixelsPerStop = 0;
        let lastPosition = -1;
        let requestedStop: number | null = null;
        let navigationTimer = 0;

        const updatePosition = (position: number) => {
            if (position !== lastPosition) {
                positionHall(camera, bays, panels, position, lastPosition);
                lastPosition = position;
            }

            const index = Math.round(position);
            if (index !== currentStop.current) {
                beforeStopChange(index);
                // The entry bay is first. Keep the reduced-motion artwork in sync
                // without reconciling the 3D architecture on every stop change.
                bays[currentStop.current + 1].dataset.current = "false";
                bays[index + 1].dataset.current = "true";
                currentStop.current = index;
                setActiveIndex(index);
            }
        };

        function paint() {
            frame = 0;
            if (!motion.matches || pixelsPerStop <= 0) return;

            const position = Math.max(0, Math.min(finalStop, (window.scrollY - trackStart) / pixelsPerStop));
            const nearestStop = Math.round(position);
            const aligned = Math.abs(position - nearestStop) * pixelsPerStop <= STOP_ALIGNMENT_PX;
            updatePosition(aligned ? nearestStop : position);
        }

        function queueScroll() {
            if (!motion.matches || frame || pixelsPerStop <= 0) return;

            const offset = window.scrollY - trackStart;
            const atStart = offset <= 0 && lastPosition === 0;
            const atEnd = offset >= finalStop * pixelsPerStop && lastPosition === finalStop;
            if (!atStart && !atEnd) frame = window.requestAnimationFrame(paint);
        }

        const measure = () => {
            if (!motion.matches) return;

            const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
            trackStart = window.scrollY + track.getBoundingClientRect().top - stickyTop;
            pixelsPerStop = (track.offsetHeight - sticky.offsetHeight) / trackStops;
            queueScroll();
        };

        function clearNavigation() {
            requestedStop = null;
            window.clearTimeout(navigationTimer);
        }

        function navigateBy(direction: Direction) {
            const stop = Math.max(0, Math.min(finalStop, (requestedStop ?? currentStop.current) + direction));
            clearNavigation();

            if (!motion.matches || pixelsPerStop <= 0 || finalStop === 0) {
                updatePosition(stop);
                return stop;
            }

            const top = Math.round(trackStart + stop * pixelsPerStop);
            if (Math.abs(window.scrollY - top) <= 1) {
                window.scrollTo({ top, behavior: "instant" });
                queueScroll();
                return stop;
            }

            requestedStop = stop;
            // Older browsers may finish a smooth scroll without firing scrollend.
            navigationTimer = window.setTimeout(clearNavigation, NAVIGATION_TIMEOUT_MS);
            window.scrollTo({ top, behavior: "smooth" });
            return stop;
        }

        const syncMode = () => {
            const offset = window.scrollY - trackStart;
            const wasPinned = track.dataset.walk === "true" && offset >= 0 && offset <= pixelsPerStop * trackStops;
            track.dataset.walk = String(motion.matches);
            clearNavigation();

            if (motion.matches) {
                measure();
                return;
            }

            updatePosition(currentStop.current);
            if (wasPinned) window.scrollTo({ top: trackStart, behavior: "instant" });
        };

        navigate.current = navigateBy;
        syncMode();
        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(track);
        resizeObserver.observe(sticky);
        resizeObserver.observe(document.body);

        // CSS perspective makes distant exhibits overlap in the viewport, so
        // native lazy loading alone can request the whole hall on arrival.
        const nearbyObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            sticky.dataset.galleryReady = "";
            nearbyObserver?.disconnect();
        }, { rootMargin: "900px 0px" });

        if (nearbyObserver) nearbyObserver.observe(sticky);
        else sticky.dataset.galleryReady = "";

        motion.addEventListener("change", syncMode);
        window.addEventListener("scroll", queueScroll, { passive: true });
        window.addEventListener("scrollend", clearNavigation);
        window.addEventListener("popstate", clearNavigation);
        window.addEventListener("hashchange", clearNavigation);

        return () => {
            navigate.current = null;
            clearNavigation();
            resizeObserver.disconnect();
            nearbyObserver?.disconnect();
            if (frame) window.cancelAnimationFrame(frame);
            motion.removeEventListener("change", syncMode);
            window.removeEventListener("scroll", queueScroll);
            window.removeEventListener("scrollend", clearNavigation);
            window.removeEventListener("popstate", clearNavigation);
            window.removeEventListener("hashchange", clearNavigation);
        };
    }, [beforeStopChange, finalStop, trackStops]);

    function step(direction: Direction) {
        return navigate.current?.(direction) ?? currentStop.current;
    }

    return { trackRef, stickyRef, cameraRef, activeIndex, trackStops, step };
}
