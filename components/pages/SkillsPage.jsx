"use client";

import { useContent } from "@/components/ContentContext";
import { Sparkles, ArrowRight, Clock } from "lucide-react";
import TechIcon from "@/components/TechIcon";

export default function SkillsPage({ onAskAI, onNavigateSection }) {
  const { skillGroups } = useContent();

  return (
    <div className="fullscreen-content skills-page">
      <div className="page-header-simple">
        <p className="page-description">Technologies Hridoy uses every day to design, build and ship complete products.</p>
        <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my skills")}>
          <Sparkles size={14} />
          Show in chat
        </button>
      </div>
      <div className="skill-groups">
        {skillGroups.map((group) => (
          <div className="skill-group" key={group.title}>
            <div className="skill-group-head">
              <span className="skill-group-dot" style={{ background: group.color }} />
              <h4>{group.title}</h4>
            </div>
            {group.items.map((item) => (
              <div className="skill-meter" key={item.name}>
                <div className="skill-meter-head">
                  <span>{item.name}</span>
                  <span>{item.value}%</span>
                </div>
                <div className="skill-meter-track">
                  <span
                    className="skill-meter-fill"
                    style={{ width: `${item.value}%`, background: group.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="toolbelt">
        <h2 className="section-title">Toolbelt</h2>
        <div className="toolbelt-tags">
          {["Tailwind CSS", "TypeScript", "Node.js", "MySQL", "PostgreSQL", "Docker", "Git", "REST APIs", "LangChain", "OpenAI"].map(
            (tag) => (
              <span key={tag}>{tag}</span>
            )
          )}
        </div>
      </div>
    </div>
  );
}