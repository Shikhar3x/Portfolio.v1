"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Project } from "@/config/portfolio";

export default function Study({
  kind,
  name,
}: {
  kind: NonNullable<Project["study"]>;
  name: string;
}) {
  const [step, setStep] = useState(0);
  return (
    <button
      type="button"
      className={`preview study-${kind}`}
      onClick={() => setStep((current) => (current + 1) % 6)}
      aria-label={`Change ${name} pattern`}
    >
      <svg viewBox="0 0 400 224" aria-hidden="true">
        {kind === "orbit" &&
          Array.from({ length: 32 }, (_, i) => (
            <ellipse
              key={i}
              cx="200"
              cy="112"
              rx="102"
              ry={32 + step * 10}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ transform: `rotate(${i * (5.625 + step * 0.85)}deg)` }}
            />
          ))}
        {kind === "fold" &&
          Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              d="M-10 0L75 44L140 -32L210 28L295 -42L410 16"
              strokeWidth="3"
              fill="none"
              stroke="currentColor"
              style={{
                transform: `translateY(${45 + i * 4.5}px) skewX(${(i - 16) * (step - 2) * 0.8}deg)`,
              }}
            />
          ))}
        {kind === "grid" &&
          Array.from({ length: 220 }, (_, i) => (
            <circle
              key={i}
              cx={21.4 + (i % 20) * 18.8}
              cy={18 + Math.floor(i / 20) * 18.8}
              r="9"
              fill="currentColor"
              style={{
                transform: `scale(${(0.56 + 0.43 * Math.sin((i % 20) * 0.48 + Math.floor(i / 20) * 0.65 + (step * Math.PI) / 3)).toFixed(3)})`,
              }}
            />
          ))}
      </svg>
      <RefreshCw aria-hidden="true" size={18} />
    </button>
  );
}
