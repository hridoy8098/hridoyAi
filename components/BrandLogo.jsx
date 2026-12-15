"use client";

import { useId } from "react";

export default function BrandLogo({ size = 52, className = "" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradId = `brandH-${uid}`;
  const glowId = `brandHGlow-${uid}`;

  return (
    <svg
      className={className}
      width={(size * 58) / 52}
      height={size}
      viewBox="0 0 58 52"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="48" y1="4" x2="18" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#16e5ff" />
          <stop offset="0.34" stopColor="#0a9dff" />
          <stop offset="0.66" stopColor="#0a5bff" />
          <stop offset="1" stopColor="#3b34f4" />
        </linearGradient>
        <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${glowId})`}>
        <path
          d="M20.7 9.2 8.9 45.2"
          stroke={`url(#${gradId})`}
          strokeWidth="13.6"
          strokeLinecap="round"
        />
        <path
          d="M50.3 9.2 38.5 45.2"
          stroke={`url(#${gradId})`}
          strokeWidth="13.6"
          strokeLinecap="round"
        />
        <path
          d="M14.8 26.6h30.6"
          stroke={`url(#${gradId})`}
          strokeWidth="13.2"
          strokeLinecap="round"
        />
        <path
          d="M17.2 11.5 14.4 20.8M47 11.5l-2.8 9.3"
          stroke="#a9f4ff"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.55"
        />
      </g>
    </svg>
  );
}
