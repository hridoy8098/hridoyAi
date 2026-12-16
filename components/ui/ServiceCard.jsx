"use client";

import { ArrowRight } from "lucide-react";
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

interface ServiceCardProps {
  service: {
    title: string;
    desc: string;
    tag: string;
    icon?: string;
  };
  index?: number;
  onAction?: () => void;
  actionLabel?: string;
}

export default function ServiceCard({ service, index = 0, onAction, actionLabel = "Start a project" }) {
  const Icon = SERVICE_ICONS_BY_KEY[service.icon] || SERVICE_ICONS[index % SERVICE_ICONS.length];

  return (
    <article className="service-card">
      <span className="service-icon">
        <Icon size={22} />
      </span>
      <span className="service-tag">{service.tag}</span>
      <h3>{service.title}</h3>
      <p>{service.desc}</p>
      {onAction && (
        <button type="button" className="service-action" onClick={onAction}>
          {actionLabel} <ArrowRight size={14} />
        </button>
      )}
    </article>
  );
}