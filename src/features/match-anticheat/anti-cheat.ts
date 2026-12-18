import type { MatchStatus, VoteType } from "@/shared/types";

export const MIN_GOING_PLAYERS_PER_CLUB = 7;
export const MAX_RANKED_MATCHES_PER_PAIR_PER_MONTH = 2;
export const LATE_CANCEL_WINDOW_HOURS = 6;
export const LATE_CANCEL_ELO_PENALTY = -25;
export const LATE_CANCEL_BANNER_DAYS = 14;
export const AUTO_CONFIRM_HOURS = 24;
export const GUEST_DEFAULT_FAIR_PENALTY = -15;
export const GUEST_DEFAULT_ATTN_PENALTY = -10;
export const GUEST_DEFAULT_BAN_DAYS = 30;

export type RankedViolationCode =
  | "HOME_UNDER_7_PLAYERS"
  | "AWAY_UNDER_7_PLAYERS"
  | "DUPLICATE_PLAYER_BOTH_TEAMS"
  | "MONTHLY_PAIR_LIMIT_EXCEEDED";

export interface PreviousMatchRecord {
  homeClubId: string;
  awayClubId: string;
  kickoffTime: Date | string;
  isRanked: boolean;
  status: MatchStatus;
}

export interface EvaluateRankedEligibilityInput {
  homeClubId: string;
  awayClubId: string;
  kickoffTime: Date | string;
  homeGoingUserIds: string[];
  awayGoingUserIds: string[];
  previousRankedMatches: PreviousMatchRecord[];
}

