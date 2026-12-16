"use client";

import { ExternalLink } from "lucide-react";

export default function ProjectCard({ project }) {
  const Tag = project.href ? "a" : "article";
  return (
    <Tag
      className="project-tile"
      href={project.href}
      target={project.href ? "_blank" : undefined}
      rel={project.href ? "noreferrer" : undefined}
    >
      <div className="project-tile-visual" style={{ background: project.gradient }}>
        {project.image ? (
          <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
        ) : (
          <span className="project-tile-glyph">{project.glyph}</span>
        )}
        <span className="project-tile-year">{project.badge || project.year}</span>
      </div>
      <div className="project-tile-body">
        <div className="project-tile-top">
          <span>{project.category}</span>
          <ExternalLink size={14} />
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="project-tile-stack">
          {project.stack.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      </div>
    </Tag>
  );
}