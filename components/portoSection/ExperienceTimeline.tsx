import styles from "./ExperienceTimeline.module.css";

type ExperienceDate = {
    label: string;
    dateTime: string;
};

interface Experience {
    title: string;
    company: string;
    start: ExperienceDate;
    end?: ExperienceDate;
    description: string;
}

const experiences: Experience[] = [
    {
        title: "Fullstack Senior Software Engineer",
        company: "Harts Imagineering",
        start: { label: "Sep 2024", dateTime: "2024-09" },
        description:
            "Developing the Internal Audit App and Superapp Bhakta (ERP), with work spanning PHP and Gatsby.js.",
    },
    {
        title: "Backend Engineer",
        company: "Intimedia International",
        start: { label: "Aug 2023", dateTime: "2023-08" },
        end: { label: "Mar 2024", dateTime: "2024-03" },
        description:
            "Designed WebSocket delivery for real-time data and worked on performance for TujuhLive, a streaming platform built with PHP and ThinkPHP.",
    },
    {
        title: "Fullstack Engineer",
        company: "Alterra Academy",
        start: { label: "2021", dateTime: "2021" },
        end: { label: "Nov 2022", dateTime: "2022-11" },
        description:
            "Developed Alta.id, SKCBD (Nuxt and Express), and the Talent Dashboard. Integrated AWS CI/CD and Google Analytics, and set up Strapi on GCP.",
    },
    {
        title: "Fullstack Engineer",
        company: "Alterra",
        start: { label: "Jul 2019", dateTime: "2019-07" },
        end: { label: "2021", dateTime: "2021" },
        description:
            "Built the Reconciliation Engine (Vue, Node.js, and MongoDB) and PDAM Budgeting (Next.js, Node.js, and GraphQL). Added Jest tests and GraphQL caching.",
    },
];

export default function ExperienceTimeline() {
    return (
        <section id="experience" aria-labelledby="experience-title" className={styles.section}>
            <div className={styles.inner}>
                <h2 id="experience-title" className={styles.title}>
                    Experience
                </h2>
                <ol className={styles.timeline}>
                    {experiences.map(({ title, company, start, end, description }) => (
                        <li key={company} className={styles.entry} data-current={!end || undefined}>
                            <p className={styles.period}>
                                <time dateTime={start.dateTime}>{start.label}</time>
                                {" – "}
                                {end ? <time dateTime={end.dateTime}>{end.label}</time> : "Present"}
                            </p>
                            <div className={styles.details}>
                                <h3 className={styles.company}>{company}</h3>
                                <p className={styles.role}>{title}</p>
                                <p className={styles.description}>{description}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
