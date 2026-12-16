"use client";

import { useContent } from "@/components/ContentContext";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  Code2,
  BrainCircuit,
  Bot,
  Network,
  LayoutDashboard,
  BriefcaseBusiness,
} from "lucide-react";

const SERVICE_ICONS = [Code2, BrainCircuit, Bot, Network, LayoutDashboard, BriefcaseBusiness];
const SERVICE_ICONS_BY_KEY = {
  code: Code2,
  brain: BrainCircuit,
  bot: Bot,
  network: Network,
  dashboard: LayoutDashboard,
  briefcase: BriefcaseBusiness,
};

export default function ServicesPage({ onAskAI, onNavigateSection }) {
  const { services } = useContent();

  return (
    <div className="fullscreen-content services-page">
      <div className="page-header-simple">
        <p className="page-description">From full-stack products to production AI/ML — here is how Hridoy can help your team.</p>
      </div>
      <div className="service-grid">
        {services.map((service, index) => {
          const Icon = SERVICE_ICONS_BY_KEY[service.icon] || SERVICE_ICONS[index % SERVICE_ICONS.length];
          return (
            <article className="service-card" key={service.title}>
              <span className="service-icon">
                <Icon size={22} />
              </span>
              <span className="service-tag">{service.tag}</span>
              <h3>{service.title}</h3>
              <p>{service.desc}</p>
              <button type="button" onClick={() => onNavigateSection("contact")}>
                Start a project <ArrowRight size={14} />
              </button>
            </article>
          );
        })}
      </div>
      <div className="page-banner">
        <div>
          <strong>Have something else in mind?</strong>
          <span>Tell Hridoy AI what you need and get an instant starting point.</span>
        </div>
        <button type="button" className="btn-primary" onClick={() => onAskAI("What services do you offer?")}>
          <Sparkles size={15} />
          Ask Hridoy AI
        </button>
      </div>
    </div>
  );
}