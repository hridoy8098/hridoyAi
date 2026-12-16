"use client";

import { useContent } from "@/components/ContentContext";
import { Sparkles, ArrowRight } from "lucide-react";
import ProjectCard from "@/components/ui/ProjectCard";
import { PageHero } from "@/components/layout/PageHero";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export default function ProjectsPage({ onAskAI, onNavigateSection }) {
  const { projects } = useContent();

  return (
    <div className="fullscreen-content projects-page">
      <PageHero
        title="Projects"
        subtitle="A selection of real products across AI learning, ML tooling, full-stack platforms and IoT"
        description="Each one designed, engineered and shipped end-to-end."
        actions={
          <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my portfolio and latest projects")}>
            <Sparkles size={14} />
            Show in chat
          </button>
        }
      />

      <SectionReveal delay={100}>
        <div className="project-grid stagger-children">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </SectionReveal>
    </div>
  );
}