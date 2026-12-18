import { describe, expect, it } from "vitest";
import type {
  BookingRecord,
  PitchPricingRuleRecord,
  PitchRecord,
  VenueRecord,
} from "@/shared/types";
import {
  calculateDistanceKm,
  checkPitchAvailability,
  filterVenuesByRadius,
} from "@/features/venues-booking/venues";

const venues: VenueRecord[] = [
  {
    id: "v-thanh-phat",
    ownerUserId: "owner-1",
    name: "Cụm sân Thành Phát",
    address: "Số 2 Hoàng Minh Giám",
    district: "Cầu Giấy",
    latitude: 21.0285,
    longitude: 105.7823,
    photos: [],
    amenities: [],
    isActive: true,
  },
  {
    id: "v-pkkq",
    ownerUserId: "owner-2",
    name: "Cụm sân PKKQ",
    address: "171 Trường Chinh",
    district: "Thanh Xuân",
    latitude: 20.9995,
    longitude: 105.8235,
    photos: [],
    amenities: [],
    isActive: true,
  },
];

const pitches: PitchRecord[] = [
  {
    id: "p-11",
    venueId: "v-thanh-phat",
    name: "Sân 11 Tổng",
    pitchType: "11v11",
    parentPitchId: null,
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
  {
    id: "p-7a",
    venueId: "v-thanh-phat",
    name: "Sân 7A",
    pitchType: "7v7",
    parentPitchId: "p-11",
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
  {
    id: "p-7b",
    venueId: "v-thanh-phat",
    name: "Sân 7B",
    pitchType: "7v7",
    parentPitchId: "p-11",
    surfaceType: "Cỏ nhân tạo",
    isActive: true,
  },
];

const pricingRules: PitchPricingRuleRecord[] = [
  {
    id: "r-weekend-11",
    pitchId: "p-11",
    dayType: "WEEKEND",
    startTime: "17:30:00",
    endTime: "19:00:00",
    pricePerSlot: 2_200_000,
    isExclusiveSlot: true,
  },
];

const bookings: BookingRecord[] = [
  {
    id: "b-internal-7b",
    pitchId: "p-7b",
    clubId: "club-1",
    bookedByUserId: "u-1",
    bookingDate: "2026-12-21", // Monday
    startTime: "19:00:00",
    endTime: "20:30:00",
    bookingPurpose: "INTERNAL",
    totalPrice: 800_000,
    status: "CONFIRMED",
  },
  {
    id: "b-11-wed",
    pitchId: "p-11",
    clubId: "club-1",
    bookedByUserId: "u-1",
    bookingDate: "2026-12-23", // Wednesday
    startTime: "19:00:00",
    endTime: "20:30:00",
    bookingPurpose: "FINDING_OPPONENT",
    totalPrice: 2_000_000,
    status: "CONFIRMED",
  },
];

describe("Venues GPS & 7v7 <-> 11v11 Cross-Lock Engine", () => {
  it("filters venues by GPS radius (2km / 3km / 5km / 10km)", () => {
    const userAtCauGiay = { latitude: 21.0285, longitude: 105.7823 };
    const dist = calculateDistanceKm(21.0285, 105.7823, 20.9995, 105.8235);
    expect(dist).toBeGreaterThan(5);
    expect(dist).toBeLessThan(6);

    const within5km = filterVenuesByRadius(venues, userAtCauGiay, 5);
    expect(within5km.map((v) => v.id)).toEqual(["v-thanh-phat"]);

    const within10km = filterVenuesByRadius(venues, userAtCauGiay, 10);
    expect(within10km.map((v) => v.id)).toEqual(["v-thanh-phat", "v-pkkq"]);
  });

  it("blocks booking 11v11 when a child 7v7 pitch is booked (e.g. internal 7v7 booking)", () => {
    const res11 = checkPitchAvailability({
      pitch: pitches[0], // Sân 11 Tổng
      allVenuePitches: pitches,
      bookings,
      pricingRules,
      date: "2026-12-21",
      startTime: "19:00:00",
      endTime: "20:30:00",
    });
    expect(res11).toEqual({ available: false, reason: "CHILD_PITCH_BOOKED" });

    // Sibling 7A remains free on that slot
    const res7a = checkPitchAvailability({
      pitch: pitches[1],
      allVenuePitches: pitches,
      bookings,
      pricingRules,
      date: "2026-12-21",
      startTime: "19:00:00",
      endTime: "20:30:00",
    });
    expect(res7a).toEqual({ available: true });
  });

  it("blocks booking 7v7 when parent 11v11 is booked or during exclusive 11v11 weekend slot", () => {
    const wed7a = checkPitchAvailability({
      pitch: pitches[1], // Sân 7A
      allVenuePitches: pitches,
      bookings,
      pricingRules,
      date: "2026-12-23",
      startTime: "19:00:00",
      endTime: "20:30:00",
    });
    expect(wed7a).toEqual({ available: false, reason: "PARENT_PITCH_BOOKED" });

    // Saturday 2026-12-19 17:30-19:00 is exclusive 11v11 slot
    const sat7a = checkPitchAvailability({
      pitch: pitches[1],
      allVenuePitches: pitches,
      bookings,
      pricingRules,
      date: "2026-12-19",
      startTime: "17:30:00",
      endTime: "19:00:00",
    });
    expect(sat7a).toEqual({ available: false, reason: "EXCLUSIVE_11V11_SLOT" });

    // Sân 11 Tổng itself is available in its exclusive weekend slot
    const sat11 = checkPitchAvailability({
      pitch: pitches[0],
      allVenuePitches: pitches,
      bookings,
      pricingRules,
      date: "2026-12-19",
      startTime: "17:30:00",
      endTime: "19:00:00",
    });
    expect(sat11).toEqual({ available: true });
  });
});
