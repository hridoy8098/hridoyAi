"use client";

import { useContent } from "@/components/ContentContext";
import { Mail, MapPin, Globe } from "lucide-react";

export default function ContactDetails() {
  const { profile } = useContent();
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  return (
    <div className="contact-details">
      <div className="contact-person">
        <span className="contact-avatar-ring">
          <img src="/assets/avatar.jpg" alt={profile.name} />
        </span>
        <div>
          <strong>{profile.name}</strong>
          <span>{profile.title}</span>
          <small>
            <i className="online-dot" /> {profile.availability || "Available for new projects"}
          </small>
        </div>
      </div>
      <div className="contact-info-list">
        <a href={`mailto:${profile.email}`}>
          <span>
            <Mail size={16} />
          </span>
          {profile.email}
        </a>
        <div>
          <span>
            <MapPin size={16} />
          </span>
          {profile.location}
        </div>
        <a href={websiteHref} target="_blank" rel="noreferrer">
          <span>
            <Globe size={16} />
          </span>
          {profile.website}
        </a>
      </div>
      <p className="contact-note">
        Usually replies within a few hours. Share a few details about your idea and Hridoy will get
        back to you with next steps.
      </p>
    </div>
  );
}