"use client";

import { useContent } from "@/components/ContentContext";
import { MapPin, Mail, Globe, Download, ArrowRight } from "lucide-react";

export default function ResumePage({ onDownloadResume, onNavigateSection }) {
  const { profile } = useContent();
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  return (
    <div className="fullscreen-content resume-page">
      <div className="resume-header">
        <div>
          <h1 className="page-title">{profile.name}</h1>
          <p className="page-subtitle">{profile.title}</p>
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
        </div>
        <button type="button" className="btn-primary" onClick={onDownloadResume}>
          <Download size={15} />
          Download Resume
        </button>
      </div>

      <div className="resume-block">
        <h2 className="section-title">Profile</h2>
        <p>
          Full-stack developer and AI/ML engineer building modern web applications, AI solutions and
          digital products. I care about clean architecture, thoughtful design and measurable
          outcomes.
        </p>
      </div>

      <div className="resume-block">
        <h2 className="section-title">Experience</h2>
        <div className="resume-timeline">
          <div>
            <span className="resume-dot" />
            <div>
              <div className="resume-role">
                <strong>Full-Stack Developer &amp; AI Engineer</strong>
                <span>2023 — Present</span>
              </div>
              <small>Freelance / Remote</small>
              <ul>
                <li>Designed and shipped 20+ web and AI products for startups and founders.</li>
                <li>Built responsive interfaces, scalable APIs and automated data pipelines.</li>
                <li>Integrated LLM workflows that reduced manual processing time by up to 60%.</li>
              </ul>
            </div>
          </div>
          <div>
            <span className="resume-dot" />
            <div>
              <div className="resume-role">
                <strong>Web Developer</strong>
                <span>2021 — 2023</span>
              </div>
              <small>Product Studio</small>
              <ul>
                <li>Delivered Laravel and Vue.js platforms for clients across commerce and education.</li>
                <li>Improved Core Web Vitals and accessibility across the product suite.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="resume-grid">
        <div className="resume-block">
          <h2 className="section-title">Core Skills</h2>
          <div className="toolbelt-tags">
            {["React", "Next.js", "Vue.js", "Laravel", "PHP", "Python", "FastAPI", "Java"].map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
        <div className="resume-block">
          <h2 className="section-title">Education</h2>
          <strong className="resume-edu">B.Sc. in Computer Science &amp; Engineering</strong>
          <p className="resume-edu-sub">Focus on software systems and machine learning.</p>
        </div>
      </div>
    </div>
  );
}