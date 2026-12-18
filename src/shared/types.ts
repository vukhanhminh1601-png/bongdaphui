export type PlayerPosition = "GK" | "CB" | "W" | "CM" | "ST";
export type ClubRole = "CAPTAIN" | "VICE" | "MEMBER";
export type RankTier =
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "PLATINUM"
  | "DIAMOND"
  | "MASTER";

export type CostSplitType =
  | "50-50"
  | "60-40"
  | "70-30"
  | "80-20"
  | "3-4-5"
  | "2-3-4"
  | "WINNER_FREE"
  | "HOST_PAYS"
  | "WATER";

export type CardStyleId =
  | "CLASSIC_BRONZE"
  | "SILVER_STRIKER"
  | "GOLD_TOTY"
  | "PLATINUM_ELITE"
  | "DIAMOND_PRISM"
  | "MASTER_ICON";

export type GuestPositionNeed = "ANY" | PlayerPosition;

export interface GuestCalloutRecord {
  id: string;
  clubId: string;
  matchId: string | null;
  venueName: string;
  district: string;
  kickoffTime: string;
  positionNeeded: GuestPositionNeed;
  slotsNeeded: number;
  feeContribution: number;
  note: string;
  claimedUserIds: string[];
  paidUserIds: string[];
  defaultedUserIds: string[];
  status: "OPEN" | "FILLED";
}

export type AppNotificationType =
  | "MATCH_INVITE"
  | "ELO_UPDATE"
  | "STATS_UPDATE"
  | "DEBT_WARNING"
  | "CLUB_EVENT";

export interface AppNotification {
  id: string;
  type: AppNotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  matchId?: string;
  clubId?: string;
  rsvpResponse?: RsvpStatus | null;
}

export type MatchType = "FRIENDLY" | "TOURNAMENT";
export type MatchStatus =
  | "SCHEDULED"
  | "PENDING_CONFIRM"
  | "CONFIRMED"
  | "DISPUTED"
  | "CANCELLED";

export type RsvpStatus = "GOING" | "ABSENT" | "MAYBE";

export type VoteType =
  | "MVP"
  | "TAG_MAY_CHAY"
  | "TAG_TUONG_THEP"
  | "TAG_VUA_KIEN_TAO"
  | "TAG_SAT_THU"
  | "TAG_NGUOI_NHEN"
  | "TAG_NHAC_TRUONG";

export type BadgeCode =
  | "MAY_CHAY"
  | "TUONG_THEP"
  | "VUA_KIEN_TAO"
  | "SAT_THU"
  | "NGUOI_NHEN"
  | "NHAC_TRUONG";

export type PitchType = "7v7" | "11v11";
export type DayType = "WEEKDAY" | "WEEKEND" | "ALL";
export type BookingPurpose = "FINDING_OPPONENT" | "HAS_OPPONENT" | "INTERNAL";
export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export interface SixPlayerStats {
  att: number;
  frm: number;
  attn: number;
  fair: number;
  imp: number;
  clu: number;
}

export interface VenueRecord {
  id: string;
  ownerUserId: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  phone?: string | null;
  googlePlaceId?: string | null;
  googleMapsUrl?: string | null;
  photos: string[];
  amenities: string[];
  isActive: boolean;
}

export interface PitchRecord {
  id: string;
  venueId: string;
  name: string;
  pitchType: PitchType;
  parentPitchId: string | null;
  surfaceType: string;
  isActive: boolean;
}

export interface PitchPricingRuleRecord {
  id: string;
  pitchId: string;
  dayType: DayType;
  startTime: string; // HH:MM or HH:MM:SS
  endTime: string; // HH:MM or HH:MM:SS
  pricePerSlot: number;
  isExclusiveSlot: boolean;
}

export interface BookingRecord {
  id: string;
  pitchId: string;
  clubId: string;
  bookedByUserId: string;
  bookingDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM or HH:MM:SS
  endTime: string; // HH:MM or HH:MM:SS
  bookingPurpose: BookingPurpose;
  totalPrice: number;
  status: BookingStatus;
}
