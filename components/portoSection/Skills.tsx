import SkillsDiagram from "./SkillsDiagram";
import styles from "./Skills.module.css";

export default function Skills() {
  return (
    <section id="skills" className={styles.section} aria-labelledby="skills-title">
      <div className={styles.inner}>
        <h2 id="skills-title" className={styles.title}>Tech Stack</h2>
        <div className={styles.layout}>
          <div className={styles.cutaway}>
            <SkillsDiagram />
          </div>
        </div>
      </div>
    </section>
  );
}
