"use client";

import { motion, useIsPresent } from "framer-motion";
import { usePathname } from "next/navigation";
import styles from "./template.module.css";

const touchInput = "(hover: none) and (pointer: coarse)";
const reducedMotion = "(prefers-reduced-motion: reduce)";
const curtainEase = [0.22, 1, 0.36, 1];

function exitDuration(standard: number, touch: number) {
  if (window.matchMedia(reducedMotion).matches) return 0;
  return window.matchMedia(touchInput).matches ? touch : standard;
}

const pageMotion = {
  exit: () => ({
    opacity: 0,
    transition: { duration: exitDuration(0.5, 0.16), ease: "easeInOut" },
  }),
};

const curtainMotion = {
  exit: (offset: string) => ({
    x: [offset, "0%"],
    transition: { duration: exitDuration(0.8, 0.24), ease: curtainEase },
  }),
};

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPresent = useIsPresent();

  // The homepage has its own entrance choreography.
  if (pathname === "/") return <>{children}</>;

  return (
    <motion.div
      className={styles.page}
      data-entering={isPresent}
      initial={false}
      exit="exit"
      variants={pageMotion}
    >
      <div className={styles.curtain} aria-hidden="true">
        <motion.div className={styles.leftPanel} custom="-100%" variants={curtainMotion} />
        <motion.div className={styles.rightPanel} custom="100%" variants={curtainMotion} />
      </div>
      {children}
    </motion.div>
  );
}
