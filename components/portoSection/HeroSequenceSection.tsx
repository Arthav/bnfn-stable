"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import styles from "./OpeningHero.module.css";

const portrait = "/images/opening/portrait.webp";
const film = "/images/opening/portrait-turn.mp4";

export default function OpeningHero() {
  const stageRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pausedByUser, setPausedByUser] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video || typeof IntersectionObserver === "undefined") return;

    const motion = window.matchMedia("(min-width: 701px) and (prefers-reduced-motion: no-preference)");
    let visible = false;

    const showFilm = () => {
      if (motion.matches) video.dataset.visible = "true";
    };
    const showStill = () => {
      delete video.dataset.visible;
    };
    const syncPlayback = () => {
      if (!motion.matches) {
        video.pause();
        showStill();
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        return;
      }

      if (pausedByUser || !visible || document.hidden) {
        video.pause();
        return;
      }

      if (!video.hasAttribute("src")) video.src = film;
      if (video.paused) {
        void video.play().catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          showStill();
        });
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.22;
      syncPlayback();
    }, { threshold: 0.22 });

    video.addEventListener("playing", showFilm);
    video.addEventListener("error", showStill);
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    observer.observe(stage);

    return () => {
      observer.disconnect();
      video.pause();
      video.removeEventListener("playing", showFilm);
      video.removeEventListener("error", showStill);
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [pausedByUser]);

  return (
    <section ref={stageRef} id="hero-sequence" className={styles.hero} aria-labelledby="opening-title">
      <div className={styles.portrait} aria-hidden="true">
        <Image src={portrait} width={1120} height={630} priority unoptimized alt="" />
        <video
          ref={videoRef}
          className={styles.film}
          data-opening-film
          poster={portrait}
          preload="none"
          loop
          muted
          playsInline
        />
      </div>
      <div className={styles.contents}>
        <h1 className={styles.title} id="opening-title">
          <span>Christian</span>{" "}
          <span>Bonafena</span>
        </h1>
        <p className={styles.description}>
          Full-stack engineer building ERP systems, internal tools, and web apps.
        </p>
        <div className={styles.actions}>
          <a href="#showcase" className={styles.primary}>
            View Work <ArrowDownRight size={19} aria-hidden="true" />
          </a>
          <a href="#contact" className={styles.secondary}>Contact</a>
        </div>
      </div>
      <button
        type="button"
        className={styles.filmControl}
        aria-label={pausedByUser ? "Resume portrait motion" : "Pause portrait motion"}
        data-paused={pausedByUser}
        onClick={() => setPausedByUser((paused) => !paused)}
      >
        <svg aria-hidden="true" focusable="false" width="56" height="56" viewBox="0 0 56 56" fill="none">
          <circle cx="28" cy="28" r="26.25" stroke="currentColor" opacity="0.68" />
          <circle cx="28" cy="28" r="20.75" stroke="currentColor" opacity="0.28" />
          <path d="M28 4.5v4m0 39v4M4.5 28h4m39 0h4" stroke="currentColor" opacity="0.65" />
          {pausedByUser ? (
            <path d="M23 18l15 10-15 10V18Z" fill="currentColor" />
          ) : (
            <path d="m20 20 4.5-2v18L20 38V20Zm11.5 0 4.5-2v18l-4.5 2V20Z" fill="currentColor" />
          )}
        </svg>
      </button>
    </section>
  );
}
