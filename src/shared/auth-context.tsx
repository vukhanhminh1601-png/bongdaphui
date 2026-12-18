"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  canUserClaimGuestSlot,
  computeAutoConfirmDeadline,
  evaluateGuestPaymentDefault,
  evaluateLateCancellation,
  evaluateRankedEligibility,
  validateMatchVote,
} from "@/features/match-anticheat/anti-cheat";
import { calculateMatchElo, DEFAULT_CLUB_ELO, getRankTier } from "@/features/rank-elo/elo";
import { calculateOvr } from "@/features/player-card/player-stats";
import type {
  AppNotification,
  BookingPurpose,
  BookingRecord,
  CardStyleId,
  CostSplitType,
  DayType,
  GuestCalloutRecord,
  GuestPositionNeed,
  PitchPricingRuleRecord,
  PitchRecord,
  PitchType,
  RankTier,
  RsvpStatus,
  VenueRecord,
  VoteType,
} from "@/shared/types";
import { checkPitchAvailability } from "@/features/venues-booking/venues";
import { calculateMatchFeeSplit } from "@/features/match-anticheat/vietqr";
import {
  ACTIVE_SEASON_ID,
  INITIAL_ATTENDANCES,
  INITIAL_BOOKINGS,
  INITIAL_CLUBS,
  INITIAL_CLUB_MEMBERS,
  INITIAL_GUEST_CALLOUTS,
  INITIAL_MATCHES,
  INITIAL_MATCH_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PITCHES,
  INITIAL_PLAYER_STATS,
  INITIAL_PRICING_RULES,
  INITIAL_REVIEWS,
  INITIAL_USERS,
  INITIAL_VENUES,
  INITIAL_VOTES,
  type MockAttendance,
  type MockClub,
  type MockClubMember,
  type MockClubReview,
  type MockMatch,
  type MockMatchRequest,
  type MockPlayerStats,
  type MockUser,
  type MockVote,
} from "./mock-data";

const AUTH_STORAGE_KEY = "phui7_current_phone";
const AVATARS_STORAGE_KEY = "phui7_custom_avatars";
const CARD_STYLES_STORAGE_KEY = "phui7_card_styles";
const THEME_STORAGE_KEY = "phui7_theme";

function generateRandomOtpCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

interface CreateMatchRequestInput {
  hostClubId: string;
  venueName: string;
  district: string;
  kickoffTime: string;
  costSplit: CostSplitType;
  desiredTier: RankTier | null;
  estimatedPitchFee: number;
  bookingId?: string | null;
}

interface CreateBookingInput {
  pitchId: string;
  clubId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  bookingPurpose: BookingPurpose;
  totalPrice: number;
  costSplit?: CostSplitType;
  desiredTier?: RankTier | null;
  awayClubId?: string | null;
  externalOpponentName?: string;
}

interface CreateClubInput {
  name: string;
  shortName: string;
  district: string;
  bankBin: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
}

interface CreateGuestCalloutInput {
  clubId: string;
  matchId: string | null;
  venueName: string;
  district: string;
  kickoffTime: string;
  positionNeeded: GuestPositionNeed;
  slotsNeeded: number;
  feeContribution: number;
  note: string;
}

interface UpsertPricingRuleInput {
  pitchId: string;
  dayType: DayType;
  startTime: string;
  endTime: string;
  pricePerSlot: number;
  isExclusiveSlot: boolean;
}

interface ActionResult {
  ok: boolean;
  message: string;
  id?: string;
  matchId?: string;
}

