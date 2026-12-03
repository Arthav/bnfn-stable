import SkillsDiagram from "./SkillsDiagram";
import styles from "./Skills.module.css";

export default function Skills() {
  return (
    <section id="skills" className={styles.section} aria-labelledby="skills-title">
      <div className={styles.inner}>
        <SkillsDiagram />
      </div>
    </section>
  );
}
