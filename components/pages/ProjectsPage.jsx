"use client";

import { useContent } from "@/components/ContentContext";
import { Sparkles, ArrowRight } from "lucide-react";
import ProjectCard from "@/components/ui/ProjectCard";

export default function ProjectsPage({ onAskAI, onNavigateSection }) {
  const { projects } = useContent();

  return (
    <div className="fullscreen-content projects-page">
      <div className="page-header-simple">
        <p className="page-description">
          A selection of real products across AI learning, ML tooling, full-stack platforms and
          IoT — each one designed, engineered and shipped end-to-end.
        </p>
        <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my portfolio and latest projects")}>
          <Sparkles size={14} />
          Show in chat
        </button>
      </div>
      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}