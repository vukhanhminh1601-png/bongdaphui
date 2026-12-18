import type {
  AppNotification,
  BadgeCode,
  BookingRecord,
  ClubRole,
  CostSplitType,
  GuestCalloutRecord,
  MatchStatus,
  MatchType,
  PitchPricingRuleRecord,
  PitchRecord,
  PlayerPosition,
  RankTier,
  RsvpStatus,
  SixPlayerStats,
  VenueRecord,
  VoteType,
} from "@/shared/types";

export interface MockUser {
  id: string;
  fullName: string;
  nickname: string;
  phone: string;
  password: string;
  position: PlayerPosition;
  isVenueOwner: boolean;
  jerseyNumber: number;
  shirtColor: string;
  unpaidDebtAmount: number;
  guestBanUntil: string | null;
  debtOwedToClubId: string | null;
}

export interface MockClub {
  id: string;
  name: string;
  shortName: string;
  district: string;
  eloPoints: number;
  rankTier: RankTier;
  fairPlayAvg: number;
  lateCancelUntil: string | null;
  bankBin: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
  primaryColor: string;
  inviteCode: string;
}

export interface MockClubMember {
  clubId: string;
  userId: string;
  role: ClubRole;
  isPrimaryClub: boolean;
}

export interface MockPlayerStats {
  userId: string;
  seasonId: string;
  ovr: number;
  stats: SixPlayerStats;
  matchesPlayed: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  mvpCount: number;
  unlockedBadges: BadgeCode[];
}

export interface MockMatchRequest {
  id: string;
  hostClubId: string;
  bookingId: string | null;
  venueName: string;
  district: string;
  kickoffTime: string;
  costSplit: CostSplitType;
  desiredTier: RankTier | null;
  estimatedPitchFee: number;
  status: "OPEN" | "MATCHED" | "CANCELLED";
}

export interface MockMatch {
  id: string;
  seasonId: string;
  matchRequestId: string | null;
  bookingId: string | null;
  venueName: string;
  district: string;
  homeClubId: string;
  awayClubId: string;
  matchType: MatchType;
  costSplit: CostSplitType;
  kickoffTime: string;
  homeScore: number | null;
  awayScore: number | null;
  totalPitchFee: number;
  homeFeeDue: number | null;
  awayFeeDue: number | null;
  homeEloDelta: number | null;
  awayEloDelta: number | null;
  isRanked: boolean;
  status: MatchStatus;
  confirmedByAway: boolean;
  autoConfirmAt: string | null;
}

export interface MockAttendance {
  matchId: string;
  userId: string;
  clubId: string;
  rsvpStatus: RsvpStatus;
  goals: number;
  assists: number;
  isMvp: boolean;
  feeShareAmount: number;
  isPaid: boolean;
}

export interface MockVote {
  id: string;
  matchId: string;
  voterId: string;
  targetUserId: string;
  voteType: VoteType;
}

export interface MockClubReview {
  id: string;
  matchId: string;
  reviewerClubId: string;
  targetClubId: string;
  fairPlayScore: number;
  comment: string;
}

export interface PitchTimeSlot {
  id: string;
  label: string;
  shortLabel: string;
  periodGroup: "Sáng" | "Chiều" | "Giờ vàng" | "Tối muộn";
  start: string;
  end: string;
  default7v7Price: number;
  default11v11Price: number;
}

