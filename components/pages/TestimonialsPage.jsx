"use client";

import { Quote, Sparkles, ArrowRight } from "lucide-react";
import { TESTIMONIALS } from "@/lib/data";
import PageHero from "@/components/layout/PageHero";
import SectionReveal from "@/components/ui/SectionReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import TestimonialCard from "@/components/ui/TestimonialCard";

export default function TestimonialsPage({ onAskAI, onNavigateSection }) {
  return (
    <div className="fullscreen-content testimonials-page">
      <PageHero
        title="Testimonials"
        subtitle="Kind words from founders, product leaders and teams I've worked with"
      />

      <SectionReveal delay={100}>
        <div className="testimonial-grid stagger-children">
          {TESTIMONIALS.map((item) => (
            <TestimonialCard key={item.name} testimonial={item} />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal delay={300}>
        <div className="stat-strip compact stagger-children">
          <div>
            <strong>4.9/5</strong>
            <span>Average rating</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Happy clients</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>Would work again</span>
          </div>
        </div>
      </SectionReveal>
    </div>
  );
}