interface AppStateContextValue {
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  users: MockUser[];
  clubs: MockClub[];
  clubMembers: MockClubMember[];
  playerStats: MockPlayerStats[];
  venues: VenueRecord[];
  pitches: PitchRecord[];
  pricingRules: PitchPricingRuleRecord[];
  bookings: BookingRecord[];
  matchRequests: MockMatchRequest[];
  matches: MockMatch[];
  attendances: MockAttendance[];
  votes: MockVote[];
  reviews: MockClubReview[];
  guestCallouts: GuestCalloutRecord[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  activePhoneAlert: AppNotification | null;
  customAvatars: Record<string, string>;
  cardStyleByUser: Record<string, CardStyleId>;
  currentUser: MockUser | null;
  userClubs: MockClub[];
  activeClub: MockClub | null;
  loginByPhone: (
    phone: string,
    options?: { displayName?: string; role?: "PLAYER" | "OWNER" }
  ) => ActionResult;
  logout: () => void;
  setActiveClubId: (clubId: string) => void;
  updateUserAvatar: (userId: string, dataUrl: string | null) => void;
  updateUserCardStyle: (userId: string, styleId: CardStyleId) => void;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => ActionResult;
  toggleRsvp: (
    matchId: string,
    userId: string,
    clubId: string,
    status: RsvpStatus
  ) => void;
  togglePaid: (matchId: string, userId: string) => void;
  submitMatchResult: (
    matchId: string,
    homeScore: number,
    awayScore: number,
    totalPitchFee: number
  ) => ActionResult;
  confirmMatchByAway: (matchId: string) => void;
  cancelMatch: (
    matchId: string,
    clubId: string,
    simulatedNowIso?: string
  ) => ActionResult;
  castVote: (
    matchId: string,
    voterId: string,
    targetUserId: string,
    voteType: VoteType
  ) => ActionResult;
  submitClubReview: (
    matchId: string,
    reviewerClubId: string,
    targetClubId: string,
    fairPlayScore: number,
    comment: string
  ) => ActionResult;
  createMatchRequest: (input: CreateMatchRequestInput) => ActionResult;
  acceptMatchRequest: (requestId: string, awayClubId: string) => ActionResult;
  createBooking: (input: CreateBookingInput) => ActionResult;
  cancelBooking: (bookingId: string) => ActionResult;
  upsertPricingRule: (input: UpsertPricingRuleInput) => ActionResult;
  updateDefaultSlotPrices: (
    venueId: string,
    pitchType: PitchType,
    dayType: DayType,
    slotPriceMap: Record<string, number>
  ) => ActionResult;
  addVenuePhoto: (venueId: string, dataUrl: string) => ActionResult;
  removeVenuePhoto: (venueId: string, index: number) => void;
  createClub: (input: CreateClubInput) => ActionResult;
  regenerateClubInviteCode: (clubId: string) => ActionResult;
  joinClubWithOtp: (clubId: string, otpCode: string) => ActionResult;
  addMemberToClub: (
    clubId: string,
    phone: string,
    displayName?: string
  ) => ActionResult;
  removeMemberFromClub: (clubId: string, targetUserId: string) => ActionResult;
  transferCaptainRole: (
    clubId: string,
    newCaptainUserId: string
  ) => ActionResult;
  createGuestCallout: (input: CreateGuestCalloutInput) => ActionResult;
  claimGuestSlot: (calloutId: string, userId: string) => ActionResult;
  markGuestPaid: (calloutId: string, guestUserId: string) => ActionResult;
  reportGuestDefault: (calloutId: string, guestUserId: string) => ActionResult;
  clearUserGuestDebt: (userId: string) => ActionResult;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  dismissPhoneAlert: () => void;
  respondToMatchNotification: (
    notificationId: string,
    matchId: string,
    status: "GOING" | "ABSENT"
  ) => ActionResult;
  pushDemoMatchAlert: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<"dark" | "light">("dark");
  const [users, setUsers] = useState<MockUser[]>(INITIAL_USERS);
  const [clubs, setClubs] = useState<MockClub[]>(INITIAL_CLUBS);
  const [clubMembers, setClubMembers] =
    useState<MockClubMember[]>(INITIAL_CLUB_MEMBERS);
  const [playerStats, setPlayerStats] =
    useState<MockPlayerStats[]>(INITIAL_PLAYER_STATS);
  const [venues, setVenues] = useState<VenueRecord[]>(INITIAL_VENUES);
  const [pitches] = useState<PitchRecord[]>(INITIAL_PITCHES);
  const [pricingRules, setPricingRules] = useState<PitchPricingRuleRecord[]>(
    INITIAL_PRICING_RULES
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [matchRequests, setMatchRequests] = useState<MockMatchRequest[]>(
    INITIAL_MATCH_REQUESTS
  );
  const [matches, setMatches] = useState<MockMatch[]>(INITIAL_MATCHES);
  const [attendances, setAttendances] =
    useState<MockAttendance[]>(INITIAL_ATTENDANCES);
  const [votes, setVotes] = useState<MockVote[]>(INITIAL_VOTES);
  const [reviews, setReviews] = useState<MockClubReview[]>(INITIAL_REVIEWS);
  const [guestCallouts, setGuestCallouts] = useState<GuestCalloutRecord[]>(
    INITIAL_GUEST_CALLOUTS
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [phoneAlertDismissedId, setPhoneAlertDismissedId] = useState<
    string | null
  >(null);

  const [customAvatars, setCustomAvatars] = useState<Record<string, string>>(
    {}
  );
  const [cardStyleByUser, setCardStyleByUser] = useState<
    Record<string, CardStyleId>
  >({});

  const [currentUserId, setCurrentUserId] = useState<string | null>("p-104");
  const [activeClubId, setActiveClubIdState] = useState<string>("club-1");

  const applyHtmlThemeClass = (nextTheme: "dark" | "light") => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(nextTheme);
  };

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setThemeState(savedTheme);
        applyHtmlThemeClass(savedTheme);
      } else {
        applyHtmlThemeClass("dark");
      }

      const savedPhone = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (savedPhone === "__LOGGED_OUT__") {
        setCurrentUserId(null);
      } else if (savedPhone) {
        const matched = INITIAL_USERS.find((u) => u.phone === savedPhone);
        if (matched) {
          setCurrentUserId(matched.id);
        }
      }
      const savedAvatars = window.localStorage.getItem(AVATARS_STORAGE_KEY);
      if (savedAvatars) {
        setCustomAvatars(JSON.parse(savedAvatars));
      }
      const savedStyles = window.localStorage.getItem(CARD_STYLES_STORAGE_KEY);
      if (savedStyles) {
        setCardStyleByUser(JSON.parse(savedStyles));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setTheme = (nextTheme: "dark" | "light") => {
    setThemeState(nextTheme);
    applyHtmlThemeClass(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const currentUser = users.find((u) => u.id === currentUserId) ?? null;

  const userClubIds = currentUser
    ? clubMembers
        .filter((m) => m.userId === currentUser.id)
        .map((m) => m.clubId)
    : [];

  const userClubs = clubs.filter((c) => userClubIds.includes(c.id));
  const activeClub =
    userClubs.find((c) => c.id === activeClubId) ??
    userClubs[0] ??
    clubs[0] ??
    null;

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;
  const activePhoneAlert =
    currentUser && !currentUser.isVenueOwner
      ? notifications.find(
          (n) =>
            n.type === "MATCH_INVITE" &&
            !n.rsvpResponse &&
            n.id !== phoneAlertDismissedId
        ) ?? null
      : null;

  const pushNotification = (
    notif: Omit<AppNotification, "id" | "createdAt" | "isRead">
  ) => {
    const item: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setNotifications((prev) => [item, ...prev]);

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      window.Notification.permission === "granted"
    ) {
      try {
        new window.Notification(item.title, { body: item.message });
      } catch {
        // ignore browser notification restrictions
      }
    }
  };

  const loginByPhone = (
    phone: string,
    options?: { displayName?: string; role?: "PLAYER" | "OWNER" }
  ): ActionResult => {
    const cleanPhone = phone.replace(/\s+/g, "").trim();
    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      return {
        ok: false,
        message: "Số điện thoại Việt Nam chưa hợp lệ (VD: 0912000104).",
      };
    }

    const existing = users.find((u) => u.phone === cleanPhone);
    if (existing) {
      if (options?.role === "OWNER" && !existing.isVenueOwner) {
        return {
          ok: false,
          message:
            "Số điện thoại này là tài khoản Cầu thủ. Hãy chuyển sang tab Cầu thủ hoặc dùng SĐT Chủ sân (0901000001).",
        };
      }
      if (options?.role === "PLAYER" && existing.isVenueOwner) {
        return {
          ok: false,
          message:
            "Số điện thoại này là tài khoản Chủ sân. Hãy chuyển sang tab Chủ sân bóng.",
        };
      }

      setCurrentUserId(existing.id);
      const firstMember = clubMembers.find((m) => m.userId === existing.id);
      if (firstMember) {
        setActiveClubIdState(firstMember.clubId);
      }
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, cleanPhone);
      } catch {
        // ignore
      }
      return {
        ok: true,
        message: `Chào mừng ${existing.nickname || existing.fullName}!`,
      };
    }

    const isOwner = options?.role === "OWNER";
    const newId = `user-${Date.now()}`;
    const name =
      options?.displayName?.trim() ||
      `${isOwner ? "Chủ sân" : "Cầu thủ"} ${cleanPhone.slice(-4)}`;
    const newUser: MockUser = {
      id: newId,
      fullName: name,
      nickname: name,
      phone: cleanPhone,
      password: "phui7demo",
      position: "CM",
      isVenueOwner: isOwner,
      jerseyNumber: 18,
      shirtColor: "#22C55E",
      unpaidDebtAmount: 0,
      guestBanUntil: null,
      debtOwedToClubId: null,
    };

    setUsers((prev) => [...prev, newUser]);
    if (!isOwner) {
      setPlayerStats((prev) => [
        ...prev,
        {
          userId: newId,
          seasonId: ACTIVE_SEASON_ID,
          ovr: 65,
          stats: { att: 62, frm: 64, attn: 80, fair: 90, imp: 60, clu: 60 },
          matchesPlayed: 0,
          goals: 0,
          assists: 0,
          cleanSheets: 0,
          mvpCount: 0,
          unlockedBadges: [],
        },
      ]);
    }

    setCurrentUserId(newId);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, cleanPhone);
    } catch {
      // ignore
    }
    return {
      ok: true,
      message: isOwner
        ? `Đã đăng nhập tài khoản Chủ sân (${name}).`
        : `Đã tạo tài khoản mới cho ${name}. Vào mục CLB nhập mã OTP để gia nhập FC!`,
    };
  };

  const logout = () => {
    setCurrentUserId(null);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "__LOGGED_OUT__");
    } catch {
      // ignore
    }
  };

  const setActiveClubId = (clubId: string) => {
    setActiveClubIdState(clubId);
  };

  const updateUserAvatar = (userId: string, dataUrl: string | null) => {
    setCustomAvatars((prev) => {
      const next = { ...prev };
      if (dataUrl) {
        next[userId] = dataUrl;
      } else {
        delete next[userId];
      }
      try {
        window.localStorage.setItem(AVATARS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const updateUserCardStyle = (userId: string, styleId: CardStyleId) => {
    setCardStyleByUser((prev) => {
      const next = { ...prev, [userId]: styleId };
      try {
        window.localStorage.setItem(
          CARD_STYLES_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const changePassword = (
    currentPassword: string,
    newPassword: string
  ): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: "Vui lòng đăng nhập trước." };
    }
    if (currentUser.password !== currentPassword) {
      return { ok: false, message: "Mật khẩu hiện tại không đúng." };
    }
    if (newPassword.trim().length < 6) {
      return { ok: false, message: "Mật khẩu mới phải có ít nhất 6 ký tự." };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword.trim() } : u
      )
    );
    return { ok: true, message: "Đã đổi mật khẩu thành công!" };
  };

  const toggleRsvp = (
    matchId: string,
    userId: string,
    clubId: string,
    status: RsvpStatus
  ) => {
    setAttendances((prev) => {
      const existingIdx = prev.findIndex(
        (a) => a.matchId === matchId && a.userId === userId
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          clubId,
          rsvpStatus: status,
        };
        return next;
      }
      return [
        ...prev,
        {
          matchId,
          userId,
          clubId,
          rsvpStatus: status,
          goals: 0,
          assists: 0,
          isMvp: false,
          feeShareAmount: 0,
          isPaid: false,
        },
      ];
    });
  };

  const togglePaid = (matchId: string, userId: string) => {
    setAttendances((prev) =>
      prev.map((a) =>
        a.matchId === matchId && a.userId === userId
          ? { ...a, isPaid: !a.isPaid }
          : a
      )
    );
  };

  const submitMatchResult = (
    matchId: string,
    homeScore: number,
    awayScore: number,
    totalPitchFee: number
  ): ActionResult => {
    const match = matches.find((m) => m.id === matchId);
    if (!match) {
      return { ok: false, message: "Không tìm thấy trận đấu." };
    }
    const homeClub = clubs.find((c) => c.id === match.homeClubId);
    const awayClub = clubs.find((c) => c.id === match.awayClubId);
    if (!homeClub || !awayClub) {
      return { ok: false, message: "Không tìm thấy thông tin 2 CLB." };
    }

    const matchAtt = attendances.filter((a) => a.matchId === matchId);
    const homeGoing = matchAtt
      .filter((a) => a.clubId === match.homeClubId && a.rsvpStatus === "GOING")
      .map((a) => a.userId);
    const awayGoing = matchAtt
      .filter((a) => a.clubId === match.awayClubId && a.rsvpStatus === "GOING")
      .map((a) => a.userId);

    const eligibility = evaluateRankedEligibility({
      homeClubId: match.homeClubId,
      awayClubId: match.awayClubId,
      kickoffTime: match.kickoffTime,
      homeGoingUserIds: homeGoing,
      awayGoingUserIds: awayGoing,
      previousRankedMatches: matches
        .filter((m) => m.id !== matchId)
        .map((m) => ({
          homeClubId: m.homeClubId,
          awayClubId: m.awayClubId,
          kickoffTime: m.kickoffTime,
          isRanked: m.isRanked,
          status: m.status,
        })),
    });

    const eloResult = calculateMatchElo({
      homeElo: homeClub.eloPoints,
      awayElo: awayClub.eloPoints,
      homeScore,
      awayScore,
      matchType: match.matchType,
      isRanked: eligibility.isRanked,
    });

    const feeResult = calculateMatchFeeSplit({
      totalPitchFee,
      costSplit: match.costSplit,
      homeScore,
      awayScore,
      homeGoingCount: homeGoing.length,
      awayGoingCount: awayGoing.length,
      roundUpUnit: 5000,
    });

    const deadline = computeAutoConfirmDeadline(new Date()).toISOString();

    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              homeScore,
              awayScore,
              totalPitchFee,
              homeFeeDue: feeResult.homeFeeDue,
              awayFeeDue: feeResult.awayFeeDue,
              homeEloDelta: eloResult.home.eloChange,
              awayEloDelta: eloResult.away.eloChange,
              isRanked: eligibility.isRanked,
              status: "PENDING_CONFIRM",
              confirmedByAway: false,
              autoConfirmAt: deadline,
            }
          : m
      )
    );

    setAttendances((prev) =>
      prev.map((a) => {
        if (a.matchId !== matchId || a.rsvpStatus !== "GOING") return a;
        const share =
          a.clubId === match.homeClubId
            ? feeResult.homePerPlayer
            : feeResult.awayPerPlayer;
        return { ...a, feeShareAmount: share };
      })
    );

    if (eligibility.isRanked) {
      setClubs((prev) =>
        prev.map((c) => {
          if (c.id === homeClub.id) {
            return {
              ...c,
              eloPoints: eloResult.home.eloAfter,
              rankTier: getRankTier(eloResult.home.eloAfter),
            };
          }
          if (c.id === awayClub.id) {
            return {
              ...c,
              eloPoints: eloResult.away.eloAfter,
              rankTier: getRankTier(eloResult.away.eloAfter),
            };
          }
          return c;
        })
      );

      pushNotification({
        type: "ELO_UPDATE",
        title: `Cập nhật Elo: ${homeClub.shortName} ${eloResult.home.eloChange >= 0 ? "+" : ""}${eloResult.home.eloChange} · ${awayClub.shortName} ${eloResult.away.eloChange >= 0 ? "+" : ""}${eloResult.away.eloChange}`,
        message: `Tỷ số ${homeScore}-${awayScore}. ${homeClub.shortName}: ${eloResult.home.eloAfter} Elo | ${awayClub.shortName}: ${eloResult.away.eloAfter} Elo.`,
        matchId,
      });
    }

    return {
      ok: true,
      message: eligibility.isRanked
        ? "Đã chốt tỷ số, tính Elo & chia tiền VietQR cho 2 đội!"
        : "Đã chốt tỷ số & chia tiền VietQR (Trận giao hữu không tính Rank do chưa đạt điều kiện Anti-Cheat).",
    };
  };

  const confirmMatchByAway = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, status: "CONFIRMED", confirmedByAway: true }
          : m
      )
    );
  };

  const cancelMatch = (
    matchId: string,
    clubId: string,
    simulatedNowIso?: string
  ): ActionResult => {
    const match = matches.find((m) => m.id === matchId);
    const club = clubs.find((c) => c.id === clubId);
    if (!match || !club) {
      return { ok: false, message: "Không tìm thấy trận hoặc CLB." };
    }

    const cancelEval = evaluateLateCancellation({
      kickoffTime: match.kickoffTime,
      cancelledAt: simulatedNowIso ?? new Date().toISOString(),
      cancellingClubElo: club.eloPoints,
    });

    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: "CANCELLED" } : m))
    );

    if (cancelEval.isLateCancel && cancelEval.lateCancelUntil) {
      const warningIso = cancelEval.lateCancelUntil.toISOString();
      setClubs((prev) =>
        prev.map((c) =>
          c.id === clubId
            ? {
                ...c,
                eloPoints: cancelEval.eloAfter,
                rankTier: getRankTier(cancelEval.eloAfter),
                lateCancelUntil: warningIso,
              }
            : c
        )
      );
      pushNotification({
        type: "ELO_UPDATE",
        title: `Phạt hủy kèo muộn: ${club.shortName} -25 Elo`,
        message: `${club.name} hủy kèo trong vòng 6h trước giờ bóng lăn → trừ 25 Elo còn ${cancelEval.eloAfter} và gắn cảnh báo đỏ 14 ngày.`,
        matchId,
        clubId,
      });
      return {
        ok: true,
        message: `Hủy kèo sát giờ (<6h): ${club.name} bị trừ ${Math.abs(
          cancelEval.eloPenalty
        )} Elo và gắn cảnh báo đỏ 14 ngày!`,
      };
    }

    return {
      ok: true,
      message:
        "Đã hủy kèo hợp lệ trước giờ bóng lăn > 6 tiếng (không bị trừ Elo).",
    };
  };

  const castVote = (
    matchId: string,
    voterId: string,
    targetUserId: string,
    voteType: VoteType
  ): ActionResult => {
    const attendingUserIds = attendances
      .filter((a) => a.matchId === matchId && a.rsvpStatus === "GOING")
      .map((a) => a.userId);
    const matchVotes = votes.filter((v) => v.matchId === matchId);

    const check = validateMatchVote({
      voterId,
      targetUserId,
      voteType,
      existingVotes: matchVotes,
      attendingUserIds,
    });

    if (!check.valid) {
      const msgMap = {
        SELF_VOTE_NOT_ALLOWED: "Không thể tự bình chọn cho chính mình.",
        PLAYER_NOT_IN_MATCH: "Chỉ cầu thủ có mặt trong trận mới được bình chọn.",
        DUPLICATE_VOTE_TYPE: "Bạn đã bình chọn hạng mục này trong trận rồi.",
      };
      return {
        ok: false,
        message: check.reason ? msgMap[check.reason] : "Vote không hợp lệ.",
      };
    }

    setVotes((prev) => [
      ...prev,
      {
        id: `vote-${Date.now()}`,
        matchId,
        voterId,
        targetUserId,
        voteType,
      },
    ]);

    return { ok: true, message: "Đã ghi nhận bình chọn 30s của bạn!" };
  };

  const submitClubReview = (
    matchId: string,
    reviewerClubId: string,
    targetClubId: string,
    fairPlayScore: number,
    comment: string
  ): ActionResult => {
    if (reviewerClubId === targetClubId) {
      return { ok: false, message: "Không thể tự chấm điểm CLB của mình." };
    }
    const already = reviews.some(
      (r) =>
        r.matchId === matchId &&
        r.reviewerClubId === reviewerClubId &&
        r.targetClubId === targetClubId
    );
    if (already) {
      return {
        ok: false,
        message: "CLB của bạn đã chấm Fair-play trận này rồi.",
      };
    }

    setReviews((prev) => [
      ...prev,
      {
        id: `rev-${Date.now()}`,
        matchId,
        reviewerClubId,
        targetClubId,
        fairPlayScore,
        comment: comment.trim() || "Đá sạch, vui vẻ.",
      },
    ]);

    return {
      ok: true,
      message: `Đã chấm ${fairPlayScore}★ Fair-play cho đối thủ!`,
    };
  };

  const createMatchRequest = (input: CreateMatchRequestInput): ActionResult => {
    const newId = `req-${Date.now()}`;
    setMatchRequests((prev) => [
      {
        id: newId,
        hostClubId: input.hostClubId,
        bookingId: input.bookingId ?? null,
        venueName: input.venueName,
        district: input.district,
        kickoffTime: input.kickoffTime,
        costSplit: input.costSplit,
        desiredTier: input.desiredTier,
        estimatedPitchFee: input.estimatedPitchFee,
        status: "OPEN",
      },
      ...prev,
    ]);
    return {
      ok: true,
      message: "Đã đăng kèo tìm đối lên bảng kèo!",
      id: newId,
    };
  };

  const acceptMatchRequest = (
    requestId: string,
    awayClubId: string
  ): ActionResult => {
    const req = matchRequests.find((r) => r.id === requestId);
    if (!req || req.status !== "OPEN") {
      return { ok: false, message: "Kèo đấu không còn mở." };
    }
    if (req.hostClubId === awayClubId) {
      return {
        ok: false,
        message:
          "Hãy đổi sang CLB khác trên thanh Club Switcher để nhận kèo này.",
      };
    }

    const hostClub = clubs.find((c) => c.id === req.hostClubId);
    const awayClub = clubs.find((c) => c.id === awayClubId);
    const newMatchId = `match-${Date.now()}`;
    setMatchRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "MATCHED" } : r))
    );
    setMatches((prev) => [
      {
        id: newMatchId,
        seasonId: ACTIVE_SEASON_ID,
        matchRequestId: req.id,
        bookingId: req.bookingId,
        venueName: req.venueName,
        district: req.district,
        homeClubId: req.hostClubId,
        awayClubId,
        matchType: "FRIENDLY",
        costSplit: req.costSplit,
        kickoffTime: req.kickoffTime,
        homeScore: null,
        awayScore: null,
        totalPitchFee: req.estimatedPitchFee,
        homeFeeDue: null,
        awayFeeDue: null,
        homeEloDelta: null,
        awayEloDelta: null,
        isRanked: false,
        status: "SCHEDULED",
        confirmedByAway: false,
        autoConfirmAt: null,
      },
      ...prev,
    ]);

    pushNotification({
      type: "MATCH_INVITE",
      title: `Chốt kèo: ${hostClub?.shortName ?? "Chủ"} vs ${awayClub?.shortName ?? "Khách"}`,
      message: `Trận đấu tại ${req.venueName}. Bấm Đi / Không đi để xác nhận quân số >= 7 người.`,
      matchId: newMatchId,
      clubId: awayClubId,
      rsvpResponse: null,
    });

    return {
      ok: true,
      message: "Bắt kèo thành công! Đã tạo phòng điểm danh & gửi thông báo.",
      id: newMatchId,
    };
  };

  const createBooking = (input: CreateBookingInput): ActionResult => {
    const pitch = pitches.find((p) => p.id === input.pitchId);
    if (!pitch) {
      return { ok: false, message: "Không tìm thấy sân." };
    }
    const venue = venues.find((v) => v.id === pitch.venueId);
    if (!venue) {
      return { ok: false, message: "Không tìm thấy cụm sân." };
    }

    const availability = checkPitchAvailability({
      pitch,
      allVenuePitches: pitches.filter((p) => p.venueId === pitch.venueId),
      bookings,
      pricingRules,
      date: input.bookingDate,
      startTime: input.startTime,
      endTime: input.endTime,
    });

    if (!availability.available) {
      const reasonMessages = {
        INVALID_TIME_RANGE: "Khung giờ không hợp lệ.",
        PITCH_INACTIVE: "Sân đang tạm bảo trì.",
        DIRECT_BOOKING_CONFLICT: "Sân này đã có đội đặt trong khung giờ chọn.",
        CHILD_PITCH_BOOKED:
          "Không thể đặt Sân 11 vì đã có Sân 7 con đặt giờ này.",
        PARENT_PITCH_BOOKED:
          "Sân 7 đã bị khóa do Sân 11 Tổng đã có lịch đặt.",
        EXCLUSIVE_11V11_SLOT:
          "Khung giờ cố định chỉ dành cho Sân 11, không nhận đặt lẻ Sân 7.",
      };
      return {
        ok: false,
        message: availability.reason
          ? reasonMessages[availability.reason]
          : "Sân không trống.",
      };
    }

    const bookingId = `booking-${Date.now()}`;
    const newBooking: BookingRecord = {
      id: bookingId,
      pitchId: input.pitchId,
      clubId: input.clubId,
      bookedByUserId: currentUser?.id ?? "p-104",
      bookingDate: input.bookingDate,
      startTime: input.startTime,
      endTime: input.endTime,
      bookingPurpose: input.bookingPurpose,
      totalPrice: input.totalPrice,
      status: "CONFIRMED",
    };

    setBookings((prev) => [...prev, newBooking]);

    if (input.bookingPurpose === "FINDING_OPPONENT") {
      const kickoffIso = `${input.bookingDate}T${input.startTime.slice(0, 5)}:00+07:00`;
      setMatchRequests((prev) => [
        {
          id: `req-${Date.now()}`,
          hostClubId: input.clubId,
          bookingId,
          venueName: `${venue.name} · ${pitch.name}`,
          district: venue.district,
          kickoffTime: kickoffIso,
          costSplit: input.costSplit ?? "3-4-5",
          desiredTier: input.desiredTier ?? null,
          estimatedPitchFee: input.totalPrice,
          status: "OPEN",
        },
        ...prev,
      ]);
      return {
        ok: true,
        message: `Đặt ${pitch.name} thành công (Đang tìm đối) & đã đẩy kèo lên Bảng Kèo!`,
        id: bookingId,
      };
    }

    if (input.bookingPurpose === "HAS_OPPONENT") {
      const kickoffIso = `${input.bookingDate}T${input.startTime.slice(0, 5)}:00+07:00`;
      const hostClub = clubs.find((c) => c.id === input.clubId);
      const awayClub = input.awayClubId
        ? clubs.find((c) => c.id === input.awayClubId && c.id !== input.clubId)
        : undefined;

      if (awayClub) {
        const newMatchId = `match-${Date.now()}`;
        setMatches((prev) => [
          {
            id: newMatchId,
            seasonId: ACTIVE_SEASON_ID,
            matchRequestId: null,
            bookingId,
            venueName: `${venue.name} · ${pitch.name}`,
            district: venue.district,
            homeClubId: input.clubId,
            awayClubId: awayClub.id,
            matchType: "FRIENDLY",
            costSplit: input.costSplit ?? "3-4-5",
            kickoffTime: kickoffIso,
            homeScore: null,
            awayScore: null,
            totalPitchFee: input.totalPrice,
            homeFeeDue: null,
            awayFeeDue: null,
            homeEloDelta: null,
            awayEloDelta: null,
            isRanked: false,
            status: "SCHEDULED",
            confirmedByAway: false,
            autoConfirmAt: null,
          },
          ...prev,
        ]);

        pushNotification({
          type: "MATCH_INVITE",
          title: `Lịch đấu đã chốt sân: ${hostClub?.shortName ?? "Nhà"} vs ${awayClub.shortName}`,
          message: `${input.bookingDate} lúc ${input.startTime.slice(0, 5)} tại ${venue.name} · ${pitch.name}. Bấm Đi / Không đi để điểm danh!`,
          matchId: newMatchId,
          clubId: input.clubId,
          rsvpResponse: null,
        });

        return {
          ok: true,
          message: `Đã đặt ${pitch.name} (Đã có đối: ${awayClub.name}) & tạo phòng trận đấu!`,
          id: bookingId,
          matchId: newMatchId,
        };
      }

      const extName = input.externalOpponentName?.trim() || "đối ngoài hệ thống";
      return {
        ok: true,
        message: `Đã đặt ${pitch.name} (Đã có đối: ${extName}) & khóa lịch sân (không đẩy lên Bảng tìm đối).`,
        id: bookingId,
      };
    }

    return {
      ok: true,
      message: `Đã đặt ${pitch.name} (Đá nội bộ) & khóa chéo lịch sân liên kết.`,
      id: bookingId,
    };
  };

  const cancelBooking = (bookingId: string): ActionResult => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) {
      return { ok: false, message: "Không tìm thấy lịch đặt sân." };
    }
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: "CANCELLED" } : b
      )
    );
    setMatchRequests((prev) =>
      prev.map((r) =>
        r.bookingId === bookingId && r.status === "OPEN"
          ? { ...r, status: "CANCELLED" }
          : r
      )
    );
    return {
      ok: true,
      message: "Đã hủy lịch sân và mở khóa lại các sân liên kết.",
    };
  };

  const upsertPricingRule = (input: UpsertPricingRuleInput): ActionResult => {
    setPricingRules((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.pitchId === input.pitchId &&
          r.dayType === input.dayType &&
          r.startTime === input.startTime &&
          r.endTime === input.endTime
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          pricePerSlot: input.pricePerSlot,
          isExclusiveSlot: input.isExclusiveSlot,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: `pr-custom-${Date.now()}`,
          pitchId: input.pitchId,
          dayType: input.dayType,
          startTime: input.startTime,
          endTime: input.endTime,
          pricePerSlot: input.pricePerSlot,
          isExclusiveSlot: input.isExclusiveSlot,
        },
      ];
    });

    return {
      ok: true,
      message: "Đã cập nhật cấu hình giá & khung giờ cố định sân!",
    };
  };

  const updateDefaultSlotPrices = (
    venueId: string,
    pitchType: PitchType,
    dayType: DayType,
    slotPriceMap: Record<string, number>
  ): ActionResult => {
    const targetPitches = pitches.filter(
      (p) => p.venueId === venueId && p.pitchType === pitchType
    );
    if (targetPitches.length === 0) {
      return { ok: false, message: "Không tìm thấy sân phù hợp." };
    }
    const targetPitchIds = new Set(targetPitches.map((p) => p.id));

    setPricingRules((prev) => {
      const next = [...prev];
      for (const pitch of targetPitches) {
        for (const [startTime, price] of Object.entries(slotPriceMap)) {
          const safePrice = Math.max(0, Math.round(price));
          const existingIdx = next.findIndex(
            (r) =>
              r.pitchId === pitch.id &&
              r.dayType === dayType &&
              r.startTime === startTime
          );
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              pricePerSlot: safePrice,
            };
          } else {
            const template = next.find(
              (r) => r.pitchId === pitch.id && r.startTime === startTime
            );
            next.push({
              id: `pr-set-${pitch.id}-${dayType}-${startTime}`,
              pitchId: pitch.id,
              dayType,
              startTime,
              endTime: template?.endTime ?? startTime,
              pricePerSlot: safePrice,
              isExclusiveSlot: template?.isExclusiveSlot ?? false,
            });
          }
        }
      }
      return next.filter((r) => !targetPitchIds.has(r.pitchId) || r.pricePerSlot >= 0);
    });

    return {
      ok: true,
      message: `Đã lưu bảng giá 9 khung giờ mặc định cho ${
        pitchType === "7v7" ? "các Sân 7" : "Sân 11"
      }!`,
    };
  };

  const addVenuePhoto = (venueId: string, dataUrl: string): ActionResult => {
    setVenues((prev) =>
      prev.map((v) =>
        v.id === venueId ? { ...v, photos: [dataUrl, ...v.photos] } : v
      )
    );
    return {
      ok: true,
      message: "Đã tải ảnh sân lên! Cầu thủ tìm sân sẽ thấy ảnh mới ngay.",
    };
  };

  const removeVenuePhoto = (venueId: string, index: number) => {
    setVenues((prev) =>
      prev.map((v) =>
        v.id === venueId
          ? { ...v, photos: v.photos.filter((_, i) => i !== index) }
          : v
      )
    );
  };

  const createClub = (input: CreateClubInput): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: "Vui lòng đăng nhập để tạo CLB mới." };
    }
    const cleanName = input.name.trim();
    const cleanShort = input.shortName.trim().toUpperCase().slice(0, 6);
    if (!cleanName || !cleanShort) {
      return { ok: false, message: "Vui lòng nhập tên và mã viết tắt CLB." };
    }
    const clubId = `club-${Date.now()}`;
    const inviteCode = generateRandomOtpCode();
    const newClub: MockClub = {
      id: clubId,
      name: cleanName,
      shortName: cleanShort,
      district: input.district,
      eloPoints: DEFAULT_CLUB_ELO,
      rankTier: getRankTier(DEFAULT_CLUB_ELO),
      fairPlayAvg: 5.0,
      lateCancelUntil: null,
      bankBin: input.bankBin || "970422",
      bankName: input.bankName || "MB Bank",
      bankAccountNo: input.bankAccountNo || currentUser.phone,
      bankAccountName:
        input.bankAccountName.trim().toUpperCase() ||
        currentUser.fullName.toUpperCase(),
      primaryColor: "#22C55E",
      inviteCode,
    };

    setClubs((prev) => [...prev, newClub]);
    setClubMembers((prev) => [
      ...prev,
      {
        clubId,
        userId: currentUser.id,
        role: "CAPTAIN",
        isPrimaryClub: userClubs.length === 0,
      },
    ]);
    setActiveClubIdState(clubId);

    return {
      ok: true,
      message: `Đã lập ${cleanName} (1.000 Elo · Mã mời OTP: ${inviteCode})!`,
      id: clubId,
    };
  };

  const regenerateClubInviteCode = (clubId: string): ActionResult => {
    const newOtp = generateRandomOtpCode();
    setClubs((prev) =>
      prev.map((c) => (c.id === clubId ? { ...c, inviteCode: newOtp } : c))
    );
    return { ok: true, message: `Đã tạo mã mời OTP mới: ${newOtp}` };
  };

  const joinClubWithOtp = (clubId: string, otpCode: string): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: "Vui lòng đăng nhập để gia nhập CLB." };
    }
    const target = clubs.find((c) => c.id === clubId);
    if (!target) {
      return { ok: false, message: "Không tìm thấy CLB." };
    }
    const already = clubMembers.some(
      (m) => m.clubId === clubId && m.userId === currentUser.id
    );
    if (already) {
      return { ok: false, message: `Bạn đã là thành viên của ${target.name}.` };
    }
    if (otpCode.trim() !== target.inviteCode) {
      return {
        ok: false,
        message:
          "Mã xác thực OTP không đúng! Hãy xin đúng mã 6 số từ Đội trưởng/người mời.",
      };
    }

    setClubMembers((prev) => [
      ...prev,
      {
        clubId,
        userId: currentUser.id,
        role: "MEMBER",
        isPrimaryClub: userClubs.length === 0,
      },
    ]);
    setActiveClubIdState(clubId);

    pushNotification({
      type: "CLUB_EVENT",
      title: `Gia nhập ${target.name} thành công`,
      message: `Bạn đã xác thực OTP vào ${target.name}. 1 tài khoản vẫn giữ nguyên thẻ cầu thủ khi chuyển giữa các FC!`,
      clubId,
    });

    return {
      ok: true,
      message: `Xác thực OTP thành công! Bạn đã gia nhập ${target.name}.`,
    };
  };

  const isCallerCaptainOf = (clubId: string): boolean => {
    if (!currentUser) return false;
    return clubMembers.some(
      (m) =>
        m.clubId === clubId &&
        m.userId === currentUser.id &&
        m.role === "CAPTAIN"
    );
  };

  const addMemberToClub = (
    clubId: string,
    phone: string,
    displayName?: string
  ): ActionResult => {
    if (!isCallerCaptainOf(clubId)) {
      return {
        ok: false,
        message: "Chỉ Đội trưởng (Captain) mới có quyền thêm thành viên.",
      };
    }
    const cleanPhone = phone.replace(/\s+/g, "").trim();
    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      return { ok: false, message: "Số điện thoại chưa hợp lệ." };
    }

    let targetUser = users.find((u) => u.phone === cleanPhone);
    let targetUserId = targetUser?.id;

    if (!targetUser) {
      targetUserId = `user-${Date.now()}`;
      const name = displayName?.trim() || `Cầu thủ ${cleanPhone.slice(-4)}`;
      targetUser = {
        id: targetUserId,
        fullName: name,
        nickname: name,
        phone: cleanPhone,
        password: "phui7demo",
        position: "CM",
        isVenueOwner: false,
        jerseyNumber: 22,
        shirtColor: "#22C55E",
        unpaidDebtAmount: 0,
        guestBanUntil: null,
        debtOwedToClubId: null,
      };
      setUsers((prev) => [...prev, targetUser!]);
      setPlayerStats((prev) => [
        ...prev,
        {
          userId: targetUserId!,
          seasonId: ACTIVE_SEASON_ID,
          ovr: 65,
          stats: { att: 62, frm: 64, attn: 80, fair: 90, imp: 60, clu: 60 },
          matchesPlayed: 0,
          goals: 0,
          assists: 0,
          cleanSheets: 0,
          mvpCount: 0,
          unlockedBadges: [],
        },
      ]);
    }

    if (
      clubMembers.some((m) => m.clubId === clubId && m.userId === targetUserId)
    ) {
      return {
        ok: false,
        message: `${targetUser.nickname || targetUser.fullName} đã ở trong CLB.`,
      };
    }

    setClubMembers((prev) => [
      ...prev,
      {
        clubId,
        userId: targetUserId!,
        role: "MEMBER",
        isPrimaryClub: false,
      },
    ]);

    return {
      ok: true,
      message: `Đã thêm ${targetUser.nickname || targetUser.fullName} vào CLB!`,
    };
  };

  const removeMemberFromClub = (
    clubId: string,
    targetUserId: string
  ): ActionResult => {
    if (!isCallerCaptainOf(clubId)) {
      return {
        ok: false,
        message: "Chỉ Đội trưởng (Captain) mới có quyền sa thải thành viên.",
      };
    }
    const targetMember = clubMembers.find(
      (m) => m.clubId === clubId && m.userId === targetUserId
    );
    if (!targetMember) {
      return { ok: false, message: "Thành viên không thuộc CLB này." };
    }
    if (targetMember.role === "CAPTAIN") {
      return {
        ok: false,
        message:
          "Không thể sa thải Đội trưởng. Hãy chuyển băng Đội trưởng cho người khác trước.",
      };
    }

    const removedUser = users.find((u) => u.id === targetUserId);
    setClubMembers((prev) =>
      prev.filter((m) => !(m.clubId === clubId && m.userId === targetUserId))
    );

    return {
      ok: true,
      message: `Đã sa thải ${removedUser?.nickname || removedUser?.fullName} khỏi CLB.`,
    };
  };

  const transferCaptainRole = (
    clubId: string,
    newCaptainUserId: string
  ): ActionResult => {
    if (!isCallerCaptainOf(clubId)) {
      return {
        ok: false,
        message: "Chỉ Đội trưởng hiện tại mới có quyền chuyển băng.",
      };
    }
    if (!clubMembers.some((m) => m.clubId === clubId && m.userId === newCaptainUserId)) {
      return { ok: false, message: "Người nhận băng phải là thành viên CLB." };
    }

    const nextCaptain = users.find((u) => u.id === newCaptainUserId);
    // Dam bao trong 1 CLB chi co duy nhat 1 CAPTAIN
    setClubMembers((prev) =>
      prev.map((m) => {
        if (m.clubId !== clubId) return m;
        if (m.userId === newCaptainUserId) return { ...m, role: "CAPTAIN" };
        if (m.role === "CAPTAIN") return { ...m, role: "VICE" };
        return m;
      })
    );

    return {
      ok: true,
      message: `Đã chuyển băng Đội trưởng duy nhất cho ${nextCaptain?.nickname || nextCaptain?.fullName}!`,
    };
  };

  const createGuestCallout = (input: CreateGuestCalloutInput): ActionResult => {
    const newId = `guest-${Date.now()}`;
    setGuestCallouts((prev) => [
      {
        id: newId,
        clubId: input.clubId,
        matchId: input.matchId,
        venueName: input.venueName,
        district: input.district,
        kickoffTime: input.kickoffTime,
        positionNeeded: input.positionNeeded,
        slotsNeeded: Math.max(1, input.slotsNeeded),
        feeContribution: Math.max(0, input.feeContribution),
        note:
          input.note.trim() ||
          "Cần anh em đá phủi nhiệt tình lấp chỗ thiếu.",
        claimedUserIds: [],
        paidUserIds: [],
        defaultedUserIds: [],
        status: "OPEN",
      },
      ...prev,
    ]);
    return {
      ok: true,
      message: "Đã đăng tin gọi người ngoài thành công!",
      id: newId,
    };
  };

  const claimGuestSlot = (calloutId: string, userId: string): ActionResult => {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      return { ok: false, message: "Không tìm thấy tài khoản cầu thủ." };
    }

    const eligibility = canUserClaimGuestSlot({
      unpaidDebtAmount: user.unpaidDebtAmount,
      guestBanUntil: user.guestBanUntil,
    });

    if (!eligibility.allowed) {
      return {
        ok: false,
        message:
          eligibility.reason === "UNPAID_DEBT"
            ? `Tài khoản đang bị khóa nhận kèo đá ké vì còn nợ ${user.unpaidDebtAmount.toLocaleString("vi-VN")}đ tiền sân! Hãy thanh toán để mở khóa.`
            : "Tài khoản đang bị cấm nhận slot đá ké trong 30 ngày do từng bùng tiền sân.",
      };
    }

    const callout = guestCallouts.find((g) => g.id === calloutId);
    if (!callout || callout.status === "FILLED") {
      return { ok: false, message: "Tin tuyển người đã đủ quân." };
    }
    if (callout.claimedUserIds.includes(userId)) {
      return { ok: false, message: "Bạn đã nhận slot đá ké này rồi." };
    }

    const updatedClaims = [...callout.claimedUserIds, userId];
    const isNowFilled = updatedClaims.length >= callout.slotsNeeded;

    setGuestCallouts((prev) =>
      prev.map((g) =>
        g.id === calloutId
          ? {
              ...g,
              claimedUserIds: updatedClaims,
              status: isNowFilled ? "FILLED" : "OPEN",
            }
          : g
      )
    );

    if (callout.matchId) {
      toggleRsvp(callout.matchId, userId, callout.clubId, "GOING");
    }

    return {
      ok: true,
      message: callout.matchId
        ? "Nhận slot thành công! Bạn đã được ghi danh GOING vào đội hình trận đấu."
        : "Nhận slot đá ké thành công! Nhớ đóng tiền sân đầy đủ sau trận để giữ uy tín FAIR.",
    };
  };

  const markGuestPaid = (
    calloutId: string,
    guestUserId: string
  ): ActionResult => {
    setGuestCallouts((prev) =>
      prev.map((g) =>
        g.id === calloutId
          ? {
              ...g,
              paidUserIds: Array.from(new Set([...g.paidUserIds, guestUserId])),
              defaultedUserIds: g.defaultedUserIds.filter(
                (id) => id !== guestUserId
              ),
            }
          : g
      )
    );
    const guest = users.find((u) => u.id === guestUserId);
    return {
      ok: true,
      message: `Đã xác nhận ${guest?.nickname || guest?.fullName} đóng tiền đầy đủ!`,
    };
  };

  const reportGuestDefault = (
    calloutId: string,
    guestUserId: string
  ): ActionResult => {
    const callout = guestCallouts.find((g) => g.id === calloutId);
    const guestUser = users.find((u) => u.id === guestUserId);
    const guestStats = playerStats.find((s) => s.userId === guestUserId);
    if (!callout || !guestUser || !guestStats) {
      return { ok: false, message: "Không tìm thấy dữ liệu cầu thủ đá ké." };
    }
    if (callout.defaultedUserIds.includes(guestUserId)) {
      return { ok: false, message: "Người này đã bị báo cáo bùng tiền rồi." };
    }

    const penalty = evaluateGuestPaymentDefault({
      currentFair: guestStats.stats.fair,
      currentAttn: guestStats.stats.attn,
      unpaidAmount: callout.feeContribution,
    });

    setGuestCallouts((prev) =>
      prev.map((g) =>
        g.id === calloutId
          ? {
              ...g,
              defaultedUserIds: [...g.defaultedUserIds, guestUserId],
              paidUserIds: g.paidUserIds.filter((id) => id !== guestUserId),
            }
          : g
      )
    );

    setUsers((prev) =>
      prev.map((u) =>
        u.id === guestUserId
          ? {
              ...u,
              unpaidDebtAmount: u.unpaidDebtAmount + penalty.debtAdded,
              guestBanUntil: penalty.guestBanUntil.toISOString(),
              debtOwedToClubId: callout.clubId,
            }
          : u
      )
    );

    setPlayerStats((prev) =>
      prev.map((ps) => {
        if (ps.userId !== guestUserId) return ps;
        const nextStats = {
          ...ps.stats,
          fair: penalty.fairAfter,
          attn: penalty.attnAfter,
        };
        return {
          ...ps,
          stats: nextStats,
          ovr: calculateOvr(guestUser.position, nextStats),
        };
      })
    );

    pushNotification({
      type: "DEBT_WARNING",
      title: `Cảnh báo bùng tiền đá ké: ${guestUser.nickname || guestUser.fullName}`,
      message: `Trừ -15 FAIR (còn ${penalty.fairAfter}), -10 ATTN (còn ${penalty.attnAfter}), ghi nợ ${penalty.debtAdded.toLocaleString("vi-VN")}đ và khóa nhận kèo đá ké 30 ngày!`,
      clubId: callout.clubId,
    });

    return {
      ok: true,
      message: `Đã xử phạt ${guestUser.nickname || guestUser.fullName}: -15 FAIR, -10 ATTN, gắn nợ ${penalty.debtAdded.toLocaleString("vi-VN")}đ & khóa đá ké 30 ngày!`,
    };
  };

  const clearUserGuestDebt = (userId: string): ActionResult => {
    const target = users.find((u) => u.id === userId);
    if (!target) {
      return { ok: false, message: "Không tìm thấy cầu thủ." };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              unpaidDebtAmount: 0,
              guestBanUntil: null,
              debtOwedToClubId: null,
            }
          : u
      )
    );
    return {
      ok: true,
      message: `Đã xác nhận ${target.nickname || target.fullName} hoàn trả nợ và mở khóa nhận kèo đá ké.`,
    };
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const dismissPhoneAlert = () => {
    if (activePhoneAlert) {
      setPhoneAlertDismissedId(activePhoneAlert.id);
    }
  };

  const respondToMatchNotification = (
    notificationId: string,
    matchId: string,
    status: "GOING" | "ABSENT"
  ): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: "Vui lòng đăng nhập để phản hồi lịch đấu." };
    }
    const targetClubId = activeClub?.id ?? "club-1";
    toggleRsvp(matchId, currentUser.id, targetClubId, status);

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? { ...n, isRead: true, rsvpResponse: status }
          : n
      )
    );

    return {
      ok: true,
      message:
        status === "GOING"
          ? "Đã chốt ĐI (GOING) ngay trên thông báo!"
          : "Đã báo NGHỈ (ABSENT) cho Đội trưởng!",
    };
  };

  const pushDemoMatchAlert = () => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      window.Notification.permission === "default"
    ) {
      window.Notification.requestPermission().catch(() => {});
    }
    setPhoneAlertDismissedId(null);
    pushNotification({
      type: "MATCH_INVITE",
      title: "Nhắc lịch ra sân: CBCG vs AETX (19:00)",
      message:
        "Bấm Đi / Không đi ngay trên thông báo để Đội trưởng chốt đủ 7 người tính Rank!",
      matchId: "match-2",
      clubId: activeClub?.id ?? "club-1",
      rsvpResponse: null,
    });
  };

  return (
    <AppStateContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        users,
        clubs,
        clubMembers,
        playerStats,
        venues,
        pitches,
        pricingRules,
        bookings,
        matchRequests,
        matches,
        attendances,
        votes,
        reviews,
        guestCallouts,
        notifications,
        unreadNotificationCount,
        activePhoneAlert,
        customAvatars,
        cardStyleByUser,
        currentUser,
        userClubs,
        activeClub,
        loginByPhone,
        logout,
        setActiveClubId,
        updateUserAvatar,
        updateUserCardStyle,
        changePassword,
        toggleRsvp,
        togglePaid,
        submitMatchResult,
        confirmMatchByAway,
        cancelMatch,
        castVote,
        submitClubReview,
        createMatchRequest,
        acceptMatchRequest,
        createBooking,
        cancelBooking,
        upsertPricingRule,
        updateDefaultSlotPrices,
        addVenuePhoto,
        removeVenuePhoto,
        createClub,
        regenerateClubInviteCode,
        joinClubWithOtp,
        addMemberToClub,
        removeMemberFromClub,
        transferCaptainRole,
        createGuestCallout,
        claimGuestSlot,
        markGuestPaid,
        reportGuestDefault,
        clearUserGuestDebt,
        markNotificationRead,
        markAllNotificationsRead,
        dismissPhoneAlert,
        respondToMatchNotification,
        pushDemoMatchAlert,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}