// 9 ca da 90 phut chuan nhom Facebook Bong da phui Ha Noi / Viet Nam
export const PITCH_TIME_SLOTS: readonly PitchTimeSlot[] = [
  {
    id: "slot-1",
    label: "05:30 - 07:00 (Sáng sớm)",
    shortLabel: "05:30 - 07:00",
    periodGroup: "Sáng",
    start: "05:30:00",
    end: "07:00:00",
    default7v7Price: 300000,
    default11v11Price: 850000,
  },
  {
    id: "slot-2",
    label: "07:00 - 08:30 (Sáng)",
    shortLabel: "07:00 - 08:30",
    periodGroup: "Sáng",
    start: "07:00:00",
    end: "08:30:00",
    default7v7Price: 350000,
    default11v11Price: 950000,
  },
  {
    id: "slot-3",
    label: "08:30 - 10:00 (Sáng muộn)",
    shortLabel: "08:30 - 10:00",
    periodGroup: "Sáng",
    start: "08:30:00",
    end: "10:00:00",
    default7v7Price: 350000,
    default11v11Price: 950000,
  },
  {
    id: "slot-4",
    label: "14:30 - 16:00 (Đầu chiều)",
    shortLabel: "14:30 - 16:00",
    periodGroup: "Chiều",
    start: "14:30:00",
    end: "16:00:00",
    default7v7Price: 450000,
    default11v11Price: 1200000,
  },
  {
    id: "slot-5",
    label: "16:00 - 17:30 (Chiều tan tầm)",
    shortLabel: "16:00 - 17:30",
    periodGroup: "Chiều",
    start: "16:00:00",
    end: "17:30:00",
    default7v7Price: 600000,
    default11v11Price: 1600000,
  },
  {
    id: "slot-6",
    label: "17:30 - 19:00 (Giờ vàng 1)",
    shortLabel: "17:30 - 19:00",
    periodGroup: "Giờ vàng",
    start: "17:30:00",
    end: "19:00:00",
    default7v7Price: 900000,
    default11v11Price: 2300000,
  },
  {
    id: "slot-7",
    label: "19:00 - 20:30 (Giờ vàng 2)",
    shortLabel: "19:00 - 20:30",
    periodGroup: "Giờ vàng",
    start: "19:00:00",
    end: "20:30:00",
    default7v7Price: 1000000,
    default11v11Price: 2500000,
  },
  {
    id: "slot-8",
    label: "20:30 - 22:00 (Tối)",
    shortLabel: "20:30 - 22:00",
    periodGroup: "Tối muộn",
    start: "20:30:00",
    end: "22:00:00",
    default7v7Price: 800000,
    default11v11Price: 2000000,
  },
  {
    id: "slot-9",
    label: "22:00 - 23:30 (Đêm muộn)",
    shortLabel: "22:00 - 23:30",
    periodGroup: "Tối muộn",
    start: "22:00:00",
    end: "23:30:00",
    default7v7Price: 550000,
    default11v11Price: 1400000,
  },
] as const;

export interface CostSplitOption {
  value: CostSplitType;
  label: string;
  description: string;
}

export const COST_SPLIT_OPTIONS: readonly CostSplitOption[] = [
  { value: "50-50", label: "Kèo 50-50", description: "Chia đôi đều 50% / 50%" },
  { value: "60-40", label: "Kèo 60-40", description: "Thắng 40% · Thua 60% · Hòa 50-50" },
  { value: "70-30", label: "Kèo 70-30", description: "Thắng 30% · Thua 70% · Hòa 50-50" },
  { value: "80-20", label: "Kèo 80-20", description: "Thắng 20% · Thua 80% · Hòa 50-50" },
  { value: "3-4-5", label: "Kèo 3-4-5", description: "Thắng 3/8 · Hòa 4/8 · Thua 5/8" },
  { value: "2-3-4", label: "Kèo 2-3-4", description: "Thắng 2/6 · Hòa 3/6 · Thua 4/6" },
  { value: "WINNER_FREE", label: "Thua trả hết", description: "Thắng 0đ · Thua 100% · Hòa 50-50" },
  { value: "HOST_PAYS", label: "Chủ nhà mời", description: "Chủ nhà bao sân 100%" },
  { value: "WATER", label: "Kèo nước", description: "Thua lo nước cả sân (Hòa 50-50)" },
];

export const ACTIVE_SEASON_ID = "season-2026-q4";
export const ACTIVE_SEASON_NAME = "Mùa 1 - 2026 (Q4)";

export const SAMPLE_LOCATIONS = [
  {
    id: "loc-cau-giay",
    label: "Cầu Giấy (21.0285, 105.7823)",
    latitude: 21.0285,
    longitude: 105.7823,
  },
  {
    id: "loc-thanh-xuan",
    label: "Thanh Xuân (20.9995, 105.8235)",
    latitude: 20.9995,
    longitude: 105.8235,
  },
] as const;

