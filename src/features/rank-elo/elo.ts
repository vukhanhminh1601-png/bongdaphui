import type { MatchType, RankTier } from "@/shared/types";

export const DEFAULT_CLUB_ELO = 1000;

export interface RankTierMeta {
  tier: RankTier;
  label: string;
  minElo: number;
  maxElo: number | null;
  index: number;
}

export const RANK_TIERS: readonly RankTierMeta[] = [
  { tier: "BRONZE", label: "Đồng", minElo: 0, maxElo: 999, index: 0 },
  { tier: "SILVER", label: "Bạc", minElo: 1000, maxElo: 1299, index: 1 },
  { tier: "GOLD", label: "Vàng", minElo: 1300, maxElo: 1599, index: 2 },
  { tier: "PLATINUM", label: "Bạch Kim", minElo: 1600, maxElo: 1899, index: 3 },
  { tier: "DIAMOND", label: "Kim Cương", minElo: 1900, maxElo: 2199, index: 4 },
  { tier: "MASTER", label: "Cao Thủ", minElo: 2200, maxElo: null, index: 5 },
] as const;

const MATCH_MULTIPLIER: Record<MatchType, number> = {
  FRIENDLY: 1.0,
  TOURNAMENT: 1.5,
};

type MatchOutcome = "WIN" | "DRAW" | "LOSS";

const ELO_DELTA_TABLE: Record<"SAME" | "HIGHER_OPP" | "LOWER_OPP", Record<MatchOutcome, number>> = {
  SAME: { WIN: 20, DRAW: 2, LOSS: -15 },
  HIGHER_OPP: { WIN: 30, DRAW: 8, LOSS: -8 },
  LOWER_OPP: { WIN: 10, DRAW: -5, LOSS: -25 },
};

/** Resolve a club's RankTier from its Elo points. */
export function getRankTier(eloPoints: number): RankTier {
  const safeElo = Math.max(0, Math.floor(eloPoints));
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (safeElo >= RANK_TIERS[i].minElo) {
      return RANK_TIERS[i].tier;
    }
  }
  return "BRONZE";
}

/** Look up Vietnamese label, Elo bounds, and tier order index for a RankTier. */
export function getRankTierMeta(tier: RankTier): RankTierMeta {
  const found = RANK_TIERS.find((item) => item.tier === tier);
  if (!found) {
    throw new Error(`Unknown rank tier: ${tier}`);
  }
  return found;
}

export interface CalculateMatchEloInput {
  homeElo: number;
  awayElo: number;
  homeScore: number;
  awayScore: number;
  matchType: MatchType;
  isRanked: boolean;
}

export interface ClubEloOutcome {
  eloBefore: number;
  eloChange: number;
  eloAfter: number;
  tierBefore: RankTier;
  tierAfter: RankTier;
  reason: string;
}

export interface CalculateMatchEloResult {
  isRanked: boolean;
  home: ClubEloOutcome;
  away: ClubEloOutcome;
}

function computeClubOutcome(
  clubElo: number,
  opponentElo: number,
  outcome: MatchOutcome,
  matchType: MatchType
): ClubEloOutcome {
  const safeBefore = Math.max(0, Math.round(clubElo));
  const tierBefore = getRankTier(safeBefore);
  const opponentTier = getRankTier(Math.max(0, Math.round(opponentElo)));

  const tierDiff = getRankTierMeta(tierBefore).index - getRankTierMeta(opponentTier).index;
  const matchupKey =
    tierDiff === 0 ? "SAME" : tierDiff <= -1 ? "HIGHER_OPP" : "LOWER_OPP";

  const baseDelta = ELO_DELTA_TABLE[matchupKey][outcome];
  const multiplier = MATCH_MULTIPLIER[matchType];
  const eloChange = Math.round(baseDelta * multiplier);
  const eloAfter = Math.max(0, safeBefore + eloChange);
  const tierAfter = getRankTier(eloAfter);

  const matchupDesc =
    matchupKey === "SAME"
      ? "same tier"
      : matchupKey === "HIGHER_OPP"
        ? "higher tier"
        : "lower tier";

  return {
    eloBefore: safeBefore,
    eloChange,
    eloAfter,
    tierBefore,
    tierAfter,
    reason: `MATCH_${outcome} (vs ${matchupDesc}, x${multiplier.toFixed(1)})`,
  };
}

/** Calculate Elo updates for both clubs after a match using tier comparison and match type multiplier. */
export function calculateMatchElo(
  input: CalculateMatchEloInput
): CalculateMatchEloResult {
  const homeSafe = Math.max(0, Math.round(input.homeElo));
  const awaySafe = Math.max(0, Math.round(input.awayElo));
  const homeTier = getRankTier(homeSafe);
  const awayTier = getRankTier(awaySafe);

  if (!input.isRanked) {
    return {
      isRanked: false,
      home: {
        eloBefore: homeSafe,
        eloChange: 0,
        eloAfter: homeSafe,
        tierBefore: homeTier,
        tierAfter: homeTier,
        reason: "UNRANKED_MATCH",
      },
      away: {
        eloBefore: awaySafe,
        eloChange: 0,
        eloAfter: awaySafe,
        tierBefore: awayTier,
        tierAfter: awayTier,
        reason: "UNRANKED_MATCH",
      },
    };
  }

  const homeOutcome: MatchOutcome =
    input.homeScore > input.awayScore
      ? "WIN"
      : input.homeScore < input.awayScore
        ? "LOSS"
        : "DRAW";
  const awayOutcome: MatchOutcome =
    homeOutcome === "WIN" ? "LOSS" : homeOutcome === "LOSS" ? "WIN" : "DRAW";

  return {
    isRanked: true,
    home: computeClubOutcome(homeSafe, awaySafe, homeOutcome, input.matchType),
    away: computeClubOutcome(awaySafe, homeSafe, awayOutcome, input.matchType),
  };
}

/** Soft-reset / compress club Elo toward the 1,000-point anchor at the start of a new 3-month season. */
export function compressSeasonElo(
  currentElo: number,
  anchor = DEFAULT_CLUB_ELO,
  retentionFactor = 0.5
): number {
  const safeRetention = Math.min(1, Math.max(0, retentionFactor));
  const compressed = anchor + (currentElo - anchor) * safeRetention;
  return Math.max(0, Math.round(compressed));
}
