"use client";

import { Quote, Sparkles, ArrowRight } from "lucide-react";
import { TESTIMONIALS } from "@/lib/data";

export default function TestimonialsPage({ onAskAI, onNavigateSection }) {
  return (
    <div className="fullscreen-content testimonials-page">
      <div className="page-header-simple">
        <p className="page-description">Kind words from founders, product leaders and teams Hridoy has worked with.</p>
      </div>
      <div className="testimonial-grid">
        {TESTIMONIALS.map((item) => (
          <article className="testimonial-card" key={item.name}>
            <Quote size={24} className="testimonial-quote" />
            <p>“{item.quote}”</p>
            <div className="testimonial-person">
              <span className="testimonial-avatar">{item.name.charAt(0)}</span>
              <div>
                <strong>{item.name}</strong>
                <span>{item.role}</span>
              </div>
              <div className="testimonial-stars">★★★★★</div>
            </div>
          </article>
        ))}
      </div>
      <div className="stat-strip compact">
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
    </div>
  );
}