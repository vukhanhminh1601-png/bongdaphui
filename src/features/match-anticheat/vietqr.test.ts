import { describe, expect, it } from "vitest";
import {
  buildVietQrUrl,
  calculateMatchFeeSplit,
  normalizeTransferText,
} from "@/features/match-anticheat/vietqr";

describe("Post-Match Fee Split & VietQR Engine", () => {
  it("splits 3-4-5 kèo accurately after match result (seed scenario: 800k, home wins 3-2)", () => {
    const res = calculateMatchFeeSplit({
      totalPitchFee: 800_000,
      costSplit: "3-4-5",
      homeScore: 3,
      awayScore: 2,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });

    expect(res.homeFeeDue).toBe(300_000);
    expect(res.awayFeeDue).toBe(500_000);
    expect(res.homePerPlayer).toBe(45_000); // ceil(300000/7 to 5000)
    expect(res.awayPerPlayer).toBe(75_000); // ceil(500000/7 to 5000)
    expect(res.homeFundSurplus).toBe(15_000); // 315k - 300k
    expect(res.awayFundSurplus).toBe(25_000); // 525k - 500k
  });

  it("handles 60-40, 70-30, 50-50, WATER, and draws", () => {
    const split7030 = calculateMatchFeeSplit({
      totalPitchFee: 1_000_000,
      costSplit: "70-30",
      homeScore: 1,
      awayScore: 4,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(split7030.homeFeeDue).toBe(700_000);
    expect(split7030.awayFeeDue).toBe(300_000);

    const draw6040 = calculateMatchFeeSplit({
      totalPitchFee: 800_000,
      costSplit: "60-40",
      homeScore: 2,
      awayScore: 2,
      homeGoingCount: 8,
      awayGoingCount: 8,
    });
    expect(draw6040.homeFeeDue).toBe(400_000);
    expect(draw6040.awayFeeDue).toBe(400_000);
    expect(draw6040.homePerPlayer).toBe(50_000);

    const water = calculateMatchFeeSplit({
      totalPitchFee: 210_000,
      costSplit: "WATER",
      homeScore: 5,
      awayScore: 2,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(water.homeFeeDue).toBe(0);
    expect(water.homePerPlayer).toBe(0);
    expect(water.awayFeeDue).toBe(210_000);
    expect(water.awayPerPlayer).toBe(30_000);
  });

  it("handles 80-20, 2-3-4, WINNER_FREE, and HOST_PAYS splits", () => {
    const split8020 = calculateMatchFeeSplit({
      totalPitchFee: 1_000_000,
      costSplit: "80-20",
      homeScore: 3,
      awayScore: 1,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(split8020.homeFeeDue).toBe(200_000);
    expect(split8020.awayFeeDue).toBe(800_000);

    const split234 = calculateMatchFeeSplit({
      totalPitchFee: 600_000,
      costSplit: "2-3-4",
      homeScore: 4,
      awayScore: 2,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(split234.homeFeeDue).toBe(200_000);
    expect(split234.awayFeeDue).toBe(400_000);

    const draw234 = calculateMatchFeeSplit({
      totalPitchFee: 600_000,
      costSplit: "2-3-4",
      homeScore: 2,
      awayScore: 2,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(draw234.homeFeeDue).toBe(300_000);
    expect(draw234.awayFeeDue).toBe(300_000);

    const winnerFree = calculateMatchFeeSplit({
      totalPitchFee: 850_000,
      costSplit: "WINNER_FREE",
      homeScore: 1,
      awayScore: 3,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(winnerFree.homeFeeDue).toBe(850_000);
    expect(winnerFree.awayFeeDue).toBe(0);

    const hostPaysDraw = calculateMatchFeeSplit({
      totalPitchFee: 800_000,
      costSplit: "HOST_PAYS",
      homeScore: 2,
      awayScore: 2,
      homeGoingCount: 7,
      awayGoingCount: 7,
    });
    expect(hostPaysDraw.homeFeeDue).toBe(800_000);
    expect(hostPaysDraw.awayFeeDue).toBe(0);
  });

  it("normalizes Vietnamese diacritics and generates a valid img.vietqr.io URL", () => {
    expect(normalizeTransferText("Đức Nhện - Tiền sân 7A")).toBe(
      "Duc Nhen - Tien san 7A"
    );

    const url = buildVietQrUrl({
      bankBin: "970422",
      accountNo: "0912000104",
      accountName: "Hoàng Anh Tuấn",
      amount: 45_000,
      description: "Tuấn Nhạc Trưởng - Trận Cầu Giấy",
    });

    expect(url).toContain("https://img.vietqr.io/image/970422-0912000104-compact2.png?");
    expect(url).toContain("amount=45000");
    expect(url).toContain("accountName=HOANG+ANH+TUAN");
    expect(url).toContain("addInfo=Tuan+Nhac+Truong+-+Tran+Cau+Giay");
  });
});
