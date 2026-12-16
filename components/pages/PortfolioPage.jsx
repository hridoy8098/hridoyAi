"use client";

import { useContent } from "@/components/ContentContext";
import { ArrowRight, MapPin, Download, Globe, ExternalLink, Sparkles } from "lucide-react";
import ProjectCard from "@/components/ui/ProjectCard";
import { PageHero } from "@/components/layout/PageHero";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export default function PortfolioPage({ onAskAI, onDownloadResume, onNavigateSection }) {
  const { projects, profile } = useContent();
  const featured = projects.filter((project) => project.featured);
  const featuredProjects = (featured.length ? featured : projects).slice(0, 4);
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  return (
    <div className="fullscreen-content portfolio-page">
      <PageHero
        title="My Portfolio"
        subtitle="Full-stack products with real AI/ML value"
        description="CSE graduate building products end-to-end — Laravel & FastAPI backends, Vue.js & Next.js frontends, and AI/ML features designed for production."
        badge="Available for freelance work"
        actions={(
          <>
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
          </>
        )}
      />

      <SectionReveal delay={100}>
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
      </SectionReveal>

      <SectionReveal delay={200}>
        <div className="portfolio-hero-art-wrapper">
          <a
            className="portfolio-hero-art"
            href="https://hridoyhussain.vercel.app/"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Hridoy Hussain's live portfolio site"
          >
            <img src="/assets/portfolio-thumb.jpg" alt="Hridoy Hussain's portfolio website preview" />
            <span className="portfolio-hero-url">
              <Globe size={12} /> hridoyhussain.vercel.app
            </span>
          </a>
          <div className="portfolio-meta">
            <span>
              <MapPin size={13} /> Dhaka, Bangladesh
            </span>
            <span className="portfolio-meta-divider" aria-hidden="true" />
            <button type="button" onClick={onDownloadResume}>
              <Download size={13} /> Download CV
            </button>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal delay={300}>
        <SectionTitle
          title="Featured work"
          action={
            <button type="button" className="section-more" onClick={() => onNavigateSection("projects")}>
              All {projects.length} projects
              <ArrowRight size={13} />
            </button>
          }
        />
        <div className="project-grid two stagger-children">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal delay={400}>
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
      </SectionReveal>
    </div>
  );
}