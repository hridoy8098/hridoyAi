"use client";

import { useContent } from "@/components/ContentContext";
import { MapPin, Mail, Globe, Download, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import ResumeTimeline from "@/components/ui/ResumeTimeline";

export default function ResumePage({ onDownloadResume, onNavigateSection }) {
  const { profile } = useContent();
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  const experiences = [
    {
      role: "Full-Stack Developer & AI Engineer",
      period: "2023 — Present",
      company: "Freelance / Remote",
      bullets: [
        "Designed and shipped 20+ web and AI products for startups and founders.",
        "Built responsive interfaces, scalable APIs and automated data pipelines.",
        "Integrated LLM workflows that reduced manual processing time by up to 60%.",
      ],
    },
    {
      role: "Web Developer",
      period: "2021 — 2023",
      company: "Product Studio",
      bullets: [
        "Delivered Laravel and Vue.js platforms for clients across commerce and education.",
        "Improved Core Web Vitals and accessibility across the product suite.",
      ],
    },
  ];

  return (
    <div className="fullscreen-content resume-page">
      <PageHero
        title="Resume"
        subtitle="Full-Stack Developer & AI/ML Engineer"
        description="Building modern web applications, AI solutions and digital products with clean architecture and measurable outcomes."
        actions={
          <button type="button" className="btn-primary" onClick={onDownloadResume}>
            <Download size={15} />
            Download Resume
          </button>
        }
      />

      <SectionReveal delay={100}>
        <div className="resume-header">
          <div>
            <h2 className="section-title">Profile</h2>
            <p className="text-gray-300 mt-2 max-w-2xl">
              Full-stack developer and AI/ML engineer building modern web applications, AI solutions and digital products. I care about clean architecture, thoughtful design and measurable outcomes.
            </p>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal delay={200}>
        <SectionTitle title="Experience" />
        <ResumeTimeline experiences={experiences} />
      </SectionReveal>

      <SectionReveal delay={300}>
        <div className="resume-grid stagger-children">
          <div className="resume-block">
            <SectionTitle title="Core Skills" size="sm" />
            <div className="toolbelt-tags">
              {["React", "Next.js", "Vue.js", "Laravel", "PHP", "Python", "FastAPI", "Java"].map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="resume-block">
            <SectionTitle title="Education" size="sm" />
            <strong className="resume-edu">B.Sc. in Computer Science &amp; Engineering</strong>
            <p className="resume-edu-sub">Focus on software systems and machine learning.</p>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal delay={400}>
        <div className="resume-meta-wrapper">
          <div className="resume-meta">
            <span>
              <MapPin size={13} /> {profile.location}
            </span>
            <span>
              <Mail size={13} /> {profile.email}
            </span>
            <span>
              <Globe size={13} /> {profile.website}
            </span>
          </div>
          <button type="button" className="btn-primary" onClick={onDownloadResume}>
            <Download size={15} />
            Download Resume
          </button>
        </div>
      </SectionReveal>
    </div>
  );
}