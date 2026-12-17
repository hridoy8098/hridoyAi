"use client";

import { useContent } from "@/components/ContentContext";
import ContactDetails from "@/components/ui/ContactDetails";
import ContactForm from "@/components/ui/ContactForm";
import PageHero from "@/components/layout/PageHero";
import SectionReveal from "@/components/ui/SectionReveal";
import SectionTitle from "@/components/ui/SectionTitle";

export default function ContactPage({ onSentContact }) {
  return (
    <div className="fullscreen-content contact-page">
      <PageHero
        title="Contact"
        subtitle="Have a project, a role or a wild idea? Send a message and let's make it real."
      />

      <SectionReveal delay={100}>
        <div className="contact-grid stagger-children">
          <div className="contact-sheet-info">
            <ContactDetails />
          </div>
          <div className="contact-sheet-form">
            <ContactForm compact onSent={onSentContact} />
          </div>
        </div>
      </SectionReveal>
    </div>
  );
}







