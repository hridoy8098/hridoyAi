"use client";

import { SectionReveal } from "@/components/ui/SectionReveal";

interface SkillGroupProps {
  group: {
    title: string;
    color: string;
    items: { name: string; value: number }[];
  };
  delay?: number;
}

export default function SkillGroup({ group, delay = 0 }: SkillGroupProps) {
  return (
    <SectionReveal delay={delay} className="skill-group">
      <div className="skill-group-head">
        <span className="skill-group-dot" style={{ background: group.color }} />
        <h3>{group.title}</h3>
      </div>
      <div className="skill-meters">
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
    </SectionReveal>
  );
}