export interface EvaluateRankedEligibilityResult {
  isRanked: boolean;
  violations: RankedViolationCode[];
  overlappingUserIds: string[];
  homeGoingCount: number;
  awayGoingCount: number;
  monthlyPairMatchCount: number;
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Format YYYY-MM in Vietnam local time (UTC+7) so month boundaries align with local fixtures. */
function getVietnamYearMonth(value: Date | string): string {
  const shifted = new Date(toDate(value).getTime() + VN_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function isSameClubPair(
  a1: string,
  a2: string,
  b1: string,
  b2: string
): boolean {
  return (a1 === b1 && a2 === b2) || (a1 === b2 && a2 === b1);
}

/** Enforce hard rules #1 (>= 7 GOING per team, no duplicate player) and #2 (max 2 ranked matches/month per pair). */
export function evaluateRankedEligibility(
  input: EvaluateRankedEligibilityInput
): EvaluateRankedEligibilityResult {
  const homeSet = new Set(input.homeGoingUserIds);
  const awaySet = new Set(input.awayGoingUserIds);

  const overlappingUserIds: string[] = [];
  for (const userId of homeSet) {
    if (awaySet.has(userId)) {
      overlappingUserIds.push(userId);
    }
  }

  const targetMonth = getVietnamYearMonth(input.kickoffTime);
  const monthlyPairMatchCount = input.previousRankedMatches.filter((m) => {
    if (!m.isRanked || m.status !== "CONFIRMED") {
      return false;
    }
    if (!isSameClubPair(m.homeClubId, m.awayClubId, input.homeClubId, input.awayClubId)) {
      return false;
    }
    return getVietnamYearMonth(m.kickoffTime) === targetMonth;
  }).length;

  const violations: RankedViolationCode[] = [];
  if (homeSet.size < MIN_GOING_PLAYERS_PER_CLUB) {
    violations.push("HOME_UNDER_7_PLAYERS");
  }
  if (awaySet.size < MIN_GOING_PLAYERS_PER_CLUB) {
    violations.push("AWAY_UNDER_7_PLAYERS");
  }
  if (overlappingUserIds.length > 0) {
    violations.push("DUPLICATE_PLAYER_BOTH_TEAMS");
  }
  if (monthlyPairMatchCount >= MAX_RANKED_MATCHES_PER_PAIR_PER_MONTH) {
    violations.push("MONTHLY_PAIR_LIMIT_EXCEEDED");
  }

  return {
    isRanked: violations.length === 0,
    violations,
    overlappingUserIds,
    homeGoingCount: homeSet.size,
    awayGoingCount: awaySet.size,
    monthlyPairMatchCount,
  };
}

export interface EvaluateLateCancellationInput {
  kickoffTime: Date | string;
  cancelledAt: Date | string;
  cancellingClubElo: number;
}

export interface EvaluateLateCancellationResult {
  isLateCancel: boolean;
  hoursBeforeKickoff: number;
  eloPenalty: number;
  eloAfter: number;
  lateCancelUntil: Date | null;
  reason: "LATE_CANCEL_PENALTY" | "CANCEL_WITHIN_GRACE_PERIOD";
}

/** Enforce hard rule #3: cancelling within 6 hours before kickoff deducts 25 Elo and sets a 14-day red warning. */
export function evaluateLateCancellation(
  input: EvaluateLateCancellationInput
): EvaluateLateCancellationResult {
  const kickoff = toDate(input.kickoffTime);
  const cancelledAt = toDate(input.cancelledAt);
  const hoursBeforeKickoff =
    (kickoff.getTime() - cancelledAt.getTime()) / (60 * 60 * 1000);
  const safeElo = Math.max(0, Math.round(input.cancellingClubElo));

  if (hoursBeforeKickoff <= LATE_CANCEL_WINDOW_HOURS) {
    const lateCancelUntil = new Date(
      cancelledAt.getTime() + LATE_CANCEL_BANNER_DAYS * 24 * 60 * 60 * 1000
    );
    return {
      isLateCancel: true,
      hoursBeforeKickoff,
      eloPenalty: LATE_CANCEL_ELO_PENALTY,
      eloAfter: Math.max(0, safeElo + LATE_CANCEL_ELO_PENALTY),
      lateCancelUntil,
      reason: "LATE_CANCEL_PENALTY",
    };
  }

  return {
    isLateCancel: false,
    hoursBeforeKickoff,
    eloPenalty: 0,
    eloAfter: safeElo,
    lateCancelUntil: null,
    reason: "CANCEL_WITHIN_GRACE_PERIOD",
  };
}

/** Check whether a club currently has an active late-cancellation red warning badge. */
export function isClubUnderLateCancelWarning(
  lateCancelUntil: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!lateCancelUntil) {
    return false;
  }
  return toDate(lateCancelUntil).getTime() > now.getTime();
}

/** Compute the 24-hour auto-confirmation deadline after the host captain submits the score. */
export function computeAutoConfirmDeadline(submittedAt: Date | string): Date {
  const base = toDate(submittedAt);
  return new Date(base.getTime() + AUTO_CONFIRM_HOURS * 60 * 60 * 1000);
}

/** Determine whether a pending match should be auto-confirmed after 24 hours. */
export function shouldAutoConfirmMatch(
  match: {
    status: MatchStatus;
    confirmedByAway: boolean;
    autoConfirmAt: Date | string | null;
  },
  now: Date = new Date()
): boolean {
  if (match.status !== "PENDING_CONFIRM" || match.confirmedByAway) {
    return false;
  }
  if (!match.autoConfirmAt) {
    return false;
  }
  return toDate(match.autoConfirmAt).getTime() <= now.getTime();
}

export interface ValidateMatchVoteInput {
  voterId: string;
  targetUserId: string;
  voteType: VoteType;
  existingVotes: Array<{ voterId: string; voteType: VoteType }>;
  attendingUserIds: string[];
}

export type VoteRejectionReason =
  | "SELF_VOTE_NOT_ALLOWED"
  | "PLAYER_NOT_IN_MATCH"
  | "DUPLICATE_VOTE_TYPE";

export interface ValidateMatchVoteResult {
  valid: boolean;
  reason?: VoteRejectionReason;
}

/** Validate post-match MVP and skill tag votes (no self-vote, must attend match, unique per vote type). */
export function validateMatchVote(
  input: ValidateMatchVoteInput
): ValidateMatchVoteResult {
  if (input.voterId === input.targetUserId) {
    return { valid: false, reason: "SELF_VOTE_NOT_ALLOWED" };
  }

  const attending = new Set(input.attendingUserIds);
  if (!attending.has(input.voterId) || !attending.has(input.targetUserId)) {
    return { valid: false, reason: "PLAYER_NOT_IN_MATCH" };
  }

  const duplicate = input.existingVotes.some(
    (v) => v.voterId === input.voterId && v.voteType === input.voteType
  );
  if (duplicate) {
    return { valid: false, reason: "DUPLICATE_VOTE_TYPE" };
  }

  return { valid: true };
}

export interface EvaluateGuestPaymentDefaultInput {
  currentFair: number;
  currentAttn: number;
  unpaidAmount: number;
  reportedAt?: Date | string;
}

export interface EvaluateGuestPaymentDefaultResult {
  fairAfter: number;
  attnAfter: number;
  debtAdded: number;
  guestBanUntil: Date;
  reason: "GUEST_PAYMENT_DEFAULT";
}

/** Penalize a guest player who bailed without paying pitch fees: -15 FAIR, -10 ATTN, 30-day guest ban. */
export function evaluateGuestPaymentDefault(
  input: EvaluateGuestPaymentDefaultInput
): EvaluateGuestPaymentDefaultResult {
  const reportedAt = input.reportedAt ? toDate(input.reportedAt) : new Date();
  const fairAfter = Math.max(40, Math.round(input.currentFair + GUEST_DEFAULT_FAIR_PENALTY));
  const attnAfter = Math.max(40, Math.round(input.currentAttn + GUEST_DEFAULT_ATTN_PENALTY));
  const guestBanUntil = new Date(
    reportedAt.getTime() + GUEST_DEFAULT_BAN_DAYS * 24 * 60 * 60 * 1000
  );

  return {
    fairAfter,
    attnAfter,
    debtAdded: Math.max(0, Math.round(input.unpaidAmount)),
    guestBanUntil,
    reason: "GUEST_PAYMENT_DEFAULT",
  };
}

/** Block guest players with unpaid pitch debts or active guest bans from claiming new guest slots. */
export function canUserClaimGuestSlot(
  user: {
    unpaidDebtAmount: number;
    guestBanUntil: Date | string | null;
  },
  now: Date = new Date()
): { allowed: boolean; reason?: "UNPAID_DEBT" | "GUEST_BAN_ACTIVE" } {
  if (user.unpaidDebtAmount > 0) {
    return { allowed: false, reason: "UNPAID_DEBT" };
  }
  if (user.guestBanUntil && toDate(user.guestBanUntil).getTime() > now.getTime()) {
    return { allowed: false, reason: "GUEST_BAN_ACTIVE" };
  }
  return { allowed: true };
}
