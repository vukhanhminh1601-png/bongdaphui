import { describe, expect, it } from "vitest";
import {
  canUserClaimGuestSlot,
  computeAutoConfirmDeadline,
  evaluateGuestPaymentDefault,
  evaluateLateCancellation,
  evaluateRankedEligibility,
  isClubUnderLateCancelWarning,
  shouldAutoConfirmMatch,
  validateMatchVote,
} from "@/features/match-anticheat/anti-cheat";

const makeUsers = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}`);

describe("Anti-Cheat Engine", () => {
  it("Rule 1: requires >= 7 unique GOING players per team and rejects players attending both teams", () => {
    const valid = evaluateRankedEligibility({
      homeClubId: "club-a",
      awayClubId: "club-b",
      kickoffTime: "2026-12-20T19:00:00+07:00",
      homeGoingUserIds: makeUsers("h", 7),
      awayGoingUserIds: makeUsers("a", 7),
      previousRankedMatches: [],
    });
    expect(valid.isRanked).toBe(true);
    expect(valid.violations).toEqual([]);

    const underSeven = evaluateRankedEligibility({
      homeClubId: "club-a",
      awayClubId: "club-b",
      kickoffTime: "2026-12-20T19:00:00+07:00",
      homeGoingUserIds: ["h-1", "h-2", "h-3", "h-4", "h-5", "h-6", "h-6"], // 6 unique
      awayGoingUserIds: makeUsers("a", 7),
      previousRankedMatches: [],
    });
    expect(underSeven.isRanked).toBe(false);
    expect(underSeven.violations).toContain("HOME_UNDER_7_PLAYERS");

    const sharedPlayer = evaluateRankedEligibility({
      homeClubId: "club-a",
      awayClubId: "club-b",
      kickoffTime: "2026-12-20T19:00:00+07:00",
      homeGoingUserIds: [...makeUsers("h", 6), "multi-club-player"],
      awayGoingUserIds: [...makeUsers("a", 6), "multi-club-player"],
      previousRankedMatches: [],
    });
    expect(sharedPlayer.isRanked).toBe(false);
    expect(sharedPlayer.violations).toContain("DUPLICATE_PLAYER_BOTH_TEAMS");
    expect(sharedPlayer.overlappingUserIds).toEqual(["multi-club-player"]);
  });

  it("Rule 2: limits ranked matches between the same 2 clubs to max 2 per Vietnam calendar month", () => {
    const previous = [
      {
        homeClubId: "club-a",
        awayClubId: "club-b",
        kickoffTime: "2026-12-03T19:00:00+07:00",
        isRanked: true,
        status: "CONFIRMED" as const,
      },
      {
        homeClubId: "club-b", // reversed home/away
        awayClubId: "club-a",
        kickoffTime: "2026-12-12T19:00:00+07:00",
        isRanked: true,
        status: "CONFIRMED" as const,
      },
      {
        homeClubId: "club-a",
        awayClubId: "club-b",
        kickoffTime: "2026-11-28T19:00:00+07:00", // previous month ignored
        isRanked: true,
        status: "CONFIRMED" as const,
      },
    ];

    const thirdMatchInMonth = evaluateRankedEligibility({
      homeClubId: "club-a",
      awayClubId: "club-b",
      kickoffTime: "2026-12-22T19:00:00+07:00",
      homeGoingUserIds: makeUsers("h", 7),
      awayGoingUserIds: makeUsers("a", 7),
      previousRankedMatches: previous,
    });
    expect(thirdMatchInMonth.isRanked).toBe(false);
    expect(thirdMatchInMonth.monthlyPairMatchCount).toBe(2);
    expect(thirdMatchInMonth.violations).toContain("MONTHLY_PAIR_LIMIT_EXCEEDED");

    const nextMonthMatch = evaluateRankedEligibility({
      homeClubId: "club-a",
      awayClubId: "club-b",
      kickoffTime: "2027-01-02T19:00:00+07:00",
      homeGoingUserIds: makeUsers("h", 7),
      awayGoingUserIds: makeUsers("a", 7),
      previousRankedMatches: previous,
    });
    expect(nextMonthMatch.isRanked).toBe(true);
    expect(nextMonthMatch.monthlyPairMatchCount).toBe(0);
  });

  it("Rule 3: deducts -25 Elo and triggers 14-day warning when cancelling <= 6h before kickoff", () => {
    const late = evaluateLateCancellation({
      kickoffTime: "2026-12-20T19:00:00+07:00",
      cancelledAt: "2026-12-20T15:30:00+07:00", // 3.5h before
      cancellingClubElo: 1200,
    });
    expect(late.isLateCancel).toBe(true);
    expect(late.eloPenalty).toBe(-25);
    expect(late.eloAfter).toBe(1175);
    expect(late.lateCancelUntil).not.toBeNull();
    expect(
      isClubUnderLateCancelWarning(
        late.lateCancelUntil,
        new Date("2026-12-25T10:00:00+07:00")
      )
    ).toBe(true);
    expect(
      isClubUnderLateCancelWarning(
        late.lateCancelUntil,
        new Date("2027-01-05T10:00:00+07:00")
      )
    ).toBe(false);

    const early = evaluateLateCancellation({
      kickoffTime: "2026-12-20T19:00:00+07:00",
      cancelledAt: "2026-12-20T12:00:00+07:00", // 7h before
      cancellingClubElo: 1200,
    });
    expect(early.isLateCancel).toBe(false);
    expect(early.eloPenalty).toBe(0);
    expect(early.eloAfter).toBe(1200);
    expect(early.lateCancelUntil).toBeNull();
  });

  it("handles 24h auto-confirm deadline and post-match vote validation", () => {
    const submitted = new Date("2026-12-15T21:00:00+07:00");
    const deadline = computeAutoConfirmDeadline(submitted);

    expect(
      shouldAutoConfirmMatch(
        { status: "PENDING_CONFIRM", confirmedByAway: false, autoConfirmAt: deadline },
        new Date("2026-12-16T20:59:00+07:00")
      )
    ).toBe(false);

    expect(
      shouldAutoConfirmMatch(
        { status: "PENDING_CONFIRM", confirmedByAway: false, autoConfirmAt: deadline },
        new Date("2026-12-16T21:00:00+07:00")
      )
    ).toBe(true);

    const attending = ["u1", "u2", "u3"];
    expect(
      validateMatchVote({
        voterId: "u1",
        targetUserId: "u1",
        voteType: "MVP",
        existingVotes: [],
        attendingUserIds: attending,
      })
    ).toEqual({ valid: false, reason: "SELF_VOTE_NOT_ALLOWED" });

    expect(
      validateMatchVote({
        voterId: "u1",
        targetUserId: "u2",
        voteType: "MVP",
        existingVotes: [{ voterId: "u1", voteType: "MVP" }],
        attendingUserIds: attending,
      })
    ).toEqual({ valid: false, reason: "DUPLICATE_VOTE_TYPE" });

    expect(
      validateMatchVote({
        voterId: "u1",
        targetUserId: "u3",
        voteType: "TAG_MAY_CHAY",
        existingVotes: [{ voterId: "u1", voteType: "MVP" }],
        attendingUserIds: attending,
      })
    ).toEqual({ valid: true });
  });

  it("penalizes guest payment default (-15 FAIR, -10 ATTN, 30-day ban) and blocks new claims", () => {
    const reportedAt = new Date("2026-12-18T21:00:00+07:00");
    const penalty = evaluateGuestPaymentDefault({
      currentFair: 88,
      currentAttn: 45,
      unpaidAmount: 50_000,
      reportedAt,
    });

    expect(penalty.fairAfter).toBe(73);
    expect(penalty.attnAfter).toBe(40); // clamped at 40
    expect(penalty.debtAdded).toBe(50_000);
    expect(penalty.reason).toBe("GUEST_PAYMENT_DEFAULT");

    expect(
      canUserClaimGuestSlot(
        {
          unpaidDebtAmount: penalty.debtAdded,
          guestBanUntil: penalty.guestBanUntil,
        },
        new Date("2026-12-20T10:00:00+07:00")
      )
    ).toEqual({ allowed: false, reason: "UNPAID_DEBT" });

    expect(
      canUserClaimGuestSlot(
        {
          unpaidDebtAmount: 0,
          guestBanUntil: penalty.guestBanUntil,
        },
        new Date("2026-12-20T10:00:00+07:00")
      )
    ).toEqual({ allowed: false, reason: "GUEST_BAN_ACTIVE" });

    expect(
      canUserClaimGuestSlot(
        {
          unpaidDebtAmount: 0,
          guestBanUntil: penalty.guestBanUntil,
        },
        new Date("2027-01-25T10:00:00+07:00")
      )
    ).toEqual({ allowed: true });
  });
});
