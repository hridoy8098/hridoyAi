"use client";

interface ResumeTimelineProps {
  experiences: Array<{
    role: string;
    period: string;
    company: string;
    bullets: string[];
  }>;
}

export default function ResumeTimeline({ experiences }: ResumeTimelineProps) {
  return (
    <div className="resume-timeline">
      {experiences.map((exp, index) => (
        <div key={index} className="timeline-item">
          <span className="resume-dot" />
          <div className="timeline-content">
            <div className="resume-role">
              <strong>{exp.role}</strong>
              <span>{exp.period}</span>
            </div>
            <small>{exp.company}</small>
            <ul>
              {exp.bullets.map((bullet, i) => (
                <li key={i}>{bullet}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}