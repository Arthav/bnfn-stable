import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import type { RefObject } from "react";
import styles from "./SmallWorksGallery.module.css";

export interface SmallWorksProject {
    id: string;
    title: string;
    description: string;
    liveUrl?: string;
    githubUrl?: string;
}

export default function SmallWorksNavigation({
    projects,
    activeIndex,
    onStep,
    announcement,
    nextButton,
}: {
    projects: readonly SmallWorksProject[];
    activeIndex: number;
    onStep: (direction: -1 | 1) => void;
    announcement: string;
    nextButton?: RefObject<HTMLButtonElement>;
}) {
    const currentProject = projects[activeIndex];

    return (
        <>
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
                        onClick={() => activeIndex > 0 && onStep(-1)}
                    >
                        <ArrowLeft size={19} aria-hidden="true" />
                    </button>
                    <button
                        ref={nextButton}
                        type="button"
                        aria-label="Next project"
                        aria-controls="small-works-project"
                        aria-disabled={activeIndex === projects.length - 1}
                        onClick={() => activeIndex < projects.length - 1 && onStep(1)}
                    >
                        <ArrowRight size={19} aria-hidden="true" />
                    </button>
                </div>
            </div>
            <span className="sr-only" role="status">{announcement}</span>
        </>
    );
}
