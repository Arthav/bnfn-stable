import OpeningHero from "@/components/portoSection/HeroSequenceSection";
import Skills from "@/components/portoSection/Skills";
import StatsSection from "@/components/portoSection/StatsSection";
import ExperienceTimeline from "@/components/portoSection/ExperienceTimeline";
import ProjectsShowcase from "@/components/portoSection/ProjectsShowcase";
import ContactFooter from "@/components/portoSection/ContactFooter";

export default function Home() {
  return (
    <div className="flex w-full flex-col items-center gap-4 overflow-x-clip">
      <OpeningHero />
      <Skills />
      <StatsSection />
      <ExperienceTimeline />
      <ProjectsShowcase />
      <ContactFooter />
    </div>
  );
}
