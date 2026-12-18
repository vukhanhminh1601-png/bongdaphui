import type {
  BadgeCode,
  PlayerPosition,
  SixPlayerStats,
  VoteType,
} from "@/shared/types";

export const STAT_MIN = 40;
export const STAT_MAX = 99;

/** Clamp any player stat or OVR score strictly within [40, 99]. */
export function clampStat(value: number): number {
  return Math.min(STAT_MAX, Math.max(STAT_MIN, Math.round(value)));
}

export interface RecentMatchPerformance {
  result: "WIN" | "DRAW" | "LOSS";
  isMvp: boolean;
}

export interface PlayerStatsCalculationInput {
  position: PlayerPosition;
  matchesPlayed: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  recentMatches: RecentMatchPerformance[];
  attendedOnTimeCount: number;
  totalGoingCount: number;
  lateCancelCount: number;
  fairPlayAvg: number; // 1.0 - 5.0
  skillTagsReceived: number;
  winsAgainstHigherTier: number;
  tournamentWins: number;
  tournamentMvpCount: number;
}

/** Calculate all 6 FIFA-style core stats (ATT, FRM, ATTN, FAIR, IMP, CLU) bounded to 40-99. */
export function calculateSixStats(
  input: PlayerStatsCalculationInput
): SixPlayerStats {
  // 1. ATT: goals & assists per match (0 -> 50, 1.0 -> 75, >=2.0 -> 99)
  const att =
    input.matchesPlayed <= 0
      ? 55
      : clampStat(
          50 +
            Math.min(
              2.0,
              (input.goals + 0.6 * input.assists) / input.matchesPlayed
            ) *
              24.5
        );

  // 2. FRM: win rate & MVP awards across the last 5 matches
  const lastFive = input.recentMatches.slice(0, 5);
  let frm = 60;
  if (lastFive.length > 0) {
    const rawScore = lastFive.reduce((sum, match) => {
      const base =
        match.result === "WIN" ? 10 : match.result === "DRAW" ? 5 : 1;
      return sum + base + (match.isMvp ? 5 : 0);
    }, 0);
    const maxPossible = lastFive.length * 15;
    frm = clampStat(40 + (rawScore / maxPossible) * 59);
  }

  // 3. ATTN: attendance reliability minus late cancellations
  const attendanceRatio =
    input.totalGoingCount <= 0
      ? 0.55
      : Math.min(1, Math.max(0, input.attendedOnTimeCount / input.totalGoingCount));
  const attn = clampStat(
    50 + attendanceRatio * 49 - input.lateCancelCount * 8
  );

  // 4. FAIR: opponent fair-play rating (1.0 - 5.0 -> 40 - 99)
  const clampedFairAvg = Math.min(5, Math.max(1, input.fairPlayAvg));
  const fair = clampStat(40 + ((clampedFairAvg - 1) / 4) * 59);

  // 5. IMP: matches played, clean sheets (higher weight for GK/CB), and skill tags
  const isDefensive = input.position === "GK" || input.position === "CB";
  const cleanSheetBonus = input.cleanSheets * (isDefensive ? 4 : 1.5);
  const imp = clampStat(
    45 +
      Math.min(25, input.matchesPlayed * 1.5) +
      Math.min(18, cleanSheetBonus) +
      Math.min(15, input.skillTagsReceived * 1.5)
  );

  // 6. CLU: wins against higher-ranked clubs + official tournament wins/MVPs
  const clu = clampStat(
    50 +
      input.winsAgainstHigherTier * 8 +
      input.tournamentWins * 6 +
      input.tournamentMvpCount * 10
  );

  return { att, frm, attn, fair, imp, clu };
}

const POSITION_OVR_WEIGHTS: Record<
  PlayerPosition,
  Record<keyof SixPlayerStats, number>
> = {
  ST: { att: 0.35, frm: 0.2, clu: 0.2, imp: 0.1, attn: 0.08, fair: 0.07 },
  W: { att: 0.3, frm: 0.2, imp: 0.18, clu: 0.15, attn: 0.09, fair: 0.08 },
  CM: { imp: 0.25, att: 0.2, frm: 0.2, clu: 0.15, attn: 0.1, fair: 0.1 },
  CB: { imp: 0.3, fair: 0.18, attn: 0.17, clu: 0.15, frm: 0.12, att: 0.08 },
  GK: { imp: 0.35, fair: 0.18, attn: 0.17, clu: 0.15, frm: 0.12, att: 0.03 },
};

/** Compute position-weighted OVR score (40-99) from a player's 6 core stats. */
export function calculateOvr(
  position: PlayerPosition,
  stats: SixPlayerStats
): number {
  const weights = POSITION_OVR_WEIGHTS[position];
  const weightedSum =
    stats.att * weights.att +
    stats.frm * weights.frm +
    stats.attn * weights.attn +
    stats.fair * weights.fair +
    stats.imp * weights.imp +
    stats.clu * weights.clu;
  return clampStat(weightedSum);
}

export interface BadgeDefinition {
  code: BadgeCode;
  voteType: Exclude<VoteType, "MVP">;
  title: string;
  description: string;
}

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  {
    code: "MAY_CHAY",
    voteType: "TAG_MAY_CHAY",
    title: "Máy Chạy",
    description: "Lên công về thủ không biết mệt suốt 90 phút sân 7.",
  },
  {
    code: "TUONG_THEP",
    voteType: "TAG_TUONG_THEP",
    title: "Tường Thép",
    description: "Chốt chặn tin cậy, đọc tình huống và cắt bóng chuẩn xác.",
  },
  {
    code: "VUA_KIEN_TAO",
    voteType: "TAG_VUA_KIEN_TAO",
    title: "Vua Kiến Tạo",
    description: "Những đường chọc khe dọn cỗ xé toang hàng thủ đối phương.",
  },
  {
    code: "SAT_THU",
    voteType: "TAG_SAT_THU",
    title: "Sát Thủ Vòng Cấm",
    description: "Chạm bóng là có bàn thắng, lạnh lùng trong mọi pha dứt điểm.",
  },
  {
    code: "NGUOI_NHEN",
    voteType: "TAG_NGUOI_NHEN",
    title: "Người Nhện",
    description: "Phản xạ xuất thần, hóa giải những cú sút cận thành.",
  },
  {
    code: "NHAC_TRUONG",
    voteType: "TAG_NHAC_TRUONG",
    title: "Nhạc Trưởng",
    description: "Giữ nhịp trận đấu và điều phối bóng bằng nhãn quan chiến thuật.",
  },
] as const;

export const DEFAULT_BADGE_UNLOCK_THRESHOLD = 3;

/** Return badge codes unlocked once teammate skill tags reach the threshold. */
export function evaluateUnlockedBadges(
  tagCounts: Partial<Record<Exclude<VoteType, "MVP">, number>>,
  unlockThreshold = DEFAULT_BADGE_UNLOCK_THRESHOLD
): BadgeCode[] {
  return BADGE_CATALOG.filter(
    (badge) => (tagCounts[badge.voteType] ?? 0) >= unlockThreshold
  ).map((badge) => badge.code);
}
