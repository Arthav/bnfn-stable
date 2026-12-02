import type { FocusEvent, RefObject } from "react";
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
  onSelectLayer: (layer: StackLayer) => void;
  onFocusLayer: () => void;
  motionVisible: boolean;
};

const plates = ["web", "languages", "data"] as const;

function LayerLabel({ layer }: { layer: StackLayer }) {
  const { label, tools } = stackLayers[layer];

  return (
    <>
      <h3 className={styles.layerName}>{label}</h3>
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit drops list semantics with list-style: none. */}
      <ul className={styles.tools} role="list">
        {tools.map((tool) => <li key={tool}>{tool}</li>)}
      </ul>
    </>
  );
}

export default function SkillsDiagramScene({
  cameraRef,
  activeLayer,
  onSelectLayer,
  onFocusLayer,
  motionVisible,
}: SkillsDiagramSceneProps) {
  function focusVisibleLayer(event: FocusEvent<HTMLButtonElement>) {
    if (event.currentTarget.matches(":focus-visible")) onFocusLayer();
  }

  return (
    <div className={styles.diagram} data-skills-diagram data-active-layer={activeLayer ?? undefined} data-motion-visible={motionVisible || undefined}>
      <div className={styles.scene}>
        <div className={styles.camera} ref={cameraRef}>
          {plates.map((layer) => (
            <div className={styles.plate} key={layer} data-stack-layer={layer} data-selected={activeLayer === layer || undefined}>
              <div className={`${styles.face} ${styles.deck}`} aria-hidden="true">
                <span className={styles.etch} />
                <span className={styles.trace} />
                <span className={styles.terminals} />
              </div>
              <div className={`${styles.face} ${styles.front}`}>
                <LayerLabel layer={layer} />
                <button
                  type="button"
                  className={styles.hitbox}
                  aria-label={stackLayers[layer].label}
                  aria-pressed={activeLayer === layer}
                  onClick={() => onSelectLayer(layer)}
                  onFocus={focusVisibleLayer}
                />
              </div>
              <div className={`${styles.face} ${styles.back}`} aria-hidden="true">
                <LayerLabel layer={layer} />
              </div>
              <div className={`${styles.face} ${styles.side}`} aria-hidden="true" />
              <div className={`${styles.face} ${styles.side} ${styles.left}`} aria-hidden="true" />
              <div className={`${styles.face} ${styles.deck} ${styles.underside}`} aria-hidden="true">
                <span className={styles.etch} />
                <span className={styles.terminals} />
              </div>
            </div>
          ))}
          <div className={styles.rail} data-stack-layer="delivery" data-selected={activeLayer === "delivery" || undefined} aria-hidden="true">
            <div className={`${styles.face} ${styles.railTop}`} />
            <div className={`${styles.face} ${styles.railTop} ${styles.railBottom}`} />
            <div className={`${styles.face} ${styles.railFront}`} />
            <div className={`${styles.face} ${styles.railFront} ${styles.railBack}`} />
            <div className={`${styles.face} ${styles.railSide}`} />
            <div className={`${styles.face} ${styles.railSide} ${styles.railLeft}`} />
          </div>
        </div>
      </div>
      <div className={styles.railLabel} data-stack-layer="delivery" data-selected={activeLayer === "delivery" || undefined}>
        <LayerLabel layer="delivery" />
        <button
          type="button"
          className={styles.hitbox}
          aria-label={stackLayers.delivery.label}
          aria-pressed={activeLayer === "delivery"}
          onClick={() => onSelectLayer("delivery")}
          onFocus={focusVisibleLayer}
        />
      </div>
    </div>
  );
}
