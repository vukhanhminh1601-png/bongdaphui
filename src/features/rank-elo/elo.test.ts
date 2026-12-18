import { describe, expect, it } from "vitest";
import {
  DEFAULT_CLUB_ELO,
  calculateMatchElo,
  compressSeasonElo,
  getRankTier,
} from "@/features/rank-elo/elo";

describe("Elo Engine", () => {
  it("maps Elo points to the 6 Vietnam Phui Rank tiers accurately", () => {
    expect(DEFAULT_CLUB_ELO).toBe(1000);
    expect(getRankTier(0)).toBe("BRONZE");
    expect(getRankTier(999)).toBe("BRONZE");
    expect(getRankTier(1000)).toBe("SILVER");
    expect(getRankTier(1299)).toBe("SILVER");
    expect(getRankTier(1300)).toBe("GOLD");
    expect(getRankTier(1599)).toBe("GOLD");
    expect(getRankTier(1600)).toBe("PLATINUM");
    expect(getRankTier(1899)).toBe("PLATINUM");
    expect(getRankTier(1900)).toBe("DIAMOND");
    expect(getRankTier(2199)).toBe("DIAMOND");
    expect(getRankTier(2200)).toBe("MASTER");
  });

  it("calculates friendly match Elo for same-tier teams (+20 win / -15 loss / +2 draw)", () => {
    const winRes = calculateMatchElo({
      homeElo: 1350,
      awayElo: 1420,
      homeScore: 4,
      awayScore: 2,
      matchType: "FRIENDLY",
      isRanked: true,
    });
    expect(winRes.home.eloChange).toBe(20);
    expect(winRes.home.eloAfter).toBe(1370);
    expect(winRes.away.eloChange).toBe(-15);
    expect(winRes.away.eloAfter).toBe(1405);

    const drawRes = calculateMatchElo({
      homeElo: 1350,
      awayElo: 1420,
      homeScore: 3,
      awayScore: 3,
      matchType: "FRIENDLY",
      isRanked: true,
    });
    expect(drawRes.home.eloChange).toBe(2);
    expect(drawRes.away.eloChange).toBe(2);
  });

  it("calculates upset & expected results across rank tiers (seed scenario: Gold 1350 vs Silver 1180)", () => {
    const goldBeatsSilver = calculateMatchElo({
      homeElo: 1350,
      awayElo: 1180,
      homeScore: 3,
      awayScore: 2,
      matchType: "FRIENDLY",
      isRanked: true,
    });
    expect(goldBeatsSilver.home.eloChange).toBe(10);
    expect(goldBeatsSilver.home.eloAfter).toBe(1360);
    expect(goldBeatsSilver.away.eloChange).toBe(-8);
    expect(goldBeatsSilver.away.eloAfter).toBe(1172);

    const silverUpsetsGold = calculateMatchElo({
      homeElo: 1180,
      awayElo: 1350,
      homeScore: 2,
      awayScore: 1,
      matchType: "FRIENDLY",
      isRanked: true,
    });
    expect(silverUpsetsGold.home.eloChange).toBe(30);
    expect(silverUpsetsGold.away.eloChange).toBe(-25);

    const silverDrawsGold = calculateMatchElo({
      homeElo: 1180,
      awayElo: 1350,
      homeScore: 2,
      awayScore: 2,
      matchType: "FRIENDLY",
      isRanked: true,
    });
    expect(silverDrawsGold.home.eloChange).toBe(8);
    expect(silverDrawsGold.away.eloChange).toBe(-5);
  });

  it("applies 1.5x multiplier for official tournament matches and 0 change when unranked", () => {
    const tourney = calculateMatchElo({
      homeElo: 1100,
      awayElo: 1350,
      homeScore: 2,
      awayScore: 0,
      matchType: "TOURNAMENT",
      isRanked: true,
    });
    expect(tourney.home.eloChange).toBe(45); // +30 * 1.5
    expect(tourney.away.eloChange).toBe(-37); // Math.round(-25 * 1.5) = -37 in JS

    const unranked = calculateMatchElo({
      homeElo: 1350,
      awayElo: 1180,
      homeScore: 5,
      awayScore: 0,
      matchType: "FRIENDLY",
      isRanked: false,
    });
    expect(unranked.home.eloChange).toBe(0);
    expect(unranked.away.eloChange).toBe(0);
    expect(unranked.home.reason).toBe("UNRANKED_MATCH");
  });

  it("clamps Elo floor at 0 and compresses Elo at 3-month season reset", () => {
    const floored = calculateMatchElo({
      homeElo: 10,
      awayElo: 1400,
      homeScore: 0,
      awayScore: 5,
      matchType: "TOURNAMENT",
      isRanked: true,
    });
    expect(floored.home.eloAfter).toBe(0);

    expect(compressSeasonElo(2200)).toBe(1600);
    expect(compressSeasonElo(1000)).toBe(1000);
    expect(compressSeasonElo(800)).toBe(900);
  });
});
