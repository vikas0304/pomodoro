"use client";

import { ReactNode } from "react";

type Props = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  children?: ReactNode;
  progressColor?: string;
};

export default function ProgressRing({
  progress,
  size = 220,
  strokeWidth = 10,
  children,
  progressColor = "rgba(59,130,246,0.8)",
}: Props) {
  const radius = size / 2;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg height={size} width={size} className="rotate-[-90deg]">
        <circle
          stroke="rgba(255,255,255,0.4)"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />

        <circle
          stroke={progressColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      <div className="absolute flex items-center justify-center">{children}</div>
    </div>
  );
}
