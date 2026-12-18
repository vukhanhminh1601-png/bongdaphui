"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  Camera,
  ImagePlus,
  Lock,
  Palette,
  QrCode,
  Shield,
  Star,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  FIFA_CARD_STYLES,
  FifaPlayerCard,
  getDefaultCardStyleForTier,
} from "@/features/player-card/FifaPlayerCard";
import { StoryExporterModal } from "@/features/player-card/StoryExporterModal";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { isClubUnderLateCancelWarning } from "@/features/match-anticheat/anti-cheat";
import { getRankTierMeta, RANK_TIERS } from "@/features/rank-elo/elo";
import type { CardStyleId, RankTier } from "@/shared/types";
import { useAppState } from "@/shared/auth-context";

export default function HomePage() {
  const {
    currentUser,
    users,
    clubs,
    activeClub,
    playerStats,
    clubMembers,
    customAvatars,
    cardStyleByUser,
    updateUserAvatar,
    updateUserCardStyle,
  } = useAppState();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [previewRankTier, setPreviewRankTier] = useState<RankTier | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const playerUsers = users.filter((u) => !u.isVenueOwner);
  const displayUser =
    users.find((u) => u.id === selectedUserId && !u.isVenueOwner) ??
    (currentUser && !currentUser.isVenueOwner ? currentUser : playerUsers[0]);

  const displayStats =
    playerStats.find((s) => s.userId === displayUser.id) ?? playerStats[0];

  const memberClubIds = clubMembers
    .filter((m) => m.userId === displayUser.id)
    .map((m) => m.clubId);

  const displayClub =
    selectedUserId && selectedUserId !== currentUser?.id
      ? clubs.find((c) => memberClubIds.includes(c.id)) ?? clubs[0]
      : activeClub ?? clubs[0];

  const effectiveTier = previewRankTier ?? displayClub.rankTier;
  const effectiveTierIdx = getRankTierMeta(effectiveTier).index;
  const selectedStyleId: CardStyleId = previewRankTier
    ? getDefaultCardStyleForTier(previewRankTier)
    : cardStyleByUser[displayUser.id] ??
      getDefaultCardStyleForTier(displayClub.rankTier);

  const customAvatarUrl = customAvatars[displayUser.id] ?? null;

  const rankMeta = getRankTierMeta(displayClub.rankTier);
  const nextTier = RANK_TIERS[rankMeta.index + 1] ?? null;
  const progressPct = nextTier
    ? Math.min(
        100,
        Math.max(
          5,
          Math.round(
            ((displayClub.eloPoints - rankMeta.minElo) /
              (nextTier.minElo - rankMeta.minElo)) *
              100
          )
        )
      )
    : 100;

  const hasLateWarning = isClubUnderLateCancelWarning(
    displayClub.lateCancelUntil
  );

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setUploadMsg("Ảnh hơi nặng (>3MB). Hãy chọn ảnh nhẹ hơn để xuất Story mượt.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateUserAvatar(displayUser.id, reader.result);
        setUploadMsg("Đã cập nhật ảnh chân dung lên thẻ FIFA của bạn!");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Venue Owner Quick Banner if currently logged in as Owner */}
      {currentUser?.isVenueOwner && (
        <Link
          href="/owner"
          className="flex items-center justify-between rounded-2xl border border-amber-400/50 bg-amber-500/15 p-3.5"
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-amber-300" />
            <div>
              <div className="text-xs font-extrabold text-amber-200">
                Bạn đang đăng nhập vai trò Chủ Sân
              </div>
              <div className="text-[11px] text-amber-100/80">
                Bấm để mở Bảng điều khiển Chủ Sân 9 khung giờ →
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-300" />
        </Link>
      )}

      {/* Quick Player Selector */}
      <section aria-label="Chọn cầu thủ xem thẻ">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-sm font-extrabold tracking-wide text-slate-200 uppercase">
            Thẻ Cầu Thủ FIFA Online
          </h1>
          <span className="text-[11px] font-medium text-emerald-400">
            Mùa 1 - 2026
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {playerUsers.slice(0, 8).map((u) => {
            const active = u.id === displayUser.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setSelectedUserId(u.id);
                  setUploadMsg(null);
                }}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "border-slate-700/80 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                #{u.jerseyNumber} {u.nickname || u.fullName}
              </button>
            );
          })}
        </div>
      </section>

      {/* FIFA Online Card + Story Export CTA */}
      <section className="space-y-3">
        <FifaPlayerCard
          user={displayUser}
          stats={displayStats}
          club={displayClub}
          customAvatarUrl={customAvatarUrl}
          cardStyleId={selectedStyleId}
          previewRankTier={effectiveTier}
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-2.5 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <ImagePlus className="h-4 w-4" />
            {customAvatarUrl ? "Đổi ảnh thẻ" : "Tải ảnh bản thân"}
          </button>

          <button
            type="button"
            onClick={() => setStoryOpen(true)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-3 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105"
          >
            <Camera className="h-4 w-4" />
            Xuất Story 9:16
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarFileChange}
          className="hidden"
          aria-label="Chọn ảnh cá nhân đưa lên thẻ"
        />

        {customAvatarUrl && (
          <button
            type="button"
            onClick={() => {
              updateUserAvatar(displayUser.id, null);
              setUploadMsg("Đã khôi phục avatar SVG mặc định.");
            }}
            className="flex w-full items-center justify-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-rose-400"
          >
            <Trash2 className="h-3 w-3" />
            Xóa ảnh đã tải lên
          </button>
        )}

        {uploadMsg && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-center text-xs text-emerald-300">
            {uploadMsg}
          </div>
        )}
      </section>

      {/* FIFA Online Frame & Rank Preview Customizer */}
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-white uppercase">
            <Palette className="h-3.5 w-3.5 text-amber-400" />
            Khung &amp; Nền FIFA Online
          </div>
          {previewRankTier && (
            <button
              type="button"
              onClick={() => setPreviewRankTier(null)}
              className="text-[11px] font-bold text-emerald-400 hover:underline"
            >
              Về Rank thật ({rankMeta.label})
            </button>
          )}
        </div>

        {/* 6 Rank Ball Selector for Live Preview */}
        <div>
          <div className="mb-1.5 text-[11px] text-slate-400">
            Xem thử độ chi tiết thẻ &amp; Quả bóng theo 6 bậc Rank:
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {RANK_TIERS.map((t) => {
              const isSelected = effectiveTier === t.tier;
              return (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() => setPreviewRankTier(t.tier)}
                  className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left text-[11px] font-bold transition ${
                    isSelected
                      ? "border-amber-400 bg-amber-500/15 text-amber-200"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <RankBallIcon tier={t.tier} size="sm" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 FO4 Card Style Chips */}
        <div>
          <div className="mb-1.5 text-[11px] text-slate-400">
            Chọn mẫu khung (Rank càng cao họa tiết càng sắc nét):
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {FIFA_CARD_STYLES.map((st) => {
              const reqIdx = getRankTierMeta(st.minRankTier).index;
              const unlocked = effectiveTierIdx >= reqIdx;
              const isSelected = selectedStyleId === st.id;

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    setPreviewRankTier(null);
                    updateUserCardStyle(displayUser.id, st.id);
                  }}
                  className={`flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] transition ${
                    isSelected
                      ? "border-emerald-400 bg-emerald-500/15 font-extrabold text-emerald-300"
                      : unlocked
                        ? "border-slate-800 bg-slate-950 font-semibold text-slate-200 hover:border-slate-700"
                        : "cursor-not-allowed border-slate-800/60 bg-slate-950/50 text-slate-500"
                  }`}
                >
                  <span className="truncate">{st.name}</span>
                  {unlocked ? (
                    <RankBallIcon tier={st.minRankTier} size="sm" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Club Rank Card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              CLB ĐANG ĐẠI DIỆN ({memberClubIds.length} FC)
            </div>
            <h2 className="mt-0.5 text-base font-extrabold text-white">
              {displayClub.name}
            </h2>
            <p className="text-xs text-slate-400">
              Khu vực: {displayClub.district}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-xs font-extrabold text-amber-300">
              <RankBallIcon tier={displayClub.rankTier} size="sm" />
              <span>
                {rankMeta.label} · {displayClub.eloPoints}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {displayClub.fairPlayAvg.toFixed(2)} Fair-play
            </div>
          </div>
        </div>

        {hasLateWarning && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              Cảnh báo đỏ 14 ngày: CLB vừa hủy kèo sát giờ (&le;6h) và bị trừ 25 Elo.
            </span>
          </div>
        )}

        {/* Rank Progress */}
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[11px] text-slate-400">
            <span>{rankMeta.label}</span>
            <span>
              {nextTier
                ? `Lên ${nextTier.label} (${nextTier.minElo} Elo)`
                : "Bậc cao nhất"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <Link
          href="/clubs"
          className="mt-3 flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 text-xs font-bold text-slate-200 hover:border-emerald-500/40"
        >
          <Users className="h-3.5 w-3.5 text-emerald-400" />
          Quản lý CLB &amp; Gọi người ngoài khi thiếu quân →
        </Link>
      </section>

      {/* Quick 1-Tap Flows */}
      <section className="grid grid-cols-1 gap-2.5">
        <Link
          href="/matches/match-2"
          className="flex items-center justify-between rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 transition hover:bg-emerald-500/15"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                Điểm danh 1 chạm (Trận sắp đá)
              </div>
              <div className="text-xs text-slate-300">
                Đội nhà 6/7 người · Bấm Đi hoặc Gọi người ngoài
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-400" />
        </Link>

        <Link
          href="/clubs?tab=guests"
          className="flex items-center justify-between rounded-2xl border border-sky-500/35 bg-sky-500/10 p-3.5 transition hover:bg-sky-500/15"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                Tuyển đá ké / Bắt gôn miễn phí
              </div>
              <div className="text-xs text-slate-300">
                Đội thiếu quân gọi người ngoài 1 chạm
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-sky-400" />
        </Link>

        <Link
          href="/matches/match-1"
          className="flex items-center justify-between rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 transition hover:bg-amber-500/15"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                Chia VietQR sau trận &amp; Vote MVP
              </div>
              <div className="text-xs text-slate-300">
                9 loại kèo phủi · 45k/người thắng · 75k/người thua
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-400" />
        </Link>
      </section>

      <StoryExporterModal
        isOpen={storyOpen}
        onClose={() => setStoryOpen(false)}
        mode="player-card"
        playerCardData={{
          user: displayUser,
          stats: displayStats,
          club: displayClub,
          customAvatarUrl,
          cardStyleId: selectedStyleId,
          previewRankTier: effectiveTier,
        }}
      />
    </div>
  );
}
