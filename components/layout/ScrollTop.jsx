"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";

export default function ScrollTop({
  threshold = 300,
  className = "",
}: {
  threshold?: number;
  className?: string;
} = {}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > threshold);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      className={`scroll-top-btn ${className}`}
      aria-label="Scroll to top"
      title="Back to top"
    >
      <ChevronUp size={20} />
      <style jsx>{`
        .scroll-top-btn {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
          border: 1px solid rgba(14, 165, 233, 0.3);
          box-shadow:
            0 8px 24px rgba(14, 165, 233, 0.4),
            0 0 0 1px rgba(14, 165, 233, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
          color: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          animation: slideUpFade 0.3s ease-out;
        }
        .scroll-top-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow:
            0 12px 32px rgba(14, 165, 233, 0.5),
            0 0 0 1px rgba(14, 165, 233, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }
        .scroll-top-btn:active {
          transform: translateY(0) scale(0.98);
        }
        @keyframes slideUpFade {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @media (max-width: 768px) {
          .scroll-top-btn {
            bottom: 1.5rem;
            right: 1.5rem;
            width: 44px;
            height: 44px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .scroll-top-btn {
            animation: none;
            transition: none;
          }
        }
      `}
    </button>
  );
}