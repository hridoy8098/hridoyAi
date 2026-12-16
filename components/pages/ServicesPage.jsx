"use client";

import { useContent } from "@/components/ContentContext";
import { ArrowRight, Sparkles } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import ServiceCard from "@/components/ui/ServiceCard";

export default function ServicesPage({ onAskAI, onNavigateSection }) {
  const { services } = useContent();

  return (
    <div className="fullscreen-content services-page">
      <PageHero
        title="Services"
        subtitle="From full-stack products to production AI/ML — here is how I can help your team"
        actions={
          <button type="button" className="btn-ghost small" onClick={() => onAskAI("What services do you offer?")}>
            <Sparkles size={14} />
            Show in chat
          </button>
        }
      />

      <SectionReveal delay={100}>
        <div className="service-grid stagger-children">
          {services.map((service, index) => (
            <ServiceCard key={service.title} service={service} index={index} />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal delay={300}>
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
      </SectionReveal>
    </div>
  );
}