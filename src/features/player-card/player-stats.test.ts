import { describe, expect, it } from "vitest";
import {
  calculateOvr,
  calculateSixStats,
  clampStat,
  evaluateUnlockedBadges,
} from "@/features/player-card/player-stats";

describe("Player Card Stats & Badges Engine", () => {
  it("clamps all stats strictly within [40, 99]", () => {
    expect(clampStat(12)).toBe(40);
    expect(clampStat(120)).toBe(99);
    expect(clampStat(82.6)).toBe(83);
  });

  it("computes realistic 6 stats and position-weighted OVR within 40-99", () => {
    const strikerStats = calculateSixStats({
      position: "ST",
      matchesPlayed: 14,
      goals: 16,
      assists: 4,
      cleanSheets: 0,
      recentMatches: [
        { result: "WIN", isMvp: true },
        { result: "WIN", isMvp: false },
        { result: "WIN", isMvp: true },
        { result: "DRAW", isMvp: false },
        { result: "WIN", isMvp: false },
      ],
      attendedOnTimeCount: 14,
      totalGoingCount: 15,
      lateCancelCount: 0,
      fairPlayAvg: 4.8,
      skillTagsReceived: 7,
      winsAgainstHigherTier: 3,
      tournamentWins: 2,
      tournamentMvpCount: 1,
    });

    for (const val of Object.values(strikerStats)) {
      expect(val).toBeGreaterThanOrEqual(40);
      expect(val).toBeLessThanOrEqual(99);
    }

    expect(strikerStats.att).toBeGreaterThanOrEqual(80);
    const strikerOvr = calculateOvr("ST", strikerStats);
    expect(strikerOvr).toBeGreaterThanOrEqual(40);
    expect(strikerOvr).toBeLessThanOrEqual(99);

    const pureAttackerStats = {
      att: 92,
      frm: 84,
      attn: 80,
      fair: 78,
      imp: 62,
      clu: 85,
    };
    expect(calculateOvr("ST", pureAttackerStats)).toBeGreaterThan(
      calculateOvr("GK", pureAttackerStats)
    );
  });

  it("gives GK/CB higher IMP bonus from clean sheets and unlocks badges when tags >= 3", () => {
    const gkStats = calculateSixStats({
      position: "GK",
      matchesPlayed: 10,
      goals: 0,
      assists: 1,
      cleanSheets: 5,
      recentMatches: [{ result: "WIN", isMvp: true }],
      attendedOnTimeCount: 10,
      totalGoingCount: 10,
      lateCancelCount: 0,
      fairPlayAvg: 5.0,
      skillTagsReceived: 4,
      winsAgainstHigherTier: 1,
      tournamentWins: 0,
      tournamentMvpCount: 0,
    });

    const stSameCleanSheets = calculateSixStats({
      position: "ST",
      matchesPlayed: 10,
      goals: 0,
      assists: 1,
      cleanSheets: 5,
      recentMatches: [{ result: "WIN", isMvp: true }],
      attendedOnTimeCount: 10,
      totalGoingCount: 10,
      lateCancelCount: 0,
      fairPlayAvg: 5.0,
      skillTagsReceived: 4,
      winsAgainstHigherTier: 1,
      tournamentWins: 0,
      tournamentMvpCount: 0,
    });

    expect(gkStats.imp).toBeGreaterThan(stSameCleanSheets.imp);

    const badges = evaluateUnlockedBadges(
      {
        TAG_NGUOI_NHEN: 4,
        TAG_TUONG_THEP: 3,
        TAG_MAY_CHAY: 2,
      },
      3
    );
    expect(badges).toEqual(["TUONG_THEP", "NGUOI_NHEN"]);
  });
});
