"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import SmallWorksHall from "./SmallWorksHall";
import useSmallWorksWalk from "./useSmallWorksWalk";
import styles from "./SmallWorksGallery.module.css";

interface Project {
    id: string;
    title: string;
    description: string;
    liveUrl?: string;
    githubUrl?: string;
}

const projects: readonly Project[] = [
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

const exhibits = projects.map(({ id }) => ({
    id,
    artwork: (
        <Image
            src={`/images/small-works/${id}.webp`}
            width={1200}
            height={720}
            alt=""
            sizes="(max-width: 700px) 80vw, 625px"
        />
    ),
}));

export default function ProjectsShowcase() {
    const [announcement, setAnnouncement] = useState("");
    const nextButton = useRef<HTMLButtonElement>(null);
    const moveFocusFromProjectLink = useCallback(() => {
        if (document.activeElement?.matches("#showcase [data-gallery-launch]")) {
            nextButton.current?.focus({ preventScroll: true });
        }
    }, []);
    const { trackRef, stickyRef, cameraRef, activeIndex, trackStops, step } = useSmallWorksWalk(projects.length, moveFocusFromProjectLink);
    const currentProject = projects[activeIndex];

    function stepToProject(direction: -1 | 1) {
        const index = step(direction);
        setAnnouncement(projects[index].title);
    }

    return (
        <section id="showcase" className={styles.section} aria-labelledby="small-works-title">
            <div
                ref={trackRef}
                className={styles.track}
                data-gallery-track
                style={{ "--gallery-stops": trackStops } as CSSProperties}
            >
                <div ref={stickyRef} className={styles.sticky} data-gallery-viewport>
                    <SmallWorksHall exhibits={exhibits} cameraRef={cameraRef} />
                    <div className={styles.heading}>
                        <h2 id="small-works-title" className="font-heading">Small Works</h2>
                        <p className={styles.instruction}>Scroll to walk</p>
                    </div>
                    <div className={styles.placard}>
                        <div className={styles.projectCopy} id="small-works-project">
                            <h3 id="small-works-project-name">{currentProject.title}</h3>
                            <p className="sr-only">{currentProject.description}</p>
                            {currentProject.liveUrl && (
                                <a
                                    className={styles.projectLink}
                                    href={currentProject.liveUrl}
                                    target={currentProject.liveUrl.startsWith("http") ? "_blank" : undefined}
                                    rel="noopener noreferrer"
                                    aria-label="Visit project"
                                    aria-describedby="small-works-project-name"
                                    title="Visit project"
                                    data-gallery-launch
                                >
                                    <ArrowUpRight size={17} aria-hidden="true" />
                                </a>
                            )}
                            {currentProject.githubUrl && (
                                <a
                                    className={styles.projectLink}
                                    href={currentProject.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Source code"
                                    aria-describedby="small-works-project-name"
                                    title="Source code"
                                    data-gallery-launch
                                >
                                    <Github size={16} aria-hidden="true" />
                                </a>
                            )}
                        </div>
                        <div className={styles.controls} role="group" aria-label="Gallery navigation">
                            <button
                                type="button"
                                aria-label="Previous project"
                                aria-controls="small-works-project"
                                aria-disabled={activeIndex === 0}
                                onClick={() => activeIndex > 0 && stepToProject(-1)}
                            >
                                <ArrowLeft size={19} aria-hidden="true" />
                            </button>
                            <button
                                ref={nextButton}
                                type="button"
                                aria-label="Next project"
                                aria-controls="small-works-project"
                                aria-disabled={activeIndex === projects.length - 1}
                                onClick={() => activeIndex < projects.length - 1 && stepToProject(1)}
                            >
                                <ArrowRight size={19} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    <span className="sr-only" role="status">{announcement}</span>
                </div>
                <noscript>
                    <ul className={styles.staticProjects}>
                        {projects.map((project) => (
                            <li key={project.id}>
                                {project.liveUrl ? <a href={project.liveUrl}>{project.title}</a> : project.title}
                            </li>
                        ))}
                    </ul>
                </noscript>
            </div>
        </section>
    );
}
