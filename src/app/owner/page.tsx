"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  Lock,
  Plus,
  Save,
  Settings,
  Trash2,
  Unlock,
} from "lucide-react";
import type {
  BookingPurpose,
  DayType,
  PitchRecord,
  PitchType,
} from "@/shared/types";
import { checkPitchAvailability } from "@/features/venues-booking/venues";
import { useAppState } from "@/shared/auth-context";
import { formatVnd, PITCH_TIME_SLOTS } from "@/shared/mock-data";

export default function OwnerPortalPage() {
  const {
    currentUser,
    venues,
    pitches,
    pricingRules,
    bookings,
    clubs,
    loginByPhone,
    createBooking,
    cancelBooking,
    upsertPricingRule,
    updateDefaultSlotPrices,
    addVenuePhoto,
    removeVenuePhoto,
  } = useAppState();

  const ownerVenues = currentUser?.isVenueOwner
    ? venues.filter((v) => v.ownerUserId === currentUser.id)
    : venues;
  const fallbackVenues = ownerVenues.length > 0 ? ownerVenues : venues;

  const [selectedVenueId, setSelectedVenueId] = useState(
    fallbackVenues[0]?.id ?? "venue-1"
  );
  const [selectedDate, setSelectedDate] = useState("2026-12-19");
  const [activeTab, setActiveTab] = useState<"schedule" | "pricing" | "photos">(
    "schedule"
  );
  const [configDayType, setConfigDayType] = useState<DayType>("ALL");
  const [pricePitchType, setPricePitchType] = useState<PitchType>("7v7");
  const [slotPricesDraft, setSlotPricesDraft] = useState<
    Record<string, number>
  >(() =>
    Object.fromEntries(
      PITCH_TIME_SLOTS.map((s) => [s.start, s.default7v7Price])
    )
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Quick walk-in / phone booking state
  const [walkInTarget, setWalkInTarget] = useState<{
    pitch: PitchRecord;
    start: string;
    end: string;
    price: number;
  } | null>(null);
  const [walkInClubId, setWalkInClubId] = useState(clubs[0]?.id ?? "club-1");
  const [walkInPurpose, setWalkInPurpose] =
    useState<BookingPurpose>("INTERNAL");

  const activeVenue =
    fallbackVenues.find((v) => v.id === selectedVenueId) ?? fallbackVenues[0];
  const venuePitches = useMemo(
    () => pitches.filter((p) => p.venueId === activeVenue.id),
    [pitches, activeVenue.id]
  );
  const pitch11 = useMemo(
    () => venuePitches.find((p) => p.pitchType === "11v11"),
    [venuePitches]
  );

  useEffect(() => {
    const samplePitch =
      pricePitchType === "11v11"
        ? pitch11
        : venuePitches.find((p) => p.pitchType === "7v7");
    const nextDraft: Record<string, number> = {};
    for (const slot of PITCH_TIME_SLOTS) {
      const matched =
        (samplePitch &&
          pricingRules.find(
            (r) =>
              r.pitchId === samplePitch.id &&
              r.dayType === configDayType &&
              r.startTime === slot.start
          )) ??
        (samplePitch &&
          pricingRules.find(
            (r) =>
              r.pitchId === samplePitch.id &&
              r.dayType === "ALL" &&
              r.startTime === slot.start
          ));
      nextDraft[slot.start] =
        matched?.pricePerSlot ??
        (pricePitchType === "11v11"
          ? slot.default11v11Price
          : slot.default7v7Price);
    }
    setSlotPricesDraft(nextDraft);
  }, [activeVenue.id, pricePitchType, configDayType, pitch11, pricingRules, venuePitches]);

  if (!currentUser?.isVenueOwner) {
    return (
      <div className="space-y-4 rounded-2xl border border-amber-500/40 bg-slate-900 p-5 text-center">
        <Building2 className="mx-auto h-10 w-10 text-amber-400" />
        <h1 className="text-lg font-extrabold text-white">
          Cổng Quản Lý Chủ Sân Bóng
        </h1>
        <p className="text-xs text-slate-400">
          Khu vực này dành riêng cho Chủ sân để quản lý lịch 9 khung giờ chuẩn,
          set giá sân mặc định, tải ảnh cụm sân và khóa giờ cố định Sân 11.
        </p>
        <button
          type="button"
          onClick={() => loginByPhone("0901000001", { role: "OWNER" })}
          className="min-h-[44px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
        >
          Chuyển sang Chủ sân Thành Phát (Demo 1 chạm)
        </button>
      </div>
    );
  }

  const getSlotPrice = (pitchId: string, start: string, end: string) => {
    const dayNum = new Date(`${selectedDate}T00:00:00Z`).getUTCDay();
    const dayType = dayNum === 0 || dayNum === 6 ? "WEEKEND" : "WEEKDAY";
    const rule =
      pricingRules.find(
        (r) =>
          r.pitchId === pitchId &&
          r.dayType === dayType &&
          r.startTime === start &&
          r.endTime === end
      ) ??
      pricingRules.find(
        (r) =>
          r.pitchId === pitchId &&
          r.dayType === "ALL" &&
          r.startTime === start &&
          r.endTime === end
      );
    return rule?.pricePerSlot ?? 800000;
  };

  const dayBookings = bookings.filter(
    (b) =>
      b.bookingDate === selectedDate &&
      b.status !== "CANCELLED" &&
      venuePitches.some((p) => p.id === b.pitchId)
  );
  const dayRevenue = dayBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const handleWalkInBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInTarget) return;
    const res = createBooking({
      pitchId: walkInTarget.pitch.id,
      clubId: walkInClubId,
      bookingDate: selectedDate,
      startTime: walkInTarget.start,
      endTime: walkInTarget.end,
      bookingPurpose: walkInPurpose,
      totalPrice: walkInTarget.price,
      costSplit: "3-4-5",
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setWalkInTarget(null);
  };

  const handleVenuePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFeedback({ ok: false, text: "Ảnh hơi nặng (>3MB). Hãy chọn ảnh nhẹ hơn." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const res = addVenuePhoto(activeVenue.id, reader.result);
        setFeedback({ ok: res.ok, text: res.message });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSlotPrices = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateDefaultSlotPrices(
      activeVenue.id,
      pricePitchType,
      configDayType,
      slotPricesDraft
    );
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold text-white">
          Bảng Điều Khiển Chủ Sân
        </h1>
        <p className="text-xs text-slate-400">
          Set giá 9 khung giờ mặc định · Tải ảnh sân · Khóa chéo Sân 7 ↔ 11
        </p>
      </div>

      {/* Venue + Date Picker */}
      <section className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-slate-400">
            Cụm sân quản lý
          </label>
          <select
            value={activeVenue.id}
            onChange={(e) => setSelectedVenueId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-amber-300"
          >
            {fallbackVenues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-400">
            <Calendar className="h-3 w-3" />
            Ngày xem lịch
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-white"
          />
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold text-slate-400 uppercase">
            Lượt đặt
          </div>
          <div className="mt-1 text-xl font-black text-emerald-400">
            {dayBookings.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold text-slate-400 uppercase">
            Doanh thu
          </div>
          <div className="mt-1 text-sm font-black text-amber-300">
            {formatVnd(dayRevenue)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold text-slate-400 uppercase">
            Ảnh sân
          </div>
          <div className="mt-1 text-xl font-black text-sky-400">
            {activeVenue.photos.length}
          </div>
        </div>
      </section>

      {/* 3 Owner Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setActiveTab("schedule")}
          className={`min-h-[38px] rounded-xl text-[11px] font-extrabold transition ${
            activeTab === "schedule"
              ? "bg-amber-400 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Lịch 9 ca
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pricing")}
          className={`min-h-[38px] rounded-xl text-[11px] font-extrabold transition ${
            activeTab === "pricing"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Giá &amp; Sân 11
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("photos")}
          className={`min-h-[38px] rounded-xl text-[11px] font-extrabold transition ${
            activeTab === "photos"
              ? "bg-sky-400 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Ảnh sân ({activeVenue.photos.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
            feedback.ok
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: 9-SLOT SCHEDULE */}
      {activeTab === "schedule" && (
        <div className="space-y-3">
          {PITCH_TIME_SLOTS.map((slot) => (
            <section
              key={slot.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5"
            >
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  {slot.label}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                  {slot.periodGroup}
                </span>
              </div>

              <div className="space-y-1.5">
                {venuePitches.map((pitch) => {
                  const price = getSlotPrice(pitch.id, slot.start, slot.end);
                  const avail = checkPitchAvailability({
                    pitch,
                    allVenuePitches: venuePitches,
                    bookings,
                    pricingRules,
                    date: selectedDate,
                    startTime: slot.start,
                    endTime: slot.end,
                  });
                  const existingBooking = dayBookings.find(
                    (b) =>
                      b.pitchId === pitch.id &&
                      b.startTime < slot.end &&
                      b.endTime > slot.start
                  );
                  const bookedClub = existingBooking
                    ? clubs.find((c) => c.id === existingBooking.clubId)
                    : null;

                  return (
                    <div
                      key={pitch.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white">
                            {pitch.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ({formatVnd(price)})
                          </span>
                        </div>
                        {existingBooking ? (
                          <div className="truncate text-[11px] font-semibold text-amber-300">
                            {bookedClub?.shortName ?? "Khách lẻ"} ·{" "}
                            {existingBooking.bookingPurpose ===
                            "FINDING_OPPONENT"
                              ? "Đang tìm đối"
                              : existingBooking.bookingPurpose ===
                                  "HAS_OPPONENT"
                                ? "Đã có đối"
                                : "Đá nội bộ"}
                          </div>
                        ) : !avail.available ? (
                          <div className="text-[11px] text-slate-400">
                            {avail.reason === "EXCLUSIVE_11V11_SLOT"
                              ? "Khóa: Khung giờ cố định Sân 11"
                              : avail.reason === "PARENT_PITCH_BOOKED"
                                ? "Khóa do Sân 11 đã đặt"
                                : "Khóa do có Sân 7 con đã đặt"}
                          </div>
                        ) : (
                          <div className="text-[11px] text-emerald-400">
                            Trống
                          </div>
                        )}
                      </div>

                      {existingBooking ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = cancelBooking(existingBooking.id);
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-bold text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                          Hủy
                        </button>
                      ) : avail.available ? (
                        <button
                          type="button"
                          onClick={() =>
                            setWalkInTarget({
                              pitch,
                              start: slot.start,
                              end: slot.end,
                              price,
                            })
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950"
                        >
                          <Plus className="h-3 w-3" />
                          Đặt hộ
                        </button>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[10px] text-slate-500">
                          <Lock className="h-3 w-3" />
                          Khóa
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* TAB 2: SET DEFAULT PRICES FOR 9 SLOTS + EXCLUSIVE 11v11 */}
      {activeTab === "pricing" && (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveSlotPrices}
            className="space-y-3 rounded-2xl border border-emerald-500/35 bg-slate-900/80 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-white uppercase">
                <Settings className="h-4 w-4 text-emerald-400" />
                Set giá 9 khung giờ mặc định
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Chọn loại sân chỉnh giá"
                value={pricePitchType}
                onChange={(e) => setPricePitchType(e.target.value as PitchType)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-emerald-300"
              >
                <option value="7v7">Tất cả Sân 7</option>
                <option value="11v11">Sân 11 Tổng</option>
              </select>

              <select
                aria-label="Chọn loại ngày áp dụng"
                value={configDayType}
                onChange={(e) => setConfigDayType(e.target.value as DayType)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-amber-300"
              >
                <option value="ALL">Mọi ngày trong tuần</option>
                <option value="WEEKDAY">Ngày thường (T2-T6)</option>
                <option value="WEEKEND">Cuối tuần (T7-CN)</option>
              </select>
            </div>

            <div className="space-y-2">
              {PITCH_TIME_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{slot.shortLabel}</div>
                    <div className="text-[10px] text-slate-400">
                      {slot.periodGroup}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={slotPricesDraft[slot.start] ?? 0}
                      onChange={(e) =>
                        setSlotPricesDraft((prev) => ({
                          ...prev,
                          [slot.start]: Number(e.target.value),
                        }))
                      }
                      className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-right font-mono text-xs font-bold text-amber-300"
                    />
                    <span className="text-[10px] text-slate-400">đ</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Save className="h-4 w-4" />
              Lưu bảng giá mặc định
            </button>
          </form>

          {pitch11 && (
            <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="text-xs font-extrabold text-amber-300 uppercase">
                Khóa khung giờ cố định chỉ nhận Sân 11 ({pitch11.name})
              </div>
              <p className="text-[11px] text-slate-400">
                Bật khóa Sân 11 cho khung giờ nào thì Sân 7 con sẽ tự động ẩn đặt
                lẻ trong giờ đó ({configDayType === "WEEKDAY" ? "Ngày thường" : "Cuối tuần"}).
              </p>

              <div className="space-y-1.5">
                {PITCH_TIME_SLOTS.map((slot) => {
                  const effDay: Exclude<DayType, "ALL"> =
                    configDayType === "WEEKDAY" ? "WEEKDAY" : "WEEKEND";
                  const specificRule = pricingRules.find(
                    (r) =>
                      r.pitchId === pitch11.id &&
                      r.dayType === effDay &&
                      r.startTime === slot.start &&
                      r.endTime === slot.end
                  );
                  const fallbackRule = pricingRules.find(
                    (r) =>
                      r.pitchId === pitch11.id &&
                      r.dayType === "ALL" &&
                      r.startTime === slot.start &&
                      r.endTime === slot.end
                  );
                  const activeRule = specificRule ?? fallbackRule;
                  const isExclusive = activeRule?.isExclusiveSlot ?? false;
                  const currentPrice =
                    activeRule?.pricePerSlot ?? slot.default11v11Price;

                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-white">
                        {slot.shortLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const res = upsertPricingRule({
                            pitchId: pitch11.id,
                            dayType: effDay,
                            startTime: slot.start,
                            endTime: slot.end,
                            pricePerSlot: currentPrice,
                            isExclusiveSlot: !isExclusive,
                          });
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold ${
                          isExclusive
                            ? "border-amber-400 bg-amber-500/20 text-amber-300"
                            : "border-slate-700 bg-slate-900 text-slate-400"
                        }`}
                      >
                        {isExclusive ? (
                          <>
                            <Lock className="h-3 w-3" />
                            Khóa Sân 11
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3" />
                            Mở Sân 7
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: UPLOAD & MANAGE VENUE PHOTOS */}
      {activeTab === "photos" && (
        <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-white">
                Ảnh cụm sân {activeVenue.name}
              </h2>
              <p className="text-[11px] text-slate-400">
                Ảnh tải lên sẽ hiển thị ngay khi cầu thủ quét sân quanh đây
              </p>
            </div>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-xl bg-sky-400 px-3 py-2 text-xs font-extrabold text-slate-950"
            >
              <ImagePlus className="h-4 w-4" />
              Tải ảnh sân
            </button>
          </div>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handleVenuePhotoUpload}
            className="hidden"
            aria-label="Tải ảnh cụm sân lên"
          />

          <div className="grid grid-cols-2 gap-2.5">
            {activeVenue.photos.map((photo, idx) => (
              <div
                key={`${photo.slice(0, 24)}-${idx}`}
                className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={`Ảnh sân ${idx + 1}`}
                  className="h-28 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeVenuePhoto(activeVenue.id, idx)}
                  aria-label={`Xóa ảnh ${idx + 1}`}
                  className="absolute right-1.5 top-1.5 rounded-lg bg-black/75 p-1.5 text-rose-400 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Walk-in Booking Modal */}
      {walkInTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleWalkInBooking}
            className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-700 bg-slate-900 p-4"
          >
            <h2 className="text-sm font-extrabold text-white">
              Đặt hộ {walkInTarget.pitch.name}
            </h2>
            <p className="text-xs text-slate-400">
              {selectedDate} · {walkInTarget.start.slice(0, 5)}–
              {walkInTarget.end.slice(0, 5)} ·{" "}
              <strong className="text-emerald-400">
                {formatVnd(walkInTarget.price)}
              </strong>
            </p>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Đội đặt sân
              </label>
              <select
                value={walkInClubId}
                onChange={(e) => setWalkInClubId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setWalkInPurpose("INTERNAL")}
                className={`rounded-xl border p-2 text-[11px] font-bold ${
                  walkInPurpose === "INTERNAL"
                    ? "border-amber-400 bg-amber-500/15 text-amber-300"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                Đá nội bộ
              </button>
              <button
                type="button"
                onClick={() => setWalkInPurpose("HAS_OPPONENT")}
                className={`rounded-xl border p-2 text-[11px] font-bold ${
                  walkInPurpose === "HAS_OPPONENT"
                    ? "border-sky-400 bg-sky-500/15 text-sky-300"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                Đã có đối
              </button>
              <button
                type="button"
                onClick={() => setWalkInPurpose("FINDING_OPPONENT")}
                className={`rounded-xl border p-2 text-[11px] font-bold ${
                  walkInPurpose === "FINDING_OPPONENT"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                Tìm đối
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWalkInTarget(null)}
                className="flex-1 rounded-xl border border-slate-700 py-2 text-xs font-bold text-slate-300"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-slate-950"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Lưu lịch sân
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