export const INITIAL_USERS: MockUser[] = [
  // 2 Chu san
  {
    id: "owner-1",
    fullName: "Nguyễn Văn Thành",
    nickname: "Anh Thành Sân",
    phone: "0901000001",
    password: "phui7demo",
    position: "GK",
    isVenueOwner: true,
    jerseyNumber: 1,
    shirtColor: "#0EA5E9",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "owner-2",
    fullName: "Trần Quốc Bảo",
    nickname: "Bảo Sân PKKQ",
    phone: "0901000002",
    password: "phui7demo",
    position: "CB",
    isVenueOwner: true,
    jerseyNumber: 5,
    shirtColor: "#14B8A6",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  // 7 Cau thu FC Chien Binh Cau Giay
  {
    id: "p-101",
    fullName: "Phạm Minh Đức",
    nickname: 'Đức "Nhện"',
    phone: "0912000101",
    password: "phui7demo",
    position: "GK",
    isVenueOwner: false,
    jerseyNumber: 1,
    shirtColor: "#F59E0B",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-102",
    fullName: "Lê Mạnh Hùng",
    nickname: 'Hùng "Tường Thép"',
    phone: "0912000102",
    password: "phui7demo",
    position: "CB",
    isVenueOwner: false,
    jerseyNumber: 4,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-103",
    fullName: "Nguyễn Trung Kiên",
    nickname: 'Kiên "Bê Tông"',
    phone: "0912000103",
    password: "phui7demo",
    position: "CB",
    isVenueOwner: false,
    jerseyNumber: 5,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-104",
    fullName: "Hoàng Anh Tuấn",
    nickname: 'Tuấn "Nhạc Trưởng"',
    phone: "0912000104",
    password: "phui7demo",
    position: "CM",
    isVenueOwner: false,
    jerseyNumber: 10,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-105",
    fullName: "Đỗ Văn Nam",
    nickname: 'Nam "Gió"',
    phone: "0912000105",
    password: "phui7demo",
    position: "W",
    isVenueOwner: false,
    jerseyNumber: 7,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-106",
    fullName: "Vũ Quang Huy",
    nickname: 'Huy "Cánh Trái"',
    phone: "0912000106",
    password: "phui7demo",
    position: "W",
    isVenueOwner: false,
    jerseyNumber: 11,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-107",
    fullName: "Trịnh Xuân Hải",
    nickname: 'Hải "Sát Thủ"',
    phone: "0912000107",
    password: "phui7demo",
    position: "ST",
    isVenueOwner: false,
    jerseyNumber: 9,
    shirtColor: "#22C55E",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  // 7 Cau thu FC Anh Em Thanh Xuan
  {
    id: "p-201",
    fullName: "Bùi Đức Thắng",
    nickname: 'Thắng "Găng Thép"',
    phone: "0913000201",
    password: "phui7demo",
    position: "GK",
    isVenueOwner: false,
    jerseyNumber: 1,
    shirtColor: "#F97316",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-202",
    fullName: "Đặng Văn Lâm",
    nickname: 'Lâm "Sắt"',
    phone: "0913000202",
    password: "phui7demo",
    position: "CB",
    isVenueOwner: false,
    jerseyNumber: 3,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-203",
    fullName: "Phan Hữu Phước",
    nickname: 'Phước "Lỳ"',
    phone: "0913000203",
    password: "phui7demo",
    position: "CB",
    isVenueOwner: false,
    jerseyNumber: 6,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-204",
    fullName: "Ngô Thanh Tùng",
    nickname: 'Tùng "Xavi"',
    phone: "0913000204",
    password: "phui7demo",
    position: "CM",
    isVenueOwner: false,
    jerseyNumber: 8,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-205",
    fullName: "Lý Hoàng Long",
    nickname: 'Long "Tia Chớp"',
    phone: "0913000205",
    password: "phui7demo",
    position: "W",
    isVenueOwner: false,
    jerseyNumber: 17,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-206",
    fullName: "Chu Minh Quang",
    nickname: 'Quang "Lốp"',
    phone: "0913000206",
    password: "phui7demo",
    position: "W",
    isVenueOwner: false,
    jerseyNumber: 20,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
  {
    id: "p-207",
    fullName: "Mai Tiến Dũng",
    nickname: 'Dũng "Búa"',
    phone: "0913000207",
    password: "phui7demo",
    position: "ST",
    isVenueOwner: false,
    jerseyNumber: 99,
    shirtColor: "#38BDF8",
    unpaidDebtAmount: 0,
    guestBanUntil: null,
    debtOwedToClubId: null,
  },
];

export const INITIAL_CLUBS: MockClub[] = [
  {
    id: "club-1",
    name: "FC Chiến Binh Cầu Giấy",
    shortName: "CBCG",
    district: "Cầu Giấy",
    eloPoints: 1360,
    rankTier: "GOLD",
    fairPlayAvg: 4.9,
    lateCancelUntil: null,
    bankBin: "970422",
    bankName: "MB Bank",
    bankAccountNo: "0912000104",
    bankAccountName: "HOANG ANH TUAN",
    primaryColor: "#22C55E",
    inviteCode: "684921",
  },
  {
    id: "club-2",
    name: "FC Anh Em Thanh Xuân",
    shortName: "AETX",
    district: "Thanh Xuân",
    eloPoints: 1172,
    rankTier: "SILVER",
    fairPlayAvg: 4.75,
    lateCancelUntil: null,
    bankBin: "970407",
    bankName: "Techcombank",
    bankAccountNo: "190368686868",
    bankAccountName: "NGO THANH TUNG",
    primaryColor: "#38BDF8",
    inviteCode: "392814",
  },
  {
    id: "club-3",
    name: "FC Phủi Đêm Mỹ Đình",
    shortName: "PĐMĐ",
    district: "Nam Từ Liêm",
    eloPoints: 1680,
    rankTier: "PLATINUM",
    fairPlayAvg: 4.85,
    lateCancelUntil: null,
    bankBin: "970415",
    bankName: "VietinBank",
    bankAccountNo: "102008899999",
    bankAccountName: "TRAN MINH QUANG",
    primaryColor: "#06B6D4",
    inviteCode: "517209",
  },
];

// Dam bao moi CLB chi co duy nhat 1 CAPTAIN
export const INITIAL_CLUB_MEMBERS: MockClubMember[] = [
  { clubId: "club-1", userId: "p-101", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-102", role: "VICE", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-103", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-104", role: "CAPTAIN", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-105", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-106", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-1", userId: "p-107", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-201", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-202", role: "VICE", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-203", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-204", role: "CAPTAIN", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-205", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-206", role: "MEMBER", isPrimaryClub: true },
  { clubId: "club-2", userId: "p-207", role: "MEMBER", isPrimaryClub: true },
  // 1 acc co the tham gia nhieu FC
  { clubId: "club-2", userId: "p-104", role: "MEMBER", isPrimaryClub: false },
];

export const INITIAL_PLAYER_STATS: MockPlayerStats[] = [
  {
    userId: "p-101",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 81,
    stats: { att: 45, frm: 84, attn: 92, fair: 95, imp: 86, clu: 78 },
    matchesPlayed: 12,
    goals: 0,
    assists: 1,
    cleanSheets: 4,
    mvpCount: 2,
    unlockedBadges: ["NGUOI_NHEN"],
  },
  {
    userId: "p-102",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 83,
    stats: { att: 55, frm: 82, attn: 95, fair: 90, imp: 88, clu: 84 },
    matchesPlayed: 14,
    goals: 2,
    assists: 2,
    cleanSheets: 4,
    mvpCount: 1,
    unlockedBadges: ["TUONG_THEP"],
  },
  {
    userId: "p-103",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 78,
    stats: { att: 52, frm: 79, attn: 88, fair: 92, imp: 82, clu: 75 },
    matchesPlayed: 11,
    goals: 1,
    assists: 1,
    cleanSheets: 3,
    mvpCount: 0,
    unlockedBadges: ["TUONG_THEP"],
  },
  {
    userId: "p-104",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 86,
    stats: { att: 80, frm: 88, attn: 96, fair: 94, imp: 89, clu: 85 },
    matchesPlayed: 15,
    goals: 6,
    assists: 11,
    cleanSheets: 0,
    mvpCount: 4,
    unlockedBadges: ["VUA_KIEN_TAO", "NHAC_TRUONG"],
  },
  {
    userId: "p-105",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 82,
    stats: { att: 81, frm: 84, attn: 90, fair: 88, imp: 80, clu: 79 },
    matchesPlayed: 13,
    goals: 7,
    assists: 5,
    cleanSheets: 0,
    mvpCount: 2,
    unlockedBadges: ["MAY_CHAY"],
  },
  {
    userId: "p-106",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 79,
    stats: { att: 77, frm: 80, attn: 86, fair: 90, imp: 76, clu: 74 },
    matchesPlayed: 10,
    goals: 4,
    assists: 4,
    cleanSheets: 0,
    mvpCount: 1,
    unlockedBadges: ["MAY_CHAY"],
  },
  {
    userId: "p-107",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 85,
    stats: { att: 90, frm: 86, attn: 88, fair: 87, imp: 83, clu: 82 },
    matchesPlayed: 14,
    goals: 14,
    assists: 3,
    cleanSheets: 0,
    mvpCount: 3,
    unlockedBadges: ["SAT_THU"],
  },
  {
    userId: "p-201",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 77,
    stats: { att: 42, frm: 76, attn: 90, fair: 92, imp: 80, clu: 72 },
    matchesPlayed: 10,
    goals: 0,
    assists: 0,
    cleanSheets: 2,
    mvpCount: 1,
    unlockedBadges: ["NGUOI_NHEN"],
  },
  {
    userId: "p-202",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 79,
    stats: { att: 50, frm: 77, attn: 92, fair: 89, imp: 82, clu: 76 },
    matchesPlayed: 12,
    goals: 1,
    assists: 1,
    cleanSheets: 2,
    mvpCount: 1,
    unlockedBadges: ["TUONG_THEP"],
  },
  {
    userId: "p-203",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 74,
    stats: { att: 48, frm: 72, attn: 84, fair: 86, imp: 75, clu: 70 },
    matchesPlayed: 9,
    goals: 0,
    assists: 1,
    cleanSheets: 1,
    mvpCount: 0,
    unlockedBadges: [],
  },
  {
    userId: "p-204",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 81,
    stats: { att: 74, frm: 80, attn: 94, fair: 93, imp: 83, clu: 79 },
    matchesPlayed: 12,
    goals: 4,
    assists: 8,
    cleanSheets: 0,
    mvpCount: 2,
    unlockedBadges: ["NHAC_TRUONG"],
  },
  {
    userId: "p-205",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 78,
    stats: { att: 78, frm: 79, attn: 85, fair: 88, imp: 76, clu: 74 },
    matchesPlayed: 11,
    goals: 5,
    assists: 3,
    cleanSheets: 0,
    mvpCount: 1,
    unlockedBadges: ["MAY_CHAY"],
  },
  {
    userId: "p-206",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 75,
    stats: { att: 73, frm: 74, attn: 82, fair: 87, imp: 72, clu: 71 },
    matchesPlayed: 9,
    goals: 3,
    assists: 2,
    cleanSheets: 0,
    mvpCount: 0,
    unlockedBadges: [],
  },
  {
    userId: "p-207",
    seasonId: ACTIVE_SEASON_ID,
    ovr: 82,
    stats: { att: 85, frm: 81, attn: 86, fair: 85, imp: 79, clu: 80 },
    matchesPlayed: 12,
    goals: 10,
    assists: 2,
    cleanSheets: 0,
    mvpCount: 2,
    unlockedBadges: ["SAT_THU"],
  },
];

export const INITIAL_VENUES: VenueRecord[] = [
  {
    id: "venue-1",
    ownerUserId: "owner-1",
    name: "Cụm sân Thành Phát",
    address: "Số 2 Hoàng Minh Giám, Trung Hòa, Cầu Giấy, Hà Nội",
    district: "Cầu Giấy",
    latitude: 21.0285,
    longitude: 105.7823,
    phone: "0901000001",
    googlePlaceId: "ChIJThanhPhatDemoPlaceId01",
    googleMapsUrl: "https://maps.google.com/?q=21.0285,105.7823",
    photos: [
      "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800",
      "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800",
    ],
    amenities: [
      "Đèn LED cao áp",
      "Bãi đỗ xe máy & ô tô",
      "Căng tin nước đá",
      "Thuê trọng tài",
    ],
    isActive: true,
  },
  {
    id: "venue-2",
    ownerUserId: "owner-2",
    name: "Cụm sân Phòng Không - Không Quân",
    address: "171 Trường Chinh, Khương Mai, Thanh Xuân, Hà Nội",
    district: "Thanh Xuân",
    latitude: 20.9995,
    longitude: 105.8235,
    phone: "0901000002",
    googlePlaceId: "ChIJPKKQDemoPlaceId02",
    googleMapsUrl: "https://maps.google.com/?q=20.9995,105.8235",
    photos: [
      "https://images.unsplash.com/photo-1518604666860-9ed391f76460?w=800",
    ],
    amenities: ["Đèn cao áp", "Phòng thay đồ", "Gửi xe rộng", "Nước uống"],
    isActive: true,
  },
];

export const INITIAL_PITCHES: PitchRecord[] = [
  {
    id: "pitch-11-tp",
    venueId: "venue-1",
    name: "Sân 11 Tổng (Thành Phát)",
    pitchType: "11v11",
    parentPitchId: null,
    surfaceType: "Cỏ nhân tạo FIFA Quality",
    isActive: true,
  },
  {
    id: "pitch-7a",
    venueId: "venue-1",
    name: "Sân 7A",
    pitchType: "7v7",
    parentPitchId: "pitch-11-tp",
    surfaceType: "Cỏ nhân tạo FIFA Quality",
    isActive: true,
  },
  {
    id: "pitch-7b",
    venueId: "venue-1",
    name: "Sân 7B",
    pitchType: "7v7",
    parentPitchId: "pitch-11-tp",
    surfaceType: "Cỏ nhân tạo FIFA Quality",
    isActive: true,
  },
  {
    id: "pitch-7c",
    venueId: "venue-1",
    name: "Sân 7C",
    pitchType: "7v7",
    parentPitchId: "pitch-11-tp",
    surfaceType: "Cỏ nhân tạo FIFA Quality",
    isActive: true,
  },
  {
    id: "pitch-11-pkkq",
    venueId: "venue-2",
    name: "Sân 11 Bắc (PKKQ)",
    pitchType: "11v11",
    parentPitchId: null,
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
  {
    id: "pitch-7-1",
    venueId: "venue-2",
    name: "Sân 7 số 1",
    pitchType: "7v7",
    parentPitchId: "pitch-11-pkkq",
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
  {
    id: "pitch-7-2",
    venueId: "venue-2",
    name: "Sân 7 số 2",
    pitchType: "7v7",
    parentPitchId: "pitch-11-pkkq",
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
];

export const INITIAL_PRICING_RULES: PitchPricingRuleRecord[] = INITIAL_PITCHES.flatMap(
  (pitch): PitchPricingRuleRecord[] =>
    PITCH_TIME_SLOTS.flatMap((slot): PitchPricingRuleRecord[] => {
      const basePrice =
        pitch.pitchType === "11v11"
          ? slot.default11v11Price
          : slot.default7v7Price;

      if (pitch.id === "pitch-11-tp" && slot.start === "17:30:00") {
        return [
          {
            id: `pr-${pitch.id}-${slot.id}-wknd`,
            pitchId: pitch.id,
            dayType: "WEEKEND" as const,
            startTime: slot.start,
            endTime: slot.end,
            pricePerSlot: basePrice,
            isExclusiveSlot: true,
          },
          {
            id: `pr-${pitch.id}-${slot.id}-wkdy`,
            pitchId: pitch.id,
            dayType: "WEEKDAY" as const,
            startTime: slot.start,
            endTime: slot.end,
            pricePerSlot: basePrice - 200000,
            isExclusiveSlot: false,
          },
        ];
      }

      return [
        {
          id: `pr-${pitch.id}-${slot.id}`,
          pitchId: pitch.id,
          dayType: "ALL" as const,
          startTime: slot.start,
          endTime: slot.end,
          pricePerSlot: basePrice,
          isExclusiveSlot: false,
        },
      ];
    })
);

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: "booking-1",
    pitchId: "pitch-7a",
    clubId: "club-1",
    bookedByUserId: "p-104",
    bookingDate: "2026-12-15",
    startTime: "19:00:00",
    endTime: "20:30:00",
    bookingPurpose: "FINDING_OPPONENT",
    totalPrice: 1000000,
    status: "CONFIRMED",
  },
  {
    id: "booking-2",
    pitchId: "pitch-7-1",
    clubId: "club-2",
    bookedByUserId: "p-204",
    bookingDate: "2026-12-20",
    startTime: "19:00:00",
    endTime: "20:30:00",
    bookingPurpose: "FINDING_OPPONENT",
    totalPrice: 1000000,
    status: "CONFIRMED",
  },
  {
    id: "booking-3",
    pitchId: "pitch-7b",
    clubId: "club-1",
    bookedByUserId: "p-104",
    bookingDate: "2026-12-21",
    startTime: "19:00:00",
    endTime: "20:30:00",
    bookingPurpose: "INTERNAL",
    totalPrice: 1000000,
    status: "CONFIRMED",
  },
];

export const INITIAL_MATCH_REQUESTS: MockMatchRequest[] = [
  {
    id: "req-2",
    hostClubId: "club-2",
    bookingId: "booking-2",
    venueName: "Cụm sân Phòng Không - Không Quân · Sân 7 số 1",
    district: "Thanh Xuân",
    kickoffTime: "2026-12-20T19:00:00+07:00",
    costSplit: "3-4-5",
    desiredTier: "GOLD",
    estimatedPitchFee: 1000000,
    status: "OPEN",
  },
  {
    id: "req-3",
    hostClubId: "club-1",
    bookingId: null,
    venueName: "Sân bóng PVV Trần Thái Tông",
    district: "Cầu Giấy",
    kickoffTime: "2026-12-22T20:30:00+07:00",
    costSplit: "2-3-4",
    desiredTier: "SILVER",
    estimatedPitchFee: 800000,
    status: "OPEN",
  },
  {
    id: "req-4",
    hostClubId: "club-3",
    bookingId: null,
    venueName: "Sân Mỹ Đình 2 · Khung đêm muộn",
    district: "Nam Từ Liêm",
    kickoffTime: "2026-12-23T22:00:00+07:00",
    costSplit: "WINNER_FREE",
    desiredTier: "PLATINUM",
    estimatedPitchFee: 550000,
    status: "OPEN",
  },
];

export const INITIAL_MATCHES: MockMatch[] = [
  {
    id: "match-1",
    seasonId: ACTIVE_SEASON_ID,
    matchRequestId: null,
    bookingId: "booking-1",
    venueName: "Cụm sân Thành Phát · Sân 7A",
    district: "Cầu Giấy",
    homeClubId: "club-1",
    awayClubId: "club-2",
    matchType: "FRIENDLY",
    costSplit: "3-4-5",
    kickoffTime: "2026-12-15T19:00:00+07:00",
    homeScore: 3,
    awayScore: 2,
    totalPitchFee: 800000,
    homeFeeDue: 300000,
    awayFeeDue: 500000,
    homeEloDelta: 10,
    awayEloDelta: -8,
    isRanked: true,
    status: "CONFIRMED",
    confirmedByAway: true,
    autoConfirmAt: "2026-12-16T21:00:00+07:00",
  },
  {
    id: "match-2",
    seasonId: ACTIVE_SEASON_ID,
    matchRequestId: "req-2",
    bookingId: "booking-2",
    venueName: "Cụm sân Thành Phát · Sân 7C",
    district: "Cầu Giấy",
    homeClubId: "club-1",
    awayClubId: "club-2",
    matchType: "FRIENDLY",
    costSplit: "3-4-5",
    kickoffTime: "2026-12-20T19:00:00+07:00",
    homeScore: null,
    awayScore: null,
    totalPitchFee: 1000000,
    homeFeeDue: null,
    awayFeeDue: null,
    homeEloDelta: null,
    awayEloDelta: null,
    isRanked: false,
    status: "SCHEDULED",
    confirmedByAway: false,
    autoConfirmAt: null,
  },
];

export const INITIAL_ATTENDANCES: MockAttendance[] = [
  { matchId: "match-1", userId: "p-101", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 45000, isPaid: true },
  { matchId: "match-1", userId: "p-102", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 45000, isPaid: true },
  { matchId: "match-1", userId: "p-103", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 45000, isPaid: false },
  { matchId: "match-1", userId: "p-104", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 2, isMvp: true, feeShareAmount: 45000, isPaid: true },
  { matchId: "match-1", userId: "p-105", clubId: "club-1", rsvpStatus: "GOING", goals: 1, assists: 1, isMvp: false, feeShareAmount: 45000, isPaid: true },
  { matchId: "match-1", userId: "p-106", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 45000, isPaid: false },
  { matchId: "match-1", userId: "p-107", clubId: "club-1", rsvpStatus: "GOING", goals: 2, assists: 0, isMvp: false, feeShareAmount: 45000, isPaid: true },

  { matchId: "match-1", userId: "p-201", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 75000, isPaid: true },
  { matchId: "match-1", userId: "p-202", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 75000, isPaid: true },
  { matchId: "match-1", userId: "p-203", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 75000, isPaid: false },
  { matchId: "match-1", userId: "p-204", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 2, isMvp: false, feeShareAmount: 75000, isPaid: true },
  { matchId: "match-1", userId: "p-205", clubId: "club-2", rsvpStatus: "GOING", goals: 1, assists: 0, isMvp: false, feeShareAmount: 75000, isPaid: false },
  { matchId: "match-1", userId: "p-206", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 75000, isPaid: false },
  { matchId: "match-1", userId: "p-207", clubId: "club-2", rsvpStatus: "GOING", goals: 1, assists: 0, isMvp: true, feeShareAmount: 75000, isPaid: true },

  // Match 2: Doi nha dang thieu 1 nguoi (6/7)
  { matchId: "match-2", userId: "p-101", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-102", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-103", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-104", clubId: "club-1", rsvpStatus: "MAYBE", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-105", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-106", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-107", clubId: "club-1", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },

  { matchId: "match-2", userId: "p-201", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-202", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-203", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-204", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-205", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-206", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
  { matchId: "match-2", userId: "p-207", clubId: "club-2", rsvpStatus: "GOING", goals: 0, assists: 0, isMvp: false, feeShareAmount: 0, isPaid: false },
];

export const INITIAL_VOTES: MockVote[] = [
  { id: "v-1", matchId: "match-1", voterId: "p-105", targetUserId: "p-104", voteType: "MVP" },
  { id: "v-2", matchId: "match-1", voterId: "p-107", targetUserId: "p-104", voteType: "MVP" },
  { id: "v-3", matchId: "match-1", voterId: "p-205", targetUserId: "p-207", voteType: "MVP" },
];

export const INITIAL_REVIEWS: MockClubReview[] = [
  {
    id: "rev-1",
    matchId: "match-1",
    reviewerClubId: "club-1",
    targetClubId: "club-2",
    fairPlayScore: 5,
    comment: "Anh em Thanh Xuân đá rất sạch, đúng giờ và vui vẻ!",
  },
  {
    id: "rev-2",
    matchId: "match-1",
    reviewerClubId: "club-2",
    targetClubId: "club-1",
    fairPlayScore: 5,
    comment: "Đội Cầu Giấy đá nét, fair-play, hẹn tái đấu lượt về.",
  },
];

export const INITIAL_GUEST_CALLOUTS: GuestCalloutRecord[] = [
  {
    id: "guest-1",
    clubId: "club-1",
    matchId: "match-2",
    venueName: "Cụm sân Thành Phát · Sân 7C",
    district: "Cầu Giấy",
    kickoffTime: "2026-12-20T19:00:00+07:00",
    positionNeeded: "ANY",
    slotsNeeded: 2,
    feeContribution: 60000,
    note: "Đội thiếu người đá giao lưu kèo 3-4-5. Đã có Quang Lốp nhận 1 slot, còn 1 slot trống.",
    claimedUserIds: ["p-206"],
    paidUserIds: [],
    defaultedUserIds: [],
    status: "OPEN",
  },
  {
    id: "guest-2",
    clubId: "club-2",
    matchId: null,
    venueName: "Cụm sân PKKQ · Sân 7 số 1",
    district: "Thanh Xuân",
    kickoffTime: "2026-12-22T17:30:00+07:00",
    positionNeeded: "GK",
    slotsNeeded: 1,
    feeContribution: 0,
    note: "Tuyển 1 Thủ môn bắt cứng — MIỄN PHÍ 100% tiền sân + nước!",
    claimedUserIds: [],
    paidUserIds: [],
    defaultedUserIds: [],
    status: "OPEN",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    type: "MATCH_INVITE",
    title: "Lịch đấu mới: CBCG vs AETX",
    message:
      "19:00 ngày 20/12 tại Cụm sân Thành Phát · Sân 7C (Kèo 3-4-5). Điểm danh ngay để đủ 7 người tính Rank!",
    createdAt: "2026-12-18T20:00:00+07:00",
    isRead: false,
    matchId: "match-2",
    clubId: "club-1",
    rsvpResponse: null,
  },
  {
    id: "notif-2",
    type: "ELO_UPDATE",
    title: "Biến động Elo CLB: +10 điểm",
    message:
      "FC Chiến Binh Cầu Giấy thắng 3-2 trước FC Anh Em Thanh Xuân → 1.350 ➔ 1.360 Elo (Rank Vàng).",
    createdAt: "2026-12-16T21:05:00+07:00",
    isRead: false,
    matchId: "match-1",
    clubId: "club-1",
  },
  {
    id: "notif-3",
    type: "STATS_UPDATE",
    title: "Thẻ cầu thủ tăng chỉ số · OVR 86",
    message:
      "Bạn nhận được danh hiệu MVP trận đấu & 2 kiến tạo! ATT 80 · FRM 88 · FAIR 94 · IMP 89.",
    createdAt: "2026-12-16T21:10:00+07:00",
    isRead: true,
    matchId: "match-1",
  },
];

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}đ`;
}

export function formatMatchDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function getCostSplitLabel(split: CostSplitType): string {
  return (
    COST_SPLIT_OPTIONS.find((item) => item.value === split)?.label ?? split
  );
}

export function getCostSplitDescription(split: CostSplitType): string {
  return (
    COST_SPLIT_OPTIONS.find((item) => item.value === split)?.description ?? ""
  );
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
