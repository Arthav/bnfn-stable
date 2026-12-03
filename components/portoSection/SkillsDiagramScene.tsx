import type { RefObject } from "react";
import styles from "./SkillsDiagram.module.css";

export const stackLayers = {
  web: { label: "Web", tools: ["React", "Next.js", "Vue.js", "Nuxt", "WordPress", "ThinkPHP"] },
  languages: { label: "Languages", tools: ["JavaScript", "Node.js", "TypeScript", "PHP"] },
  data: { label: "Data & APIs", tools: ["PostgreSQL", "MySQL", "MongoDB", "GraphQL", "WebSocket"] },
  delivery: { label: "Delivery & QA", tools: ["Docker", "GitHub", "Jira", "SonarQube", "Jest"] },
} as const;

export type StackLayer = keyof typeof stackLayers;

type SkillsDiagramSceneProps = {
  cameraRef: RefObject<HTMLDivElement>;
  activeLayer: StackLayer | null;
  motionVisible: boolean;
};

export const stackLayerOrder = ["web", "languages", "data", "delivery"] as const;

const plates = stackLayerOrder.slice(0, 3);

function FaceMarkings({ layer }: { layer: StackLayer }) {
  return (
    <>
      <span className={styles.faceLabel}>{stackLayers[layer].label}</span>
      <span className={styles.faceContacts} />
    </>
  );
}

export default function SkillsDiagramScene({
  cameraRef,
  activeLayer,
  motionVisible,
}: SkillsDiagramSceneProps) {
  return (
    <div className={styles.diagram} aria-hidden="true" data-skills-diagram data-active-layer={activeLayer ?? undefined} data-motion-visible={motionVisible || undefined}>
      <div className={styles.scene}>
        <div className={styles.camera} ref={cameraRef}>
          {plates.map((layer) => (
            <div className={styles.plate} key={layer} data-stack-layer={layer} data-selected={activeLayer === layer || undefined}>
              <div className={`${styles.face} ${styles.deck}`}>
                <span className={styles.etch} />
                <span className={styles.trace} />
                <span className={styles.terminals} />
              </div>
              <div className={`${styles.face} ${styles.front}`}>
                <FaceMarkings layer={layer} />
              </div>
              <div className={`${styles.face} ${styles.back}`}>
                <FaceMarkings layer={layer} />
              </div>
              <div className={`${styles.face} ${styles.side}`} />
              <div className={`${styles.face} ${styles.side} ${styles.left}`} />
              <div className={`${styles.face} ${styles.deck} ${styles.underside}`}>
                <span className={styles.etch} />
                <span className={styles.terminals} />
              </div>
            </div>
          ))}
          <div className={styles.rail} data-stack-layer="delivery" data-selected={activeLayer === "delivery" || undefined}>
            <div className={`${styles.face} ${styles.railTop}`} />
            <div className={`${styles.face} ${styles.railTop} ${styles.railBottom}`} />
            <div className={`${styles.face} ${styles.railFront}`} />
            <div className={`${styles.face} ${styles.railFront} ${styles.railBack}`} />
            <div className={`${styles.face} ${styles.railSide}`} />
            <div className={`${styles.face} ${styles.railSide} ${styles.railLeft}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
