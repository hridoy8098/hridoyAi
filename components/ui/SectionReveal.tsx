"use client";

import { useScrollReveal } from "@/lib/scrollReveal";

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  fade?: boolean;
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

export default function SectionReveal({
  children,
  className = "",
  delay = 0,
  fade = false,
  threshold = 0.1,
  rootMargin = "0px 0px -50px 0px",
  triggerOnce = true,
}: SectionRevealProps) {
  const { ref, isVisible } = useScrollReveal({
    threshold,
    rootMargin,
    triggerOnce,
  });

  const baseStyles: React.CSSProperties = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? "translateY(0)" : "translateY(30px)",
    transition: `opacity 0.7s ease-out ${delay}ms, transform 0.7s ease-out ${delay}ms`,
  };

  if (fade) {
    baseStyles.transform = "none";
    baseStyles.transition = `opacity 0.6s ease-out ${delay}ms`;
  }

  return (
    <div ref={ref} className={className} style={baseStyles}>
      {children}
    </div>
  );
}

interface StaggeredRevealProps {
  children: React.ReactNode[];
  className?: string;
  baseDelay?: number;
  staggerDelay?: number;
  fade?: boolean;
  threshold?: number;
  rootMargin?: string;
}

export function StaggeredReveal({
  children,
  className = "",
  baseDelay = 0,
  staggerDelay = 100,
  fade = false,
  threshold = 0.1,
  rootMargin = "0px 0px -50px 0px",
}: StaggeredRevealProps) {
  const count = children.length;
  const { refs, visible } = useStaggeredReveal(count, {
    threshold,
    rootMargin,
    triggerOnce: true,
  });

  return (
    <div className={className}>
      {children.map((child, index) => (
        <div
          key={index}
          ref={refs(index)}
          style={{
            opacity: visible[index] ? 1 : 0,
            transform: visible[index] ? "translateY(0)" : "translateY(30px)",
            transition: `opacity 0.7s ease-out ${baseDelay + index * staggerDelay}ms, transform 0.7s ease-out ${baseDelay + index * staggerDelay}ms`,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}