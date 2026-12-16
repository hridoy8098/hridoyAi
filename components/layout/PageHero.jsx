"use client";

import { SectionReveal } from "@/components/ui/SectionReveal";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: string;
  className?: string;
  background?: "gradient" | "solid" | "none";
  align?: "left" | "center";
}

export default function PageHero({
  title,
  subtitle,
  description,
  actions,
  badge,
  className = "",
  background = "gradient",
  align = "left",
}: PageHeroProps) {
  const alignClass = align === "center" ? "text-center" : "text-left";
  const flexAlign = align === "center" ? "justify-center" : "justify-start";
  const itemsAlign = align === "center" ? "items-center" : "items-start";

  return (
    <section className={`page-hero ${alignClass} ${className}`} aria-labelledby="page-hero-title">
      <div className="hero-inner">
        <SectionReveal delay={0}>
          {badge && (
            <span className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              {badge}
            </span>
          )}
        </SectionReveal>

        <SectionReveal delay={100} className="mb-4">
          <h1 id="page-hero-title" className="hero-title font-bold tracking-tight text-white">
            {title}
          </h1>
        </SectionReveal>

        {subtitle && (
          <SectionReveal delay={200} className="mb-4">
            <p className="hero-subtitle text-lg md:text-xl text-gray-300 max-w-3xl">{subtitle}</p>
          </SectionReveal>
        )}

        {description && (
          <SectionReveal delay={300} className="mb-6">
            <p className="hero-description text-base md:text-lg text-gray-400 max-w-2xl leading-relaxed">
              {description}
            </p>
          </SectionReveal>
        )}

        {actions && (
          <SectionReveal delay={400} className="flex flex-wrap gap-3">
            <div className="flex flex-wrap gap-3">{actions}</div>
          </SectionReveal>
        )}
      </div>

      <style jsx>{`
        .page-hero {
          position: relative;
          padding: 4rem 0 3rem;
          overflow: hidden;
        }
        .hero-inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }
        .hero-badge {
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #10b981;
        }
        .hero-title {
          font-size: clamp(2.25rem, 5vw, 4rem);
          line-height: 1.1;
          letter-spacing: -0.02em;
        }
        .hero-subtitle {
          font-size: clamp(1.125rem, 2.5vw, 1.5rem);
          font-weight: 400;
          letter-spacing: -0.01em;
        }
        .hero-description {
          font-size: clamp(1rem, 2vw, 1.125rem);
          line-height: 1.7;
        }
        @media (max-width: 768px) {
          .page-hero {
            padding: 3rem 0 2rem;
          }
        }
      `}
    </section>
  );
}