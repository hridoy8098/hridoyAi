"use client";

import { useContent } from "@/components/ContentContext";
import { ArrowRight, MapPin, Download, Globe, ExternalLink, Sparkles } from "lucide-react";
import ProjectCard from "@/components/ui/ProjectCard";

export default function PortfolioPage({ onAskAI, onDownloadResume, onNavigateSection }) {
  const { projects, profile } = useContent();
  const featured = projects.filter((project) => project.featured);
  const featuredProjects = (featured.length ? featured : projects).slice(0, 4);
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  return (
    <div className="fullscreen-content portfolio-page">
      <div className="page-header">
        <div>
          <span className="sheet-pill">
            <span className="online-dot" aria-hidden="true" />
            Available for freelance work
          </span>
          <h1 className="page-title">
            Full-stack products
            <br />
            with <span>real AI/ML value.</span>
          </h1>
          <p className="page-description">
            CSE graduate building products end-to-end — Laravel &amp; FastAPI backends,
            Vue.js &amp; Next.js frontends, and AI/ML features designed for production.
          </p>
          <div className="page-actions">
            <button type="button" className="btn-primary" onClick={() => onAskAI("Show me my portfolio and latest projects")}>
              <Sparkles size={15} />
              Ask Hridoy AI
            </button>
            <a
              className="btn-ghost"
              href="https://hridoyhussain.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              Visit live site
              <ExternalLink size={14} />
            </a>
          </div>
          <div className="page-meta">
            <span>
              <MapPin size={13} /> Dhaka, Bangladesh
            </span>
            <span className="page-meta-divider" aria-hidden="true" />
            <button type="button" onClick={onDownloadResume}>
              <Download size={13} /> Download CV
            </button>
          </div>
        </div>
        <a
          className="page-hero-art"
          href="https://hridoyhussain.vercel.app/"
          target="_blank"
          rel="noreferrer"
          aria-label="Open Hridoy Hussain's live portfolio site"
        >
          <img src="/assets/portfolio-thumb.jpg" alt="Hridoy Hussain's portfolio website preview" />
          <span className="page-hero-url">
            <Globe size={12} /> hridoyhussain.vercel.app
          </span>
        </a>
      </div>

      <div className="stat-strip">
        <div>
          <strong>{projects.length}</strong>
          <span>Featured projects</span>
        </div>
        <div>
          <strong>13+</strong>
          <span>ML workflow tabs</span>
        </div>
        <div>
          <strong>B.Sc.</strong>
          <span>CSE · ULAB</span>
        </div>
        <div>
          <strong>Open</strong>
          <span>For freelance</span>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">Featured work</h2>
        <button type="button" className="section-more" onClick={() => onNavigateSection("projects")}>
          All {projects.length} projects
          <ArrowRight size={13} />
        </button>
      </div>
      <div className="project-grid two">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      <div className="page-banner">
        <div>
          <strong>Have a project in mind?</strong>
          <span>Available for full-stack builds, migrations and AI/ML integration.</span>
        </div>
        <button type="button" className="btn-primary" onClick={() => onNavigateSection("contact")}>
          Let&apos;s talk
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}