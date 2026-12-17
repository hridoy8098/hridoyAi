"use client";

import { Quote } from "lucide-react";

interface TestimonialCardProps {
  testimonial: {
    quote: string;
    name: string;
    role: string;
  };
}

export default function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <article className="testimonial-card">
      <Quote size={24} className="testimonial-quote" />
      <p>"{testimonial.quote}"</p>
      <div className="testimonial-person">
        <span className="testimonial-avatar">{testimonial.name.charAt(0)}</span>
        <div>
          <strong>{testimonial.name}</strong>
          <span>{testimonial.role}</span>
        </div>
        <div className="testimonial-stars">★★★★★</div>
      </div>
    </article>
  );
}