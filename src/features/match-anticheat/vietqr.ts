import type { CostSplitType } from "@/shared/types";

export interface CalculateMatchFeeSplitInput {
  totalPitchFee: number;
  costSplit: CostSplitType;
  homeScore: number;
  awayScore: number;
  homeGoingCount: number;
  awayGoingCount: number;
  roundUpUnit?: number;
}

export interface CalculateMatchFeeSplitResult {
  homeFeeDue: number;
  awayFeeDue: number;
  homePerPlayer: number;
  awayPerPlayer: number;
  homeFundSurplus: number;
  awayFundSurplus: number;
}

function getSplitRatios(
  costSplit: CostSplitType,
  homeScore: number,
  awayScore: number
): { homeRatio: number; awayRatio: number } {
  if (costSplit === "HOST_PAYS") {
    return { homeRatio: 1, awayRatio: 0 };
  }

  if (costSplit === "50-50" || homeScore === awayScore) {
    return { homeRatio: 0.5, awayRatio: 0.5 };
  }

  const homeWon = homeScore > awayScore;

  switch (costSplit) {
    case "60-40":
      return homeWon
        ? { homeRatio: 0.4, awayRatio: 0.6 }
        : { homeRatio: 0.6, awayRatio: 0.4 };
    case "70-30":
      return homeWon
        ? { homeRatio: 0.3, awayRatio: 0.7 }
        : { homeRatio: 0.7, awayRatio: 0.3 };
    case "80-20":
      return homeWon
        ? { homeRatio: 0.2, awayRatio: 0.8 }
        : { homeRatio: 0.8, awayRatio: 0.2 };
    case "3-4-5":
      return homeWon
        ? { homeRatio: 3 / 8, awayRatio: 5 / 8 }
        : { homeRatio: 5 / 8, awayRatio: 3 / 8 };
    case "2-3-4":
      return homeWon
        ? { homeRatio: 2 / 6, awayRatio: 4 / 6 }
        : { homeRatio: 4 / 6, awayRatio: 2 / 6 };
    case "WINNER_FREE":
    case "WATER":
      return homeWon
        ? { homeRatio: 0, awayRatio: 1 }
        : { homeRatio: 1, awayRatio: 0 };
  }
}

function computePerPlayerShare(
  clubFeeDue: number,
  goingCount: number,
  roundUpUnit: number
): { perPlayer: number; fundSurplus: number } {
  if (clubFeeDue <= 0 || goingCount <= 0) {
    return { perPlayer: 0, fundSurplus: 0 };
  }

  const rawShare = clubFeeDue / goingCount;
  const perPlayer =
    roundUpUnit > 1
      ? Math.ceil(rawShare / roundUpUnit) * roundUpUnit
      : Math.ceil(rawShare);

  const totalCollected = perPlayer * goingCount;
  return {
    perPlayer,
    fundSurplus: Math.max(0, totalCollected - clubFeeDue),
  };
}

/** Split post-match pitch fee by match result and cost-split rule, rounding per-player shares up to team fund. */
export function calculateMatchFeeSplit(
  input: CalculateMatchFeeSplitInput
): CalculateMatchFeeSplitResult {
  const safeTotal = Math.max(0, Math.round(input.totalPitchFee));
  const roundUpUnit = input.roundUpUnit ?? 5000;
  const { homeRatio, awayRatio } = getSplitRatios(
    input.costSplit,
    input.homeScore,
    input.awayScore
  );

  const homeFeeDue = Math.round(safeTotal * homeRatio);
  const awayFeeDue = safeTotal - homeFeeDue;

  const homeShare = computePerPlayerShare(
    homeFeeDue,
    input.homeGoingCount,
    roundUpUnit
  );
  const awayShare = computePerPlayerShare(
    awayFeeDue,
    input.awayGoingCount,
    roundUpUnit
  );

  return {
    homeFeeDue,
    awayFeeDue,
    homePerPlayer: homeShare.perPlayer,
    awayPerPlayer: awayShare.perPlayer,
    homeFundSurplus: homeShare.fundSurplus,
    awayFundSurplus: awayShare.fundSurplus,
  };
}

/** Remove Vietnamese diacritics and unsupported symbols for safe bank transfer descriptions. */
export function normalizeTransferText(text: string): string {
  return text
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface BuildVietQrUrlInput {
  bankBin: string;
  accountNo: string;
  accountName: string;
  amount: number;
  description: string;
  template?: "compact" | "compact2" | "qr_only" | "print";
}

/** Generate a VietQR Quick Link image URL pre-filled with amount and normalized transfer note. */
export function buildVietQrUrl(input: BuildVietQrUrlInput): string {
  const bankBin = input.bankBin.trim();
  const accountNo = input.accountNo.trim();
  if (!bankBin || !accountNo) {
    throw new Error("bankBin and accountNo are required to build a VietQR URL");
  }

  const template = input.template ?? "compact2";
  const safeAmount = Math.max(0, Math.round(input.amount));
  const cleanInfo = normalizeTransferText(input.description).slice(0, 50);
  const cleanName = normalizeTransferText(input.accountName).toUpperCase();

  const params = new URLSearchParams();
  if (safeAmount > 0) {
    params.set("amount", String(safeAmount));
  }
  if (cleanInfo) {
    params.set("addInfo", cleanInfo);
  }
  if (cleanName) {
    params.set("accountName", cleanName);
  }

  return `https://img.vietqr.io/image/${encodeURIComponent(bankBin)}-${encodeURIComponent(accountNo)}-${template}.png?${params.toString()}`;
}
