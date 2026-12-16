"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Preloader({
  className = "",
  minDuration = 600,
  logo = null,
}: {
  className?: string;
  minDuration?: number;
  logo?: React.ReactNode;
} = {}) {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const startTime = useRef<number>(Date.now());

  useEffect(() => {
    setIsLoading(true);
    setIsVisible(true);

    const timer = setTimeout(() => {
      const elapsed = Date.now() - startTime.current;
      const remaining = Math.max(0, minDuration - elapsed);

      setTimeout(() => {
        setIsLoading(false);
        setTimeout(() => setIsVisible(false), 300);
      }, remaining);
    }, 0);

    return () => clearTimeout(timer);
  }, [pathname, minDuration]);

  if (!isVisible) return null;

  return (
    <div className={`preloader ${className}`} aria-hidden="true">
      <div className="preloader-inner">
        {logo || (
          <div className="preloader-logo">
            <svg viewBox="0 0 60 60" fill="none" className="preloader-svg">
              <circle
                cx="30"
                cy="30"
                r="26"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="preloader-ring"
              />
              <path
                d="M30 12 C45 12 48 24 48 30 C48 36 42 42 30 42"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="preloader-check"
              />
            </svg>
          </div>
        )}
        <p className="preloader-text">Loading...</p>
      </div>
      <style jsx>{`
        .preloader {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000813;
          transition: opacity 0.3s ease, visibility 0.3s ease;
        }
        .preloader.hidden {
          opacity: 0;
          visibility: hidden;
        }
        .preloader-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }
        .preloader-logo {
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pulse 2s ease-in-out infinite;
        }
        .preloader-svg {
          width: 100%;
          height: 100%;
          color: #0ea5e9;
        }
        .preloader-ring {
          animation: rotate 2s linear infinite;
          transform-origin: center;
        }
        .preloader-check {
          stroke-dasharray: 40;
          stroke-dashoffset: 40;
          animation: draw 1.5s ease-in-out infinite;
          transform-origin: center;
        }
        .preloader-text {
          font-size: 0.875rem;
          color: #64748b;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes draw {
          0% { stroke-dashoffset: 40; opacity: 0; }
          50% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -40; opacity: 0; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @media (prefers-reduced-motion: reduce) {
          .preloader-logo, .preloader-ring, .preloader-check {
            animation: none;
          }
        }
      `}
    </div>
  );
}

const useRef = (initial: any) => {
  const ref = { current: initial };
  return ref;
};