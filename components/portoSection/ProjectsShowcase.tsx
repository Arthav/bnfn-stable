"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import SmallWorksNavigation, { type SmallWorksProject } from "./SmallWorksNavigation";
import { FULL_DETAIL_MEDIA, WALK_END_HOLD, WALKTHROUGH_MEDIA } from "./smallWorksLayout";
import styles from "./SmallWorksGallery.module.css";

type WalkthroughComponent = typeof import("./SmallWorksWalkthrough").default;
type GalleryPreference = "compact" | "lightweight" | "full";
type DataSavingConnection = EventTarget & { saveData?: boolean };

const projects: readonly SmallWorksProject[] = [
    {
        id: "rezor",
        title: "Rezor",
        description: "A 16-bit online RPG for mobile, built with Godot.",
        liveUrl: "https://rezor.bnfn.my.id/",
    },
    {
        id: "keep-the-horde-out",
        title: "Keep the Horde Out",
        description: "A co-op Roblox survival game where players barricade a manor by day and fight off zombies at night.",
        liveUrl: "https://www.roblox.com/games/76156973927452/Keep-the-Horde-Out",
    },
    {
        id: "gress-event",
        title: "Gress Event",
        description: "An event platform for guest lists, WhatsApp RSVPs, QR check-in, and attendance reports.",
        liveUrl: "https://gressevent.id/",
    },
    {
        id: "merge-slime",
        title: "Merge Slime",
        description: "A Roblox island tycoon where players merge slimes, upgrade their island, and raid rival vaults.",
        liveUrl: "https://www.roblox.com/games/124817110441445/Merge-Slime",
    },
    {
        id: "vifive",
        title: "ViFive",
        description:
            "A cinematic landing page built to introduce and frame a novel story.",
        liveUrl: "https://vifive.vercel.app/",
    },
    {
        id: "maxima",
        title: "Maxima Property",
        description: "Modern real estate listing and property management interface.",
        liveUrl: "https://maxima-property.vercel.app/",
    },
    {
        id: "cbcal",
        title: "CB Cal",
        description: "A sleek and functional utility application.",
        liveUrl: "https://cb-cal.vercel.app/",
    },
    {
        id: "autofood",
        title: "Auto Food Polling Bot",
        description: "Telegram bot to automate daily food ordering polls for office.",
    },
    {
        id: "dracin",
        title: "Dracin",
        description:
            "A multi-platform streaming aggregator with cinematic dark UI and platform filtering.",
        liveUrl: "https://dracin.indevs.in/",
    },
    {
        id: "qanari",
        title: "Qanari",
        description: "Track Every Bug. Ship With Confidence.",
        liveUrl: "https://qanari.vercel.app/",
    },
];

const trackStyle = { "--gallery-stops": projects.length - 1 + WALK_END_HOLD } as CSSProperties;

export default function ProjectsShowcase() {
    const sectionRef = useRef<HTMLElement>(null);
    const walkthroughStop = useRef(0);
    const restoreCompactScroll = useRef(false);
    const [preference, setPreference] = useState<GalleryPreference>();
    const [walkthroughFailed, setWalkthroughFailed] = useState(false);
    const [Walkthrough, setWalkthrough] = useState<WalkthroughComponent>();
    const [activeIndex, setActiveIndex] = useState(0);
    const [hasBrowsed, setHasBrowsed] = useState(false);
    const rememberWalkthroughStop = useCallback((index: number) => {
        walkthroughStop.current = index;
    }, []);
    const prepareCompactFallback = useCallback(() => {
        const section = sectionRef.current;
        if (!section || section.dataset.galleryMode === "compact") return;

        const { top, bottom } = section.getBoundingClientRect();
        restoreCompactScroll.current = top < 0 && bottom >= window.innerHeight;
        if (section.dataset.galleryMode === "walkthrough") setActiveIndex(walkthroughStop.current);
    }, []);

    useEffect(() => {
        const motion = window.matchMedia(WALKTHROUGH_MEDIA);
        const fullDetail = window.matchMedia(FULL_DETAIL_MEDIA);
        const connection = (navigator as Navigator & { connection?: DataSavingConnection }).connection;
        const updatePreference = () => {
            if (!motion.matches) {
                prepareCompactFallback();
                setPreference("compact");
                return;
            }

            setPreference(fullDetail.matches && !connection?.saveData ? "full" : "lightweight");
        };

        updatePreference();
        motion.addEventListener("change", updatePreference);
        fullDetail.addEventListener("change", updatePreference);
        connection?.addEventListener("change", updatePreference);

        return () => {
            motion.removeEventListener("change", updatePreference);
            fullDetail.removeEventListener("change", updatePreference);
            connection?.removeEventListener("change", updatePreference);
        };
    }, [prepareCompactFallback]);

    const useCompact = preference === "compact" || walkthroughFailed;
    const detail = useCompact ? undefined : preference;
    const canWalk = detail === "lightweight" || detail === "full";

    useLayoutEffect(() => {
        if (!useCompact || !restoreCompactScroll.current) return;
        restoreCompactScroll.current = false;
        sectionRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
    }, [useCompact]);

    useEffect(() => {
        const section = sectionRef.current;
        if (!canWalk || Walkthrough || !section) return;

        let cancelled = false;
        const load = () => {
            if (cancelled) return;
            void import("./SmallWorksWalkthrough").then(
                ({ default: View }) => {
                    if (!cancelled) setWalkthrough(() => View);
                },
                () => {
                    if (cancelled) return;
                    prepareCompactFallback();
                    setWalkthroughFailed(true);
                },
            );
        };

        const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer?.disconnect();
            load();
        }, { rootMargin: "700px 0px" });

        if (observer) observer.observe(section);
        else load();

        return () => {
            cancelled = true;
            observer?.disconnect();
        };
    }, [canWalk, Walkthrough, prepareCompactFallback]);

    function stepToProject(direction: -1 | 1) {
        setActiveIndex((index) => Math.max(0, Math.min(projects.length - 1, index + direction)));
        setHasBrowsed(true);
    }

    const WalkthroughView = useCompact ? undefined : Walkthrough;
    const mode = useCompact ? "compact" : WalkthroughView ? "walkthrough" : "pending";
    const currentProject = projects[activeIndex];

    return (
        <section
            ref={sectionRef}
            id="showcase"
            className={styles.section}
            aria-labelledby="small-works-title"
            data-gallery-mode={mode}
            data-gallery-detail={detail}
        >
            {WalkthroughView ? (
                <WalkthroughView
                    projects={projects}
                    onStopChange={rememberWalkthroughStop}
                    lightweight={detail === "lightweight"}
                />
            ) : (
                <div className={styles.track} data-walk="false" style={trackStyle}>
                    <div className={styles.compact}>
                        <div className={styles.compactContent}>
                            <h2 id="small-works-title" className="font-heading">Small Works</h2>
                            {/* The preview is already sized and compressed for the compact gallery. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                key={currentProject.id}
                                className={styles.compactPreview}
                                src={`/images/small-works/compact/${currentProject.id}.webp`}
                                width={480}
                                height={288}
                                alt=""
                                decoding="async"
                                loading={hasBrowsed ? "eager" : "lazy"}
                            />
                            {useCompact && (
                                <SmallWorksNavigation
                                    projects={projects}
                                    activeIndex={activeIndex}
                                    onStep={stepToProject}
                                    announcement={hasBrowsed ? currentProject.title : ""}
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
            <noscript>
                <ul className={styles.staticProjects}>
                    {projects.map((project) => (
                        <li key={project.id}>
                            {project.liveUrl ? <a href={project.liveUrl}>{project.title}</a> : project.title}
                        </li>
                    ))}
                </ul>
            </noscript>
        </section>
    );
}
