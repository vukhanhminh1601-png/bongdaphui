"use client";

import React from "react";
import type { RankTier } from "@/shared/types";

interface RankBallStyle {
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  seamColor: string;
  ringColor: string;
  label: string;
}

const RANK_BALL_STYLES: Record<RankTier, RankBallStyle> = {
  BRONZE: {
    gradStart: "#FDBA74",
    gradMid: "#B45309",
    gradEnd: "#451A03",
    seamColor: "#FED7AA",
    ringColor: "#D97706",
    label: "Quả bóng Đồng",
  },
  SILVER: {
    gradStart: "#F8FAFC",
    gradMid: "#94A3B8",
    gradEnd: "#334155",
    seamColor: "#E2E8F0",
    ringColor: "#CBD5E1",
    label: "Quả bóng Bạc",
  },
  GOLD: {
    gradStart: "#FEF08A",
    gradMid: "#EAB308",
    gradEnd: "#854D0E",
    seamColor: "#FEF9C3",
    ringColor: "#FACC15",
    label: "Quả bóng Vàng",
  },
  PLATINUM: {
    gradStart: "#A5F3FC",
    gradMid: "#06B6D4",
    gradEnd: "#0F172A",
    seamColor: "#ECFEFF",
    ringColor: "#22D3EE",
    label: "Quả bóng Bạch Kim",
  },
  DIAMOND: {
    gradStart: "#BAE6FD",
    gradMid: "#3B82F6",
    gradEnd: "#312E81",
    seamColor: "#E0F2FE",
    ringColor: "#60A5FA",
    label: "Quả bóng Kim Cương",
  },
  MASTER: {
    gradStart: "#FEF08A",
    gradMid: "#F59E0B",
    gradEnd: "#78350F",
    seamColor: "#FEF9C3",
    ringColor: "#FBBF24",
    label: "Cúp Vàng Cao Thủ",
  },
};

export function RankBallIcon({
  tier,
  size = "md",
  className = "",
}: {
  tier: RankTier;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const s = RANK_BALL_STYLES[tier];
  const px = size === "sm" ? 20 : size === "lg" ? 40 : 28;
  const uid = `rank-${tier}-${size}`;

  // MASTER tier: Golden Championship Trophy (khac biet hoan toan voi Qua bong Vang)
  if (tier === "MASTER") {
    return (
      <svg
        width={px}
        height={px}
        viewBox="0 0 48 48"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label={s.label}
      >
        <defs>
          <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* Sparkle rays */}
        <path
          d="M24 2 L25.2 5.2 L28.4 6.4 L25.2 7.6 L24 10.8 L22.8 7.6 L19.6 6.4 L22.8 5.2 Z"
          fill="#FEF08A"
        />
        <circle cx="9" cy="11" r="1.4" fill="#FDE047" />
        <circle cx="39" cy="11" r="1.4" fill="#FDE047" />

        {/* Left & Right Trophy Handles */}
        <path
          d="M15 14 C8 14, 7 24, 15 26"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M33 14 C40 14, 41 24, 33 26"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Trophy Cup Body */}
        <path
          d="M14 12 H34 L31.5 26 C30.8 30, 27.8 33, 24 33 C20.2 33, 17.2 30, 16.5 26 Z"
          fill={`url(#${uid})`}
          stroke="#FEF08A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Center Star */}
        <polygon
          points="24,16.5 25.5,19.8 29,20.2 26.4,22.6 27.1,26 24,24.2 20.9,26 21.6,22.6 19,20.2 22.5,19.8"
          fill="#78350F"
          fillOpacity="0.65"
        />

        {/* Stem */}
        <rect
          x="21.5"
          y="33"
          width="5"
          height="6"
          fill="#D97706"
          stroke="#FEF08A"
          strokeWidth="0.9"
        />

        {/* Pedestal Base */}
        <path
          d="M15 39 H33 L35 44 H13 Z"
          fill="#1E293B"
          stroke="#FBBF24"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 48 48"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label={s.label}
    >
      <defs>
        <radialGradient id={uid} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={s.gradStart} />
          <stop offset="55%" stopColor={s.gradMid} />
          <stop offset="100%" stopColor={s.gradEnd} />
        </radialGradient>
      </defs>

      {/* Outer Rank Halo for Gold+ */}
      {tier !== "BRONZE" && tier !== "SILVER" && (
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke={s.ringColor}
          strokeWidth="1.5"
          strokeDasharray="3 2"
          opacity="0.85"
        />
      )}

      {/* Sparkles for Diamond */}
      {tier === "DIAMOND" && (
        <>
          <path
            d="M8 12 L9.5 15 L12.5 16.5 L9.5 18 L8 21 L6.5 18 L3.5 16.5 L6.5 15 Z"
            fill={s.seamColor}
            opacity="0.9"
          />
          <path
            d="M40 12 L41 14 L43 15 L41 16 L40 18 L39 16 L37 15 L39 14 Z"
            fill={s.seamColor}
            opacity="0.9"
          />
        </>
      )}

      {/* Sphere */}
      <circle
        cx="24"
        cy="25"
        r="15"
        fill={`url(#${uid})`}
        stroke={s.seamColor}
        strokeWidth="1.4"
      />

      {/* Football pentagon seams */}
      <polygon
        points="24,18 29,22 27,28 21,28 19,22"
        fill={s.gradEnd}
        fillOpacity="0.45"
        stroke={s.seamColor}
        strokeWidth="1.1"
      />
      <path
        d="M24 18 L24 10 M29 22 L37 19 M27 28 L33 36 M21 28 L15 36 M19 22 L11 19"
        stroke={s.seamColor}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}
