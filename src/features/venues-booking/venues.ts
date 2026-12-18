import type {
  BookingRecord,
  DayType,
  PitchPricingRuleRecord,
  PitchRecord,
  VenueRecord,
} from "@/shared/types";

export const SUPPORTED_RADIUS_KM = [2, 3, 5, 10] as const;
export type SupportedRadiusKm = (typeof SUPPORTED_RADIUS_KM)[number];

const EARTH_RADIUS_KM = 6371.0;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Calculate great-circle distance in kilometers between two GPS coordinates using Haversine. */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.asin(Math.sqrt(Math.min(1, a)));
  return EARTH_RADIUS_KM * c;
}

export interface VenueWithDistance extends VenueRecord {
  distanceKm: number;
}

/** Filter active venues within radiusKm of userLocation and sort closest-first. */
export function filterVenuesByRadius(
  venues: VenueRecord[],
  userLocation: { latitude: number; longitude: number },
  radiusKm: number
): VenueWithDistance[] {
  return venues
    .filter((v) => v.isActive)
    .map((venue) => ({
      ...venue,
      distanceKm: calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        venue.latitude,
        venue.longitude
      ),
    }))
    .filter((venue) => venue.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

function parseTimeToMinutes(time: string): number {
  const [hoursStr = "0", minsStr = "0"] = time.split(":");
  return Number(hoursStr) * 60 + Number(minsStr);
}

function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  const s1 = parseTimeToMinutes(aStart);
  const e1 = parseTimeToMinutes(aEnd);
  const s2 = parseTimeToMinutes(bStart);
  const e2 = parseTimeToMinutes(bEnd);
  return s1 < e2 && e1 > s2;
}

function getDayTypeForDate(dateStr: string): Exclude<DayType, "ALL"> {
  const [year, month, day] = dateStr.split("-").map(Number);
  const utcDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return utcDay === 0 || utcDay === 6 ? "WEEKEND" : "WEEKDAY";
}

export type PitchUnavailableReason =
  | "INVALID_TIME_RANGE"
  | "PITCH_INACTIVE"
  | "DIRECT_BOOKING_CONFLICT"
  | "CHILD_PITCH_BOOKED"
  | "PARENT_PITCH_BOOKED"
  | "EXCLUSIVE_11V11_SLOT";

export interface CheckPitchAvailabilityInput {
  pitch: PitchRecord;
  allVenuePitches: PitchRecord[];
  bookings: BookingRecord[];
  pricingRules: PitchPricingRuleRecord[];
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM or HH:MM:SS
  endTime: string; // HH:MM or HH:MM:SS
}

export interface CheckPitchAvailabilityResult {
  available: boolean;
  reason?: PitchUnavailableReason;
}

/** Check pitch slot availability enforcing 7v7 <-> 11v11 cross-locking and exclusive 11v11 slots. */
export function checkPitchAvailability(
  input: CheckPitchAvailabilityInput
): CheckPitchAvailabilityResult {
  if (
    parseTimeToMinutes(input.endTime) <= parseTimeToMinutes(input.startTime)
  ) {
    return { available: false, reason: "INVALID_TIME_RANGE" };
  }

  if (!input.pitch.isActive) {
    return { available: false, reason: "PITCH_INACTIVE" };
  }

  const activeDayBookings = input.bookings.filter(
    (b) =>
      b.status !== "CANCELLED" &&
      b.bookingDate === input.date &&
      timesOverlap(b.startTime, b.endTime, input.startTime, input.endTime)
  );

  // 1. Direct conflict on this pitch
  if (activeDayBookings.some((b) => b.pitchId === input.pitch.id)) {
    return { available: false, reason: "DIRECT_BOOKING_CONFLICT" };
  }

  // 2. Booking an 11v11 pitch is blocked if any child 7v7 pitch is booked in this slot
  if (input.pitch.pitchType === "11v11") {
    const childIds = new Set(
      input.allVenuePitches
        .filter((p) => p.parentPitchId === input.pitch.id)
        .map((p) => p.id)
    );
    if (activeDayBookings.some((b) => childIds.has(b.pitchId))) {
      return { available: false, reason: "CHILD_PITCH_BOOKED" };
    }
  }

  // 3. Booking a 7v7 pitch linked to a parent 11v11 pitch is blocked by parent bookings or exclusive 11v11 slots
  if (input.pitch.pitchType === "7v7" && input.pitch.parentPitchId) {
    const parentId = input.pitch.parentPitchId;

    if (activeDayBookings.some((b) => b.pitchId === parentId)) {
      return { available: false, reason: "PARENT_PITCH_BOOKED" };
    }

    const dayType = getDayTypeForDate(input.date);
    const hasExclusiveSlot = input.pricingRules.some(
      (rule) =>
        rule.pitchId === parentId &&
        rule.isExclusiveSlot &&
        (rule.dayType === dayType || rule.dayType === "ALL") &&
        timesOverlap(
          rule.startTime,
          rule.endTime,
          input.startTime,
          input.endTime
        )
    );

    if (hasExclusiveSlot) {
      return { available: false, reason: "EXCLUSIVE_11V11_SLOT" };
    }
  }

  return { available: true };
}
