"use client";

import Image from "next/image";
import { useCallback, useMemo, useRef, useState, type CSSProperties } from "react";
import SmallWorksHall from "./SmallWorksHall";
import SmallWorksNavigation, { type SmallWorksProject } from "./SmallWorksNavigation";
import useSmallWorksWalk from "./useSmallWorksWalk";
import styles from "./SmallWorksGallery.module.css";

export default function SmallWorksWalkthrough({ projects, lightweight, onStopChange }: {
    projects: readonly SmallWorksProject[];
    lightweight: boolean;
    onStopChange: (index: number) => void;
}) {
    const [announcement, setAnnouncement] = useState("");
    const nextButton = useRef<HTMLButtonElement>(null);
    const beforeStopChange = useCallback((index: number) => {
        onStopChange(index);
        if (document.activeElement?.matches("#showcase [data-gallery-launch]")) {
            nextButton.current?.focus({ preventScroll: true });
        }
    }, [onStopChange]);
    const { trackRef, stickyRef, cameraRef, activeIndex, trackStops, step } = useSmallWorksWalk(projects.length, beforeStopChange);
    const artworkIndex = lightweight ? activeIndex : 0;
    const exhibits = useMemo(() => projects.map(({ id }, index) => {
        if (lightweight) {
            // Perspective puts distant artwork in view, so native lazy loading would request it too.
            const isNearby = index >= artworkIndex - 1 && index <= artworkIndex + 2;
            return {
                id,
                artwork: isNearby ? (
                    <Image
                        src={`/images/small-works/compact/${id}.webp`}
                        width={480}
                        height={288}
                        alt=""
                        loading="eager"
                        unoptimized
                    />
                ) : null,
            };
        }

        return {
            id,
            artwork: (
                <Image
                    src={`/images/small-works/${id}.webp`}
                    width={1200}
                    height={720}
                    alt=""
                    sizes="625px"
                />
            ),
        };
    }), [artworkIndex, lightweight, projects]);

    function stepToProject(direction: -1 | 1) {
        const index = step(direction);
        setAnnouncement(projects[index].title);
    }

    return (
        <div
            ref={trackRef}
            className={styles.track}
            data-gallery-track
            style={{ "--gallery-stops": trackStops } as CSSProperties}
        >
            <div ref={stickyRef} className={styles.sticky} data-gallery-viewport>
                <SmallWorksHall
                    exhibits={exhibits}
                    cameraRef={cameraRef}
                    lightweight={lightweight}
                    activeIndex={artworkIndex}
                />
                <div className={styles.heading}>
                    <h2 id="small-works-title" className="font-heading">Small Works</h2>
                    <p className={styles.instruction}>Scroll to walk</p>
                </div>
                <SmallWorksNavigation
                    projects={projects}
                    activeIndex={activeIndex}
                    onStep={stepToProject}
                    announcement={announcement}
                    nextButton={nextButton}
                />
            </div>
        </div>
    );
}
