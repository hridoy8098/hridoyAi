"use client";

import { ArrowRight } from "lucide-react";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: { title: "text-2xl", subtitle: "text-base" },
  md: { title: "text-3xl md:text-4xl", subtitle: "text-lg md:text-xl" },
  lg: { title: "text-4xl md:text-5xl lg:text-6xl", subtitle: "text-xl md:text-2xl" },
};

export default function SectionTitle({
  title,
  subtitle,
  action,
  align = "left",
  className = "",
  size = "md",
}: SectionTitleProps) {
  const styles = sizeStyles[size];
  const alignClass = align === "center" ? "text-center" : "text-left";

  return (
    <div className={`section-title ${alignClass} ${className}`}>
      <h2 className={`${styles.title} font-bold tracking-tight text-white`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`${styles.subtitle} text-gray-300 mt-2 max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>
          {subtitle}
        </p>
      )}
      {action && (
        <div className="mt-6 flex items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}