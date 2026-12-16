"use client";

import { useContent } from "@/components/ContentContext";
import { Sparkles, ArrowRight } from "lucide-react";
import TechIcon from "@/components/TechIcon";
import { PageHero } from "@/components/layout/PageHero";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import SkillGroup from "@/components/ui/SkillGroup";

export default function SkillsPage({ onAskAI, onNavigateSection }) {
  const { skillGroups } = useContent();

  return (
    <div className="fullscreen-content skills-page">
      <PageHero
        title="Skills"
        subtitle="Technologies I use every day to design, build and ship complete products"
        actions={
          <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my skills")}>
            <Sparkles size={14} />
            Show in chat
          </button>
        }
      />

      <SectionReveal delay={100}>
        <div className="skill-groups stagger-children">
          {skillGroups.map((group, index) => (
            <SkillGroup key={group.title} group={group} delay={index * 100} />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal delay={500}>
        <SectionTitle title="Toolbelt" />
        <div className="toolbelt-tags stagger-children">
          {["Tailwind CSS", "TypeScript", "Node.js", "MySQL", "PostgreSQL", "Docker", "Git", "REST APIs", "LangChain", "OpenAI"].map(
            (tag) => (
              <span key={tag}>{tag}</span>
            )
          )}
        </div>
      </SectionReveal>
    </div>
  );
}