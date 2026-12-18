"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  MapPin,
  Plus,
  Shield,
  Star,
  Swords,
  X,
} from "lucide-react";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { RankSelectDropdown } from "@/features/rank-elo/RankSelectDropdown";
import { isClubUnderLateCancelWarning } from "@/features/match-anticheat/anti-cheat";
import { getRankTierMeta } from "@/features/rank-elo/elo";
import type { CostSplitType, RankTier } from "@/shared/types";
import { useAppState } from "@/shared/auth-context";
import {
  COST_SPLIT_OPTIONS,
  formatMatchDateTime,
  formatVnd,
  getCostSplitDescription,
  getCostSplitLabel,
} from "@/shared/mock-data";

const DISTRICTS = ["Tất cả", "Cầu Giấy", "Thanh Xuân", "Nam Từ Liêm"];

export default function MatchesPage() {
  const router = useRouter();
  const {
    clubs,
    activeClub,
    matchRequests,
    matches,
    createMatchRequest,
    acceptMatchRequest,
  } = useAppState();

  const [districtFilter, setDistrictFilter] = useState("Tất cả");
  const [tierFilter, setTierFilter] = useState<string>("ALL");
  const [splitFilter, setSplitFilter] = useState<string>("ALL");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  // Create request form state
  const [venueName, setVenueName] = useState("Cụm sân Thành Phát - Sân 7B");
  const [district, setDistrict] = useState("Cầu Giấy");
  const [kickoffLocal, setKickoffLocal] = useState("2026-12-23T19:00");
  const [costSplit, setCostSplit] = useState<CostSplitType>("3-4-5");
  const [desiredTier, setDesiredTier] = useState<string>("SILVER");
  const [estimatedFee, setEstimatedFee] = useState(1000000);

  const openRequests = matchRequests.filter((req) => {
    if (req.status !== "OPEN") return false;
    if (districtFilter !== "Tất cả" && req.district !== districtFilter)
      return false;
    if (tierFilter !== "ALL" && req.desiredTier !== tierFilter) return false;
    if (splitFilter !== "ALL" && req.costSplit !== splitFilter) return false;
    return true;
  });

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClub) return;
    const res = createMatchRequest({
      hostClubId: activeClub.id,
      venueName,
      district,
      kickoffTime: `${kickoffLocal}:00+07:00`,
      costSplit,
      desiredTier: desiredTier ? (desiredTier as RankTier) : null,
      estimatedPitchFee: estimatedFee,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setShowCreateForm(false);
    }
  };

  const handleAccept = (requestId: string) => {
    if (!activeClub) return;
    const res = acceptMatchRequest(requestId, activeClub.id);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok && res.id) {
      router.push(`/matches/${res.id}`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Post Kèo CTA */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-extrabold text-white">Bảng Kèo Ghép Đối</h1>
          <p className="text-xs text-slate-400">
            9 loại kèo phủi · Tiền sân chia sau trận
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
        >
          {showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreateForm ? "Đóng" : "Đăng kèo"}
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

      {/* Create Match Request Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateRequest}
          className="space-y-3 rounded-2xl border border-emerald-500/40 bg-slate-900 p-4"
        >
          <div className="text-xs font-extrabold tracking-wide text-emerald-400 uppercase">
            Đăng kèo mới ({activeClub?.name})
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Tên sân bóng
            </label>
            <input
              type="text"
              required
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Quận</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Cầu Giấy">Cầu Giấy</option>
                <option value="Thanh Xuân">Thanh Xuân</option>
                <option value="Nam Từ Liêm">Nam Từ Liêm</option>
                <option value="Đống Đa">Đống Đa</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Loại kèo tiền sân
              </label>
              <select
                value={costSplit}
                onChange={(e) => setCostSplit(e.target.value as CostSplitType)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {COST_SPLIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-[11px] text-amber-300">
            Luật kèo: {getCostSplitDescription(costSplit)}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Giờ bóng lăn
              </label>
              <input
                type="datetime-local"
                required
                value={kickoffLocal}
                onChange={(e) => setKickoffLocal(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Rank đối mong muốn
              </label>
              <RankSelectDropdown
                value={desiredTier}
                onChange={setDesiredTier}
                allLabel="Mọi Rank"
                allValue=""
                prefixLabel="Rank "
                ariaLabel="Chọn Rank đối mong muốn"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Giá sân dự kiến (VNĐ)
            </label>
            <input
              type="number"
              min={0}
              step={50000}
              value={estimatedFee}
              onChange={(e) => setEstimatedFee(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl bg-emerald-500 px-4 py-2 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            Đăng kèo ngay
          </button>
        </form>
      )}

      {/* Filters (Custom Rank Dropdown with Logo next to every Rank!) */}
      <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex gap-1.5 overflow-x-auto">
          {DISTRICTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDistrictFilter(d)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                districtFilter === d
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <RankSelectDropdown
            value={tierFilter}
            onChange={setTierFilter}
            allLabel="Mọi bậc Rank"
            allValue="ALL"
            prefixLabel="Rank "
            ariaLabel="Lọc theo bậc Rank"
          />

          <select
            aria-label="Lọc theo loại kèo"
            value={splitFilter}
            onChange={(e) => setSplitFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">Mọi loại kèo (9)</option>
            {COST_SPLIT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Open Requests List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
          <span>Kèo đang tìm đối ({openRequests.length})</span>
          <Link href="/venues" className="text-emerald-400 hover:underline">
            Đặt sân trước →
          </Link>
        </div>

        {openRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            Chưa có kèo phù hợp bộ lọc. Bạn có thể bấm &ldquo;Đăng kèo&rdquo; hoặc
            sang mục Tìm sân để đặt sân &amp; tạo kèo mới.
          </div>
        ) : (
          openRequests.map((req) => {
            const hostClub = clubs.find((c) => c.id === req.hostClubId);
            if (!hostClub) return null;
            const hostRank = getRankTierMeta(hostClub.rankTier);
            const lateWarning = isClubUnderLateCancelWarning(
              hostClub.lateCancelUntil
            );
            const isOwnClub = activeClub?.id === hostClub.id;

            return (
              <article
                key={req.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {req.bookingId && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Đã có sân thật
                        </span>
                      )}
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {getCostSplitLabel(req.costSplit)}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-extrabold text-white">
                      {hostClub.name}
                    </h2>
                  </div>

                  <div className="flex flex-col items-end">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-bold text-amber-300">
                      <RankBallIcon tier={hostClub.rankTier} size="sm" />
                      <span>
                        {hostRank.label} ({hostClub.eloPoints})
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {hostClub.fairPlayAvg.toFixed(2)}
                    </div>
                  </div>
                </div>

                {lateWarning && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Cảnh báo: Đội này vừa hủy kèo sát giờ trong 14 ngày gần đây
                  </div>
                )}

                <div className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>
                      {req.venueName} ({req.district})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span>{formatMatchDateTime(req.kickoffTime)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>
                      Sân dự kiến: {formatVnd(req.estimatedPitchFee)} ·{" "}
                      {getCostSplitDescription(req.costSplit)}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={() => handleAccept(req.id)}
                    className={`flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                      isOwnClub
                        ? "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                        : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    }`}
                  >
                    <Swords className="h-4 w-4" />
                    {isOwnClub
                      ? "Đổi CLB khác để nhận kèo này"
                      : `Nhận kèo với tư cách ${activeClub?.shortName}`}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Active & Recent Matches */}
      <section className="space-y-2.5 pt-2">
        <h2 className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          Trận đấu của bạn ({matches.length})
        </h2>
        {matches.map((m) => {
          const home = clubs.find((c) => c.id === m.homeClubId);
          const away = clubs.find((c) => c.id === m.awayClubId);
          if (!home || !away) return null;

          return (
            <Link
              key={m.id}
              href={`/matches/${m.id}`}
              className="block rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 transition hover:border-emerald-500/40"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{formatMatchDateTime(m.kickoffTime)}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-bold ${
                    m.status === "CONFIRMED"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : m.status === "CANCELLED"
                        ? "bg-rose-500/15 text-rose-400"
                        : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {m.status === "CONFIRMED"
                    ? "Đã chốt"
                    : m.status === "PENDING_CONFIRM"
                      ? "Chờ xác nhận 24h"
                      : m.status === "CANCELLED"
                        ? "Đã hủy"
                        : "Sắp đá · Điểm danh"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm font-extrabold text-white">
                <span className="truncate">{home.name}</span>
                <span className="mx-2 shrink-0 rounded-lg bg-slate-950 px-2.5 py-1 text-amber-400">
                  {m.homeScore !== null && m.awayScore !== null
                    ? `${m.homeScore} - ${m.awayScore}`
                    : "VS"}
                </span>
                <span className="truncate text-right">{away.name}</span>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-400">
                {m.venueName} · {getCostSplitLabel(m.costSplit)}
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
