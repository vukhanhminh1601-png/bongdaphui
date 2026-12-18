"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  LocateFixed,
  Lock,
  MapPin,
  X,
} from "lucide-react";
import type {
  BookingPurpose,
  CostSplitType,
  PitchRecord,
} from "@/shared/types";
import {
  checkPitchAvailability,
  filterVenuesByRadius,
  SUPPORTED_RADIUS_KM,
} from "@/features/venues-booking/venues";
import { useAppState } from "@/shared/auth-context";
import {
  COST_SPLIT_OPTIONS,
  formatVnd,
  PITCH_TIME_SLOTS,
  SAMPLE_LOCATIONS,
} from "@/shared/mock-data";

export default function VenuesPage() {
  const router = useRouter();
  const {
    venues,
    pitches,
    pricingRules,
    bookings,
    clubs,
    activeClub,
    createBooking,
  } = useAppState();

  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
    label: string;
  }>({
    latitude: SAMPLE_LOCATIONS[0].latitude,
    longitude: SAMPLE_LOCATIONS[0].longitude,
    label: SAMPLE_LOCATIONS[0].label,
  });

  const [radiusKm, setRadiusKm] = useState<number>(5);
  // Mac dinh chon Thu 7 (2026-12-19) de test ngay khoa gio co dinh San 11 luc 17:30-19:00
  const [selectedDate, setSelectedDate] = useState("2026-12-19");
  const [slotIndex, setSlotIndex] = useState(5); // 17:30 - 19:00
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
    matchId?: string;
  } | null>(null);

  // Booking modal state
  const [bookingTarget, setBookingTarget] = useState<{
    pitch: PitchRecord;
    price: number;
  } | null>(null);
  const [purpose, setPurpose] = useState<BookingPurpose>("FINDING_OPPONENT");
  const [costSplit, setCostSplit] = useState<CostSplitType>("3-4-5");
  const opponentOptions = clubs.filter((c) => c.id !== activeClub?.id);
  const [awayClubId, setAwayClubId] = useState<string>(
    opponentOptions[0]?.id ?? ""
  );
  const [externalOpponentName, setExternalOpponentName] = useState("");

  const activeSlot = PITCH_TIME_SLOTS[slotIndex] ?? PITCH_TIME_SLOTS[5];
  const nearbyVenues = filterVenuesByRadius(venues, userCoords, radiusKm);

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Trình duyệt không hỗ trợ GPS. Đang dùng vị trí mẫu Hà Nội.");
      return;
    }
    setGpsStatus("Đang lấy tọa độ GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          label: `GPS của bạn (${pos.coords.latitude.toFixed(
            4
          )}, ${pos.coords.longitude.toFixed(4)})`,
        });
        setGpsStatus("Đã cập nhật vị trí GPS thực tế!");
      },
      () => {
        setGpsStatus(
          "Chưa cấp quyền GPS — giữ vị trí mẫu Cầu Giấy để bạn trải nghiệm."
        );
      }
    );
  };

  const getSlotPrice = (pitchId: string): number => {
    const dayNum = new Date(`${selectedDate}T00:00:00Z`).getUTCDay();
    const dayType = dayNum === 0 || dayNum === 6 ? "WEEKEND" : "WEEKDAY";
    const rule =
      pricingRules.find(
        (r) =>
          r.pitchId === pitchId &&
          r.dayType === dayType &&
          r.startTime <= activeSlot.start &&
          r.endTime >= activeSlot.end
      ) ??
      pricingRules.find(
        (r) =>
          r.pitchId === pitchId &&
          r.dayType === "ALL" &&
          r.startTime <= activeSlot.start &&
          r.endTime >= activeSlot.end
      );
    return rule?.pricePerSlot ?? activeSlot.default7v7Price;
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget || !activeClub) return;

    const res = createBooking({
      pitchId: bookingTarget.pitch.id,
      clubId: activeClub.id,
      bookingDate: selectedDate,
      startTime: activeSlot.start,
      endTime: activeSlot.end,
      bookingPurpose: purpose,
      totalPrice: bookingTarget.price,
      costSplit,
      awayClubId: purpose === "HAS_OPPONENT" ? awayClubId || null : null,
      externalOpponentName:
        purpose === "HAS_OPPONENT" && !awayClubId
          ? externalOpponentName
          : undefined,
    });
    setFeedback({ ok: res.ok, text: res.message, matchId: res.matchId });
    if (res.ok) {
      setBookingTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold text-white">
          Tìm Sân Quanh Đây &amp; Ghép Sân 7 ↔ 11
        </h1>
        <p className="text-xs text-slate-400">
          Quét GPS 2–10km · Đủ 9 khung giờ (06:00–23:30) · Xem ảnh &amp; đặt sân
        </p>
      </div>

      {/* GPS + Radius Control */}
      <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate text-xs text-slate-300">
            <span className="font-bold text-emerald-400">Vị trí: </span>
            {userCoords.label}
          </div>
          <button
            type="button"
            onClick={handleUseBrowserGps}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            GPS của tôi
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {SAMPLE_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() =>
                setUserCoords({
                  latitude: loc.latitude,
                  longitude: loc.longitude,
                  label: loc.label,
                })
              }
              className="shrink-0 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:border-emerald-500/40"
            >
              Đặt mốc: {loc.label.split(" ")[0]} {loc.label.split(" ")[1]}
            </button>
          ))}
        </div>

        {gpsStatus && <p className="text-[11px] text-amber-300">{gpsStatus}</p>}

        {/* Radius Pills 2km / 3km / 5km / 10km */}
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {SUPPORTED_RADIUS_KM.map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => setRadiusKm(km)}
              className={`min-h-[36px] rounded-xl text-xs font-extrabold transition ${
                radiusKm === km
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              {km} km
            </button>
          ))}
        </div>

        {/* Date Picker */}
        <div className="pt-1">
          <label className="mb-1 flex items-center gap-1 text-[11px] text-slate-400">
            <Calendar className="h-3 w-3" />
            Ngày đá
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white"
          />
        </div>

        {/* 9 Time Slots Grid (06:00 -> 23:30) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Chọn 1 trong 9 khung giờ đá:
            </span>
            <span className="font-bold text-amber-300">
              {activeSlot.periodGroup}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {PITCH_TIME_SLOTS.map((s, idx) => {
              const selected = idx === slotIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlotIndex(idx)}
                  className={`rounded-xl border px-2 py-1.5 text-center transition ${
                    selected
                      ? "border-amber-400 bg-amber-400/20 text-amber-200"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="text-[11px] font-extrabold">
                    {s.shortLabel}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {s.periodGroup} · {Math.round(s.default7v7Price / 1000)}k
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
            feedback.ok
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
          }`}
        >
          <div>{feedback.text}</div>
          {feedback.ok && purpose === "FINDING_OPPONENT" && (
            <button
              type="button"
              onClick={() => router.push("/matches")}
              className="mt-1.5 text-[11px] font-extrabold text-amber-300 underline"
            >
              Xem kèo vừa đăng trên Bảng Kèo →
            </button>
          )}
          {feedback.ok && feedback.matchId && (
            <button
              type="button"
              onClick={() => router.push(`/matches/${feedback.matchId}`)}
              className="mt-1.5 text-[11px] font-extrabold text-amber-300 underline"
            >
              Mở phòng trận đấu để điểm danh &amp; chia tiền →
            </button>
          )}
        </div>
      )}

      {/* Venues List */}
      <section className="space-y-4">
        <div className="text-xs font-bold text-slate-400 uppercase">
          Tìm thấy {nearbyVenues.length} cụm sân trong bán kính {radiusKm}km
        </div>

        {nearbyVenues.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            Không có cụm sân nào trong bán kính {radiusKm}km. Hãy tăng lên{" "}
            <strong>10 km</strong> để xem thêm sân lân cận!
          </div>
        ) : (
          nearbyVenues.map((venue) => {
            const venuePitches = pitches.filter((p) => p.venueId === venue.id);
            return (
              <article
                key={venue.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90"
              >
                {venue.photos[0] && (
                  <div className="relative h-36 w-full bg-slate-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={venue.photos[0]}
                      alt={venue.name}
                      className="h-full w-full object-cover opacity-85"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-400 backdrop-blur">
                      Cách {venue.distanceKm.toFixed(2)} km
                    </span>
                  </div>
                )}

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-white">
                        {venue.name}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        {venue.address}
                      </p>
                    </div>
                    {venue.googleMapsUrl && (
                      <a
                        href={venue.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-bold text-sky-400 hover:border-sky-500/50"
                      >
                        Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {venue.amenities.map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      Tình trạng sân ({selectedDate} · {activeSlot.shortLabel})
                    </div>

                    {venuePitches.map((pitch) => {
                      const price = getSlotPrice(pitch.id);
                      const avail = checkPitchAvailability({
                        pitch,
                        allVenuePitches: venuePitches,
                        bookings,
                        pricingRules,
                        date: selectedDate,
                        startTime: activeSlot.start,
                        endTime: activeSlot.end,
                      });

                      const existingBooking = bookings.find(
                        (b) =>
                          b.pitchId === pitch.id &&
                          b.bookingDate === selectedDate &&
                          b.status !== "CANCELLED" &&
                          b.startTime < activeSlot.end &&
                          b.endTime > activeSlot.start
                      );

                      let statusLabel = "Trống · Bấm đặt";
                      if (!avail.available) {
                        if (avail.reason === "EXCLUSIVE_11V11_SLOT") {
                          statusLabel = "Khung giờ cố định chỉ nhận Sân 11";
                        } else if (avail.reason === "PARENT_PITCH_BOOKED") {
                          statusLabel = "Khóa do Sân 11 tổng đã đặt";
                        } else if (avail.reason === "CHILD_PITCH_BOOKED") {
                          statusLabel = "Khóa do có Sân 7 con đã đặt";
                        } else if (existingBooking) {
                          statusLabel =
                            existingBooking.bookingPurpose === "FINDING_OPPONENT"
                              ? "Đã đặt · Đang tìm đối"
                              : existingBooking.bookingPurpose === "HAS_OPPONENT"
                                ? "Đã đặt · Đã có đối"
                                : "Đã đặt · Đá nội bộ";
                        } else {
                          statusLabel = "Đã có lịch";
                        }
                      }

                      return (
                        <div
                          key={pitch.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                            avail.available
                              ? "border-emerald-500/35 bg-emerald-500/5"
                              : "border-slate-800 bg-slate-950/90"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-extrabold text-white">
                                {pitch.name}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  pitch.pitchType === "11v11"
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "bg-sky-500/15 text-sky-300"
                                }`}
                              >
                                {pitch.pitchType === "11v11" ? "Sân 11" : "Sân 7"}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] font-semibold text-slate-400">
                              {formatVnd(price)} ·{" "}
                              <span
                                className={
                                  avail.available
                                    ? "text-emerald-400"
                                    : "text-amber-300"
                                }
                              >
                                {statusLabel}
                              </span>
                            </div>
                          </div>

                          {avail.available ? (
                            <button
                              type="button"
                              onClick={() => setBookingTarget({ pitch, price })}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Đặt sân
                            </button>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-400">
                              <Lock className="h-3 w-3" />
                              Khóa
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Booking Modal */}
      {bookingTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Đặt sân bóng"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
        >
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-700 bg-slate-900 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Đặt {bookingTarget.pitch.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedDate} · {activeSlot.shortLabel} ·{" "}
                  <strong className="text-emerald-400">
                    {formatVnd(bookingTarget.price)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                aria-label="Đóng"
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300">
                Mục đích đặt sân
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPurpose("FINDING_OPPONENT")}
                  className={`rounded-xl border p-2 text-left text-[11px] transition ${
                    purpose === "FINDING_OPPONENT"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  <div className="font-extrabold">Tìm đối</div>
                  <div className="mt-0.5 text-[9px] opacity-80">
                    Đẩy lên Bảng Kèo
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose("HAS_OPPONENT")}
                  className={`rounded-xl border p-2 text-left text-[11px] transition ${
                    purpose === "HAS_OPPONENT"
                      ? "border-sky-400 bg-sky-500/15 text-sky-300"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  <div className="font-extrabold">Đã có đối</div>
                  <div className="mt-0.5 text-[9px] opacity-80">
                    Tạo trận, không rao
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose("INTERNAL")}
                  className={`rounded-xl border p-2 text-left text-[11px] transition ${
                    purpose === "INTERNAL"
                      ? "border-amber-400 bg-amber-500/15 text-amber-300"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  <div className="font-extrabold">Đá nội bộ</div>
                  <div className="mt-0.5 text-[9px] opacity-80">
                    Chỉ khóa lịch sân
                  </div>
                </button>
              </div>
            </div>

            {purpose === "HAS_OPPONENT" && (
              <div className="space-y-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5">
                <label className="block text-[11px] font-bold text-sky-300">
                  Chọn CLB đối thủ đã hẹn
                </label>
                <select
                  value={awayClubId}
                  onChange={(e) => setAwayClubId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  {opponentOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.eloPoints} Elo)
                    </option>
                  ))}
                  <option value="">Đối ngoài hệ thống (chưa có app)</option>
                </select>
                {!awayClubId && (
                  <input
                    type="text"
                    value={externalOpponentName}
                    onChange={(e) => setExternalOpponentName(e.target.value)}
                    placeholder="Tên đội bạn (VD: FC Anh Em Văn Quán)"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  />
                )}
              </div>
            )}

            {(purpose === "FINDING_OPPONENT" || purpose === "HAS_OPPONENT") && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Chọn kèo tiền sân (9 loại kèo phủi VN)
                </label>
                <select
                  value={costSplit}
                  onChange={(e) => setCostSplit(e.target.value as CostSplitType)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {COST_SPLIT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Xác nhận đặt sân ({activeClub?.shortName})
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
