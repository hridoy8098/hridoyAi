"use client";

import { useContent } from "@/components/ContentContext";
import ContactDetails from "@/components/ui/ContactDetails";
import ContactForm from "@/components/ui/ContactForm";

export default function ContactPage({ onSentContact }) {
  return (
    <div className="sheet-content contact-sheet contact-page">
      <div className="contact-sheet-info">
        <ContactDetails />
      </div>
      <div className="contact-sheet-form">
        <ContactForm compact onSent={onSentContact} />
      </div>
    </div>
  );
}