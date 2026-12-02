"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import styles from "./StatsSection.module.css";

const milestones = [
  { year: "2019", start: "2019-07", employer: "Alterra" },
  { year: "2021", start: "2021", employer: "Alterra Academy" },
  { year: "2023", start: "2023-08", employer: "Intimedia" },
  { year: "2024", start: "2024-09", employer: "Harts Imagineering" },
];

const portfolioIndex = [
  { href: "#showcase", value: 10, label: "Selected projects", arrow: ArrowDownRight },
  { href: "#skills", value: 16, label: "Tools and technologies", arrow: ArrowUpRight, direction: "up" },
];

export default function StatsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const targets = section.querySelectorAll("[data-stat-motion]");
    const threshold = 0.35;
    const observer = new IntersectionObserver((entries) => {
      for (const { intersectionRatio, target } of entries) {
        if (intersectionRatio < threshold) continue;
        if (!motion.matches) target.setAttribute("data-stat-animated", "");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -24px 0px", threshold });

    function updateMotionPreference() {
      if (motion.matches) targets.forEach((target) => target.removeAttribute("data-stat-animated"));
    }

    targets.forEach((target) => observer.observe(target));
    motion.addEventListener("change", updateMotionPreference);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  return (
    <section ref={sectionRef} id="life-stat" className={styles.section} aria-labelledby="life-stat-title">
      <div className={styles.inner}>
        <h2 id="life-stat-title" className={styles.title}>Life Stat</h2>
        <div className={styles.layout}>
          <div className={styles.career}>
            <a className={styles.leadLink} href="#experience" data-stat-motion>
              <time className={styles.leadValue} dateTime={milestones[0].start}>{milestones[0].year}</time>
              <span className={styles.leadCaption}>
                <span className={styles.leadLabel}>First listed role</span>
                <span className={styles.destination}>
                  Experience <ArrowDownRight className={styles.arrow} size={16} aria-hidden="true" />
                </span>
              </span>
            </a>

            <ol
              className={styles.timeline}
              aria-label="Employers by start year"
              data-life-stat-timeline
              data-stat-motion
            >
              {milestones.map(({ year, start, employer }) => (
                <li key={start} className={styles.tick}>
                  <time dateTime={start}>{year}</time>
                  <span>{employer}</span>
                </li>
              ))}
            </ol>
          </div>

          <ul className={styles.index} aria-label="Portfolio index">
            {portfolioIndex.map(({ href, value, label, arrow: Arrow, direction }) => (
              <li key={href}>
                <a className={styles.indexLink} href={href} data-direction={direction} data-stat-motion>
                  <span className={styles.indexValue}>{value}</span>
                  <span className={styles.indexLabel}>{label}</span>
                  <Arrow className={styles.arrow} size={21} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
