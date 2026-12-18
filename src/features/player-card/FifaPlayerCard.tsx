"use client";

import React from "react";
import { Award, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { getRankTierMeta } from "@/features/rank-elo/elo";
import { BADGE_CATALOG } from "@/features/player-card/player-stats";
import type { CardStyleId, RankTier } from "@/shared/types";
import {
  getInitials,
  type MockClub,
  type MockPlayerStats,
  type MockUser,
} from "@/shared/mock-data";

export interface FifaCardStyleDefinition {
  id: CardStyleId;
  name: string;
  seriesTag: string;
  minRankTier: RankTier;
  detailLevel: number; // 1..6 (cang cao cang nhieu hoa tiet FO4)
  outerGradient: string;
  innerBgGradient: string;
  accentText: string;
  badgeBg: string;
  dividerColor: string;
  glow: string;
}

export const FIFA_CARD_STYLES: readonly FifaCardStyleDefinition[] = [
  {
    id: "CLASSIC_BRONZE",
    name: "Đồng Cổ Điển",
    seriesTag: "LIVE BRONZE",
    minRankTier: "BRONZE",
    detailLevel: 1,
    outerGradient: "from-amber-700 via-orange-900 to-stone-900",
    innerBgGradient: "from-[#211611] via-[#17100C] to-[#0D0907]",
    accentText: "text-amber-400",
    badgeBg: "bg-amber-900/60 text-amber-200 border-amber-600/50",
    dividerColor: "border-amber-500/20",
    glow: "shadow-[0_12px_30px_rgba(180,83,9,0.28)]",
  },
  {
    id: "SILVER_STRIKER",
    name: "Bạc Kim Loại",
    seriesTag: "FO4 SILVER",
    minRankTier: "SILVER",
    detailLevel: 2,
    outerGradient: "from-slate-200 via-slate-400 to-slate-800",
    innerBgGradient: "from-[#1E2534] via-[#121826] to-[#0B0F19]",
    accentText: "text-slate-100",
    badgeBg: "bg-slate-700/75 text-slate-100 border-slate-300/50",
    dividerColor: "border-slate-300/20",
    glow: "shadow-[0_12px_32px_rgba(148,163,184,0.28)]",
  },
  {
    id: "GOLD_TOTY",
    name: "Vàng Kim TOTY",
    seriesTag: "GOLDEN FO4",
    minRankTier: "GOLD",
    detailLevel: 3,
    outerGradient: "from-amber-200 via-yellow-500 to-amber-800",
    innerBgGradient: "from-[#281E0B] via-[#181207] to-[#0C0904]",
    accentText: "text-amber-300",
    badgeBg: "bg-amber-500/20 text-amber-200 border-amber-400/60",
    dividerColor: "border-amber-400/25",
    glow: "shadow-[0_14px_38px_rgba(245,158,11,0.35)]",
  },
  {
    id: "PLATINUM_ELITE",
    name: "Bạch Kim Tinh Thể",
    seriesTag: "ELITE TOTS",
    minRankTier: "PLATINUM",
    detailLevel: 4,
    outerGradient: "from-cyan-200 via-teal-400 to-slate-900",
    innerBgGradient: "from-[#0E262E] via-[#0A1920] to-[#050D12]",
    accentText: "text-cyan-300",
    badgeBg: "bg-cyan-500/20 text-cyan-100 border-cyan-400/60",
    dividerColor: "border-cyan-400/25",
    glow: "shadow-[0_14px_40px_rgba(34,211,238,0.32)]",
  },
  {
    id: "DIAMOND_PRISM",
    name: "Kim Cương Pha Lê",
    seriesTag: "PRISM UCL",
    minRankTier: "DIAMOND",
    detailLevel: 5,
    outerGradient: "from-sky-200 via-blue-500 to-indigo-900",
    innerBgGradient: "from-[#121C3A] via-[#0B1228] to-[#060916]",
    accentText: "text-sky-300",
    badgeBg: "bg-sky-500/25 text-sky-100 border-sky-300/70",
    dividerColor: "border-sky-400/30",
    glow: "shadow-[0_16px_44px_rgba(56,189,248,0.38)]",
  },
  {
    id: "MASTER_ICON",
    name: "Huyền Thoại ICON",
    seriesTag: "LEGEND ICON",
    minRankTier: "MASTER",
    detailLevel: 6,
    outerGradient: "from-amber-200 via-emerald-400 to-amber-500",
    innerBgGradient: "from-[#1F1A0F] via-[#111915] to-[#070B0A]",
    accentText: "text-amber-300",
    badgeBg: "bg-amber-400/20 text-amber-200 border-amber-300/70",
    dividerColor: "border-amber-300/30",
    glow: "shadow-[0_18px_48px_rgba(250,204,21,0.38)]",
  },
];

export function getDefaultCardStyleForTier(tier: RankTier): CardStyleId {
  return (
    FIFA_CARD_STYLES.find((s) => s.minRankTier === tier)?.id ?? "SILVER_STRIKER"
  );
}

export interface FifaPlayerCardProps {
  user: MockUser;
  stats: MockPlayerStats;
  club: MockClub;
  customAvatarUrl?: string | null;
  cardStyleId?: CardStyleId;
  previewRankTier?: RankTier;
  compact?: boolean;
}

export function FifaPlayerCard({
  user,
  stats,
  club,
  customAvatarUrl,
  cardStyleId,
  previewRankTier,
  compact = false,
}: FifaPlayerCardProps) {
  const effectiveTier = previewRankTier ?? club.rankTier;
  const resolvedStyleId = cardStyleId ?? getDefaultCardStyleForTier(effectiveTier);
  const style =
    FIFA_CARD_STYLES.find((s) => s.id === resolvedStyleId) ??
    FIFA_CARD_STYLES[1];
  const rankMeta = getRankTierMeta(effectiveTier);
  const badgeItems = BADGE_CATALOG.filter((b) =>
    stats.unlockedBadges.includes(b.code)
  );

  const statRows = [
    { key: "ATT", label: "Săn bàn", value: stats.stats.att },
    { key: "FAIR", label: "Uy tín", value: stats.stats.fair },
    { key: "FRM", label: "Phong độ", value: stats.stats.frm },
    { key: "IMP", label: "Ảnh hưởng", value: stats.stats.imp },
    { key: "ATTN", label: "Chuyên cần", value: stats.stats.attn },
    { key: "CLU", label: "Bản lĩnh", value: stats.stats.clu },
  ];

  // Hoa tiet nen tang dan theo detailLevel (1 -> 6)
  const showDiagonalStripes = style.detailLevel >= 2;
  const showRadialSpotlight = style.detailLevel >= 3;
  const showInnerDoubleBorder = style.detailLevel >= 4;
  const showDiamondPrisms = style.detailLevel >= 5;
  const showLegendCrown = style.detailLevel >= 6;

  return (
    <div
      className={`fifa-card-preserve relative mx-auto w-full ${
        compact ? "max-w-[300px]" : "max-w-[344px]"
      } rounded-t-[28px] rounded-b-[42px] bg-gradient-to-br ${
        style.outerGradient
      } p-[3px] ${style.glow}`}
    >
      <div
        className={`relative overflow-hidden rounded-t-[25px] rounded-b-[39px] bg-gradient-to-b ${style.innerBgGradient} px-5 pb-6 pt-4 text-white`}
      >
        {/* Layer 2+: Diagonal Sports Pattern */}
        {showDiagonalStripes && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 12px)",
            }}
          />
        )}

        {/* Layer 3+: FO4 Radial Spotlight */}
        {showRadialSpotlight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 68% 24%, rgba(250,204,21,0.22), transparent 52%)",
            }}
          />
        )}

        {/* Layer 4+: Inner Double Shield Frame */}
        {showInnerDoubleBorder && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-2 rounded-t-[20px] rounded-b-[34px] border ${style.dividerColor}`}
          />
        )}

        {/* Layer 5+: Diamond Prism Beams */}
        {showDiamondPrisms && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rotate-45 bg-gradient-to-b from-sky-300/20 to-transparent blur-sm"
          />
        )}

        {/* Top Series Tag + Legend Crown */}
        <div className="relative mb-1 flex items-center justify-between text-[9px] font-black tracking-[0.18em] uppercase">
          <span className={`${style.accentText} flex items-center gap-1`}>
            {showLegendCrown ? (
              <Crown className="h-3 w-3 text-amber-300" />
            ) : style.detailLevel >= 4 ? (
              <Sparkles className="h-3 w-3" />
            ) : null}
            {style.seriesTag}
          </span>
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-200">
            #{user.jerseyNumber} · {club.shortName}
          </span>
        </div>

        {/* Top Row: OVR + Position + Rank Ball + Portrait */}
        <div className="relative flex items-start justify-between gap-2">
          <div className="flex flex-col items-center pt-1">
            <span
              className={`text-5xl font-black leading-none tracking-tighter ${style.accentText}`}
            >
              {stats.ovr}
            </span>
            <span className="mt-1 rounded bg-white/10 px-2 py-0.5 text-xs font-extrabold tracking-widest text-white">
              {user.position}
            </span>

            {/* Rank Ball Logo + Tier Label */}
            <div className="mt-2.5 flex flex-col items-center">
              <RankBallIcon tier={effectiveTier} size="md" />
              <span
                className={`mt-1 rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase ${style.badgeBg}`}
              >
                {rankMeta.label}
              </span>
            </div>
          </div>

          {/* Player Portrait: Custom Upload OR Internal SVG */}
          <div className="relative flex flex-1 flex-col items-center justify-center pt-1">
            {customAvatarUrl ? (
              <div className="relative flex h-36 w-36 items-center justify-center">
                <div
                  className="h-32 w-32 overflow-hidden rounded-full border-2 border-white/40 bg-slate-950 shadow-[0_12px_24px_rgba(0,0,0,0.7)]"
                  style={{
                    boxShadow: showLegendCrown
                      ? "0 0 24px rgba(250,204,21,0.45)"
                      : undefined,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={customAvatarUrl}
                    alt={`Ảnh cầu thủ ${user.nickname}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span
                  className="absolute bottom-1 rounded-full border border-white/30 px-2 py-0.5 text-[10px] font-black text-white shadow"
                  style={{ backgroundColor: club.primaryColor }}
                >
                  {club.shortName}
                </span>
              </div>
            ) : (
              <svg
                viewBox="0 0 180 180"
                className="h-36 w-36 drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)]"
                role="img"
                aria-label={`Ảnh cầu thủ ${user.nickname}`}
              >
                <defs>
                  <linearGradient
                    id={`shirt-${user.id}-${style.id}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={club.primaryColor} />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                </defs>
                <circle
                  cx="90"
                  cy="86"
                  r="72"
                  fill="rgba(255,255,255,0.04)"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.5"
                />
                <path
                  d="M28 164 C32 124, 56 112, 90 112 C124 112, 148 124, 152 164 Z"
                  fill={`url(#shirt-${user.id}-${style.id})`}
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="2"
                />
                <path
                  d="M72 112 L90 128 L108 112"
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <text
                  x="90"
                  y="152"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="24"
                  fontWeight="900"
                  opacity="0.92"
                >
                  {user.jerseyNumber}
                </text>
                <circle
                  cx="90"
                  cy="68"
                  r="30"
                  fill="#e2b89b"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2"
                />
                <path
                  d="M61 62 C62 38, 118 38, 119 62 C110 49, 70 49, 61 62 Z"
                  fill="#1e293b"
                />
                <text
                  x="90"
                  y="75"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="16"
                  fontWeight="800"
                  opacity="0.45"
                >
                  {getInitials(user.fullName)}
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* Player Identity */}
        <div className={`relative mt-1 border-y ${style.dividerColor} py-2 text-center`}>
          <div className="truncate text-lg font-black uppercase tracking-wide text-white">
            {user.nickname || user.fullName}
          </div>
          <div className="mt-0.5 flex items-center justify-center gap-2 text-[11px] text-slate-300">
            <span>{user.fullName}</span>
            <span>·</span>
            <span className="truncate font-semibold text-emerald-400">
              {club.name}
            </span>
          </div>
        </div>

        {/* 6 Core Stats Grid */}
        <div className="relative mt-3 grid grid-cols-2 gap-x-5 gap-y-1.5 px-2">
          {statRows.map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between border-b border-white/10 pb-1 text-sm"
            >
              <div className="flex items-baseline gap-1.5">
                <span className={`text-base font-black ${style.accentText}`}>
                  {row.value}
                </span>
                <span className="text-[11px] font-bold tracking-wider text-slate-300">
                  {row.key}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">{row.label}</span>
            </div>
          ))}
        </div>

        {/* Unlocked Badges & Season Summary */}
        <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {badgeItems.length > 0 ? (
              badgeItems.map((badge) => (
                <span
                  key={badge.code}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.badgeBg}`}
                >
                  <Award className="h-3 w-3" />
                  {badge.title}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-300">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                Tân binh sân 7
              </span>
            )}
          </div>
          <div className="text-[10px] font-semibold text-slate-400">
            {stats.matchesPlayed} trận · {stats.goals}G/{stats.assists}A
          </div>
        </div>
      </div>
    </div>
  );
}
