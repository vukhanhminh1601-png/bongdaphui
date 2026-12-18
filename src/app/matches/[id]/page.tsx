"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LogIn,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Star,
  ThumbsUp,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";
import { StoryExporterModal } from "@/features/player-card/StoryExporterModal";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { evaluateRankedEligibility } from "@/features/match-anticheat/anti-cheat";
import { BADGE_CATALOG } from "@/features/player-card/player-stats";
import type { GuestPositionNeed, VoteType } from "@/shared/types";
import { buildVietQrUrl, calculateMatchFeeSplit } from "@/features/match-anticheat/vietqr";
import { useAppState } from "@/shared/auth-context";
import {
  formatMatchDateTime,
  formatVnd,
  getCostSplitLabel,
} from "@/shared/mock-data";

export default function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: matchId } = use(params);
  const {
    currentUser,
    activeClub,
    users,
    clubs,
    matches,
    attendances,
    votes,
    reviews,
    toggleRsvp,
    togglePaid,
    submitMatchResult,
    confirmMatchByAway,
    cancelMatch,
    castVote,
    submitClubReview,
    createGuestCallout,
  } = useAppState();

  const match = matches.find((m) => m.id === matchId);
  const [activeTab, setActiveTab] = useState<"pre" | "post">(
    match && match.homeScore !== null ? "post" : "pre"
  );
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [storyOpen, setStoryOpen] = useState(false);

  // Quick callout form when team is under 7 players
  const [showQuickCallout, setShowQuickCallout] = useState(false);
  const [guestPos, setGuestPos] = useState<GuestPositionNeed>("ANY");
  const [guestSlots, setGuestSlots] = useState(1);
  const [guestFee, setGuestFee] = useState(50000);

  // Post-match score submission state
  const [homeScoreInput, setHomeScoreInput] = useState(3);
  const [awayScoreInput, setAwayScoreInput] = useState(2);
  const [pitchFeeInput, setPitchFeeInput] = useState(
    match?.totalPitchFee ?? 800000
  );

  // Vote 30s state
  const [mvpTargetId, setMvpTargetId] = useState("");
  const [tagTargetId, setTagTargetId] = useState("");
  const [tagType, setTagType] =
    useState<Exclude<VoteType, "MVP">>("TAG_MAY_CHAY");

  // Fair-play review state
  const [fairScore, setFairScore] = useState(5);
  const [fairComment, setFairComment] = useState("");

  if (!match) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
        <p className="text-sm font-bold text-white">Không tìm thấy trận đấu.</p>
        <Link
          href="/matches"
          className="mt-3 inline-block text-xs font-bold text-emerald-400 hover:underline"
        >
          ← Quay lại Bảng kèo
        </Link>
      </div>
    );
  }

  const homeClub = clubs.find((c) => c.id === match.homeClubId)!;
  const awayClub = clubs.find((c) => c.id === match.awayClubId)!;

  const matchAttendances = attendances.filter((a) => a.matchId === match.id);
  const homeAtt = matchAttendances.filter((a) => a.clubId === homeClub.id);
  const awayAtt = matchAttendances.filter((a) => a.clubId === awayClub.id);
  const homeGoingIds = homeAtt
    .filter((a) => a.rsvpStatus === "GOING")
    .map((a) => a.userId);
  const awayGoingIds = awayAtt
    .filter((a) => a.rsvpStatus === "GOING")
    .map((a) => a.userId);

  const eligibility = evaluateRankedEligibility({
    homeClubId: homeClub.id,
    awayClubId: awayClub.id,
    kickoffTime: match.kickoffTime,
    homeGoingUserIds: homeGoingIds,
    awayGoingUserIds: awayGoingIds,
    previousRankedMatches: matches
      .filter((m) => m.id !== match.id)
      .map((m) => ({
        homeClubId: m.homeClubId,
        awayClubId: m.awayClubId,
        kickoffTime: m.kickoffTime,
        isRanked: m.isRanked,
        status: m.status,
      })),
  });

  const myClubForMatch =
    activeClub?.id === awayClub.id ? awayClub : homeClub;
  const opponentClub =
    myClubForMatch.id === homeClub.id ? awayClub : homeClub;
  const myAttendance = currentUser
    ? matchAttendances.find((a) => a.userId === currentUser.id)
    : undefined;

  const myTeamGoingCount =
    myClubForMatch.id === homeClub.id
      ? eligibility.homeGoingCount
      : eligibility.awayGoingCount;

  const hasScore = match.homeScore !== null && match.awayScore !== null;
  const feeSplit = hasScore
    ? calculateMatchFeeSplit({
        totalPitchFee: match.totalPitchFee,
        costSplit: match.costSplit,
        homeScore: match.homeScore!,
        awayScore: match.awayScore!,
        homeGoingCount: homeGoingIds.length,
        awayGoingCount: awayGoingIds.length,
        roundUpUnit: 5000,
      })
    : null;

  const myClubFeeDue =
    feeSplit === null
      ? 0
      : myClubForMatch.id === homeClub.id
        ? feeSplit.homeFeeDue
        : feeSplit.awayFeeDue;
  const myClubPerPlayer =
    feeSplit === null
      ? 0
      : myClubForMatch.id === homeClub.id
        ? feeSplit.homePerPlayer
        : feeSplit.awayPerPlayer;
  const myClubSurplus =
    feeSplit === null
      ? 0
      : myClubForMatch.id === homeClub.id
        ? feeSplit.homeFundSurplus
        : feeSplit.awayFundSurplus;

  const qrUrl =
    hasScore && myClubPerPlayer > 0
      ? buildVietQrUrl({
          bankBin: myClubForMatch.bankBin,
          accountNo: myClubForMatch.bankAccountNo,
          accountName: myClubForMatch.bankAccountName,
          amount: myClubPerPlayer,
          description: `${currentUser?.nickname || "CauThu"} - ${myClubForMatch.shortName}`,
        })
      : null;

  const teammatesGoing = matchAttendances
    .filter(
      (a) =>
        a.clubId === myClubForMatch.id &&
        a.rsvpStatus === "GOING" &&
        a.userId !== currentUser?.id
    )
    .map((a) => users.find((u) => u.id === a.userId))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const mvpNames = matchAttendances
    .filter((a) => a.isMvp)
    .map((a) => users.find((u) => u.id === a.userId)?.nickname ?? "")
    .filter(Boolean);

  const handleCopyZaloLink = async () => {
    const shareText = `[${homeClub.shortName} vs ${awayClub.shortName}] ${formatMatchDateTime(
      match.kickoffTime
    )} tại ${match.venueName}. Anh em bấm link điểm danh 1 chạm để đủ 7 người tính Rank nhé! ${window.location.origin}/matches/${match.id}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedMsg("Đã copy tin nhắn + link điểm danh chuẩn Zalo!");
    } catch {
      setCopiedMsg("Link trận đấu: /matches/" + match.id);
    }
  };

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitMatchResult(
      match.id,
      homeScoreInput,
      awayScoreInput,
      pitchFeeInput
    );
    setFeedback({ ok: res.ok, text: res.message });
  };

  const handleSimulateLateCancel = () => {
    const twoHoursBefore = new Date(
      new Date(match.kickoffTime).getTime() - 2 * 60 * 60 * 1000
    ).toISOString();
    const res = cancelMatch(match.id, myClubForMatch.id, twoHoursBefore);
    setFeedback({ ok: res.ok, text: res.message });
  };

  const handleQuickGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createGuestCallout({
      clubId: myClubForMatch.id,
      matchId: match.id,
      venueName: match.venueName,
      district: match.district,
      kickoffTime: match.kickoffTime,
      positionNeeded: guestPos,
      slotsNeeded: guestSlots,
      feeContribution: guestFee,
      note: `Thiếu ${guestSlots} người đá trận ${homeClub.shortName} vs ${awayClub.shortName}`,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setShowQuickCallout(false);
  };

  return (
    <div className="space-y-4">
      {/* Login Banner if guest */}
      {!currentUser && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5">
          <div className="text-xs text-amber-200">
            Đăng nhập 1 lần bằng SĐT để điểm danh, vote MVP và nhận QR chia tiền.
          </div>
          <Link
            href={`/login?callbackUrl=/matches/${match.id}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950"
          >
            <LogIn className="h-3.5 w-3.5" />
            Đăng nhập
          </Link>
        </div>
      )}

      {/* Match Header Card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-400">
            {formatMatchDateTime(match.kickoffTime)}
          </span>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-bold text-amber-300">
            {getCostSplitLabel(match.costSplit)}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
          <div className="flex flex-col items-center">
            <RankBallIcon tier={homeClub.rankTier} size="sm" />
            <div className="mt-1 text-sm font-extrabold text-white">
              {homeClub.name}
            </div>
            <div className="text-[11px] text-emerald-400">
              {homeClub.eloPoints} Elo
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xl font-black text-amber-400">
            {hasScore ? `${match.homeScore} - ${match.awayScore}` : "VS"}
          </div>

          <div className="flex flex-col items-center">
            <RankBallIcon tier={awayClub.rankTier} size="sm" />
            <div className="mt-1 text-sm font-extrabold text-white">
              {awayClub.name}
            </div>
            <div className="text-[11px] text-sky-400">
              {awayClub.eloPoints} Elo
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2.5 text-[11px] text-slate-400">
          <span>{match.venueName}</span>
          <span
            className={`inline-flex items-center gap-1 font-bold ${
              eligibility.isRanked ? "text-emerald-400" : "text-amber-300"
            }`}
          >
            {eligibility.isRanked ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                Đủ điều kiện tính Rank
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                Chưa đủ điều kiện Rank
              </>
            )}
          </span>
        </div>
      </section>

      {/* Pre / Post Match Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setActiveTab("pre")}
          className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
            activeTab === "pre"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          1. Trước trận · Điểm danh
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("post")}
          className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
            activeTab === "post"
              ? "bg-amber-400 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          2. Sau trận · VietQR &amp; MVP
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

      {/* TAB 1: PRE-MATCH RSVP + CALL GUESTS + ZALO SHARE + ANTI-CHEAT */}
      {activeTab === "pre" && (
        <div className="space-y-4">
          {/* 1-Tap RSVP Buttons */}
          {currentUser && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-200 uppercase">
                  Điểm danh 1 chạm ({myClubForMatch.shortName})
                </span>
                <span className="text-[11px] text-slate-400">
                  {currentUser.nickname}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    toggleRsvp(
                      match.id,
                      currentUser.id,
                      myClubForMatch.id,
                      "GOING"
                    )
                  }
                  className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border text-sm font-extrabold transition ${
                    myAttendance?.rsvpStatus === "GOING"
                      ? "border-emerald-400 bg-emerald-500 text-slate-950"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                  Tôi Đi (GOING)
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleRsvp(
                      match.id,
                      currentUser.id,
                      myClubForMatch.id,
                      "ABSENT"
                    )
                  }
                  className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border text-sm font-extrabold transition ${
                    myAttendance?.rsvpStatus === "ABSENT"
                      ? "border-rose-400 bg-rose-500 text-white"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-rose-500/40"
                  }`}
                >
                  <UserX className="h-4 w-4" />
                  Xin Nghỉ
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyZaloLink}
                className="mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/20"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy link điểm danh thả nhóm Zalo
              </button>
              {copiedMsg && (
                <p className="mt-1.5 text-center text-[11px] text-emerald-400">
                  {copiedMsg}
                </p>
              )}
            </section>
          )}

          {/* Call External Guests if under 7 players */}
          {myTeamGoingCount < 7 && match.status === "SCHEDULED" && (
            <section className="space-y-2.5 rounded-2xl border border-sky-500/40 bg-sky-500/10 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-sky-300">
                    {myClubForMatch.shortName} mới có {myTeamGoingCount}/7 người!
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Thiếu quân? Gọi ngay anh em đá ké bên ngoài để đủ 7 người.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickCallout((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sky-400 px-3 py-2 text-xs font-extrabold text-slate-950"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Gọi người ngoài
                </button>
              </div>

              {showQuickCallout && (
                <form
                  onSubmit={handleQuickGuestSubmit}
                  className="space-y-2 border-t border-sky-500/30 pt-2.5"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={guestPos}
                      onChange={(e) =>
                        setGuestPos(e.target.value as GuestPositionNeed)
                      }
                      className="col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                    >
                      <option value="ANY">Mọi vị trí</option>
                      <option value="GK">Thủ môn (GK)</option>
                      <option value="CB">Trung vệ (CB)</option>
                      <option value="CM">Tiền vệ (CM)</option>
                      <option value="W">Cánh (W)</option>
                      <option value="ST">Tiền đạo (ST)</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={guestSlots}
                      onChange={(e) => setGuestSlots(Number(e.target.value))}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={guestFee}
                      onChange={(e) => setGuestFee(Number(e.target.value))}
                      placeholder="Phí góp (0 = miễn phí)"
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Đăng tin
                    </button>
                  </div>
                </form>
              )}

              <Link
                href="/clubs?tab=guests"
                className="inline-block text-[11px] font-bold text-sky-300 underline"
              >
                Xem danh sách người ngoài đang sẵn sàng →
              </Link>
            </section>
          )}

          {/* Anti-Cheat 3 Hard Rules */}
          <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h2 className="text-xs font-extrabold tracking-wide text-slate-300 uppercase">
              Kiểm tra 3 Luật Chống Gian Lận
            </h2>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="text-slate-300">
                  1. Quân số tối thiểu 7 người/đội
                </span>
                <span
                  className={`font-extrabold ${
                    eligibility.homeGoingCount >= 7 &&
                    eligibility.awayGoingCount >= 7
                      ? "text-emerald-400"
                      : "text-amber-300"
                  }`}
                >
                  {eligibility.homeGoingCount}/7 · {eligibility.awayGoingCount}/7
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="text-slate-300">
                  2. Giới hạn 2 trận Rank/tháng/cặp CLB
                </span>
                <span
                  className={`font-extrabold ${
                    eligibility.monthlyPairMatchCount < 2
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {eligibility.monthlyPairMatchCount}/2 trận
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="text-slate-300">
                  3. Không đá trùng 2 đội trong 1 trận
                </span>
                <span
                  className={`font-extrabold ${
                    eligibility.overlappingUserIds.length === 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {eligibility.overlappingUserIds.length === 0
                    ? "Hợp lệ"
                    : "Phát hiện trùng"}
                </span>
              </div>
            </div>

            {match.status !== "CONFIRMED" && match.status !== "CANCELLED" && (
              <button
                type="button"
                onClick={handleSimulateLateCancel}
                className="mt-2 flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Thử hủy kèo sát giờ (&lt;6h) để test phạt -25 Elo
              </button>
            )}
          </section>

          {/* Squad Attendance Lists */}
          <section className="grid grid-cols-2 gap-2.5">
            {[
              { club: homeClub, list: homeAtt, going: homeGoingIds.length },
              { club: awayClub, list: awayAtt, going: awayGoingIds.length },
            ].map((team) => (
              <div
                key={team.club.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3"
              >
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-xs font-extrabold text-white">
                    {team.club.shortName}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-400">
                    {team.going} đi
                  </span>
                </div>
                <ul className="space-y-1 text-xs">
                  {team.list.map((att) => {
                    const u = users.find((usr) => usr.id === att.userId);
                    return (
                      <li
                        key={att.userId}
                        className="flex items-center justify-between gap-1"
                      >
                        <span className="truncate text-slate-300">
                          {u?.nickname || u?.fullName}
                        </span>
                        <span
                          className={`shrink-0 text-[10px] font-bold ${
                            att.rsvpStatus === "GOING"
                              ? "text-emerald-400"
                              : att.rsvpStatus === "ABSENT"
                                ? "text-rose-400"
                                : "text-amber-300"
                          }`}
                        >
                          {att.rsvpStatus === "GOING"
                            ? "Đi"
                            : att.rsvpStatus === "ABSENT"
                              ? "Nghỉ"
                              : "Chờ"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 2: POST-MATCH SCORE, VIETQR SPLIT & VOTE 30S */}
      {activeTab === "post" && (
        <div className="space-y-4">
          {!hasScore ? (
            <form
              onSubmit={handleScoreSubmit}
              className="space-y-3 rounded-2xl border border-amber-500/40 bg-slate-900 p-4"
            >
              <div className="text-xs font-extrabold text-amber-300 uppercase">
                Đội trưởng nhập tỷ số &amp; tiền sân thực tế
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Bàn thắng {homeClub.shortName}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={homeScoreInput}
                    onChange={(e) => setHomeScoreInput(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-center text-lg font-black text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Bàn thắng {awayClub.shortName}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={awayScoreInput}
                    onChange={(e) => setAwayScoreInput(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-center text-lg font-black text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Tổng tiền sân + nước (VNĐ) — {getCostSplitLabel(match.costSplit)}
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={pitchFeeInput}
                  onChange={(e) => setPitchFeeInput(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-bold text-white"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                Chốt tỷ số, Tính Elo &amp; Sinh VietQR
              </button>
            </form>
          ) : (
            <>
              <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
                    {match.confirmedByAway ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        2 đội đã xác nhận tỷ số
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 text-amber-300" />
                        Chờ đội khách xác nhận (tự chốt sau 24h)
                      </>
                    )}
                  </span>
                  {match.isRanked && (
                    <span className="font-bold text-amber-300">
                      Elo: {match.homeEloDelta && match.homeEloDelta >= 0 ? "+" : ""}
                      {match.homeEloDelta ?? 0} /{" "}
                      {match.awayEloDelta && match.awayEloDelta >= 0 ? "+" : ""}
                      {match.awayEloDelta ?? 0}
                    </span>
                  )}
                </div>

                {!match.confirmedByAway && (
                  <button
                    type="button"
                    onClick={() => confirmMatchByAway(match.id)}
                    className="min-h-[40px] w-full rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    Xác nhận tỷ số (Đội trưởng đội khách)
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                >
                  <Camera className="h-4 w-4" />
                  Xuất Poster Tỷ Số &amp; MVP (Story 9:16)
                </button>
              </div>

              <section className="rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-sm font-extrabold text-white">
                      Chia tiền sân sau trận ({getCostSplitLabel(match.costSplit)})
                    </h2>
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    Tổng {formatVnd(match.totalPitchFee)}
                  </span>
                </div>

                <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-slate-950 p-2.5">
                    <div className="text-slate-400">
                      Phần đội {myClubForMatch.shortName}
                    </div>
                    <div className="mt-0.5 text-base font-black text-emerald-400">
                      {formatVnd(myClubFeeDue)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950 p-2.5">
                    <div className="text-slate-400">Mỗi người (làm tròn 5k)</div>
                    <div className="mt-0.5 text-base font-black text-amber-300">
                      {formatVnd(myClubPerPlayer)}
                    </div>
                  </div>
                </div>

                {myClubSurplus > 0 && (
                  <p className="mb-3 text-[11px] text-emerald-400">
                    * Phần lẻ làm tròn ({formatVnd(myClubSurplus)}) tự động cộng
                    vào quỹ đội {myClubForMatch.shortName}.
                  </p>
                )}

                {qrUrl && (
                  <div className="mb-4 flex flex-col items-center rounded-2xl bg-white p-3 text-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrUrl}
                      alt={`Mã VietQR chuyển khoản quỹ ${myClubForMatch.name}`}
                      className="h-56 w-56 object-contain"
                    />
                    <div className="mt-1 text-center text-xs font-bold text-slate-700">
                      {myClubForMatch.bankName} · {myClubForMatch.bankAccountNo}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Chủ TK: {myClubForMatch.bankAccountName}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400 uppercase">
                    Danh sách đóng tiền ({myClubForMatch.shortName})
                  </div>
                  {matchAttendances
                    .filter(
                      (a) =>
                        a.clubId === myClubForMatch.id && a.rsvpStatus === "GOING"
                    )
                    .map((att) => {
                      const u = users.find((usr) => usr.id === att.userId);
                      return (
                        <div
                          key={att.userId}
                          className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-white">
                              {u?.nickname || u?.fullName}
                            </span>
                            <span className="ml-2 text-slate-400">
                              {formatVnd(att.feeShareAmount || myClubPerPlayer)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePaid(match.id, att.userId)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              att.isPaid
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            {att.isPaid ? "Đã đóng" : "Chưa đóng"}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </section>

              {currentUser && teammatesGoing.length > 0 && (
                <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-400" />
                    <h2 className="text-sm font-extrabold text-white">
                      Bình chọn 30 giây (MVP &amp; Tag)
                    </h2>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs text-slate-300">
                      Bầu MVP đội nhà
                    </label>
                    <div className="flex gap-2">
                      <select
                        aria-label="Chọn cầu thủ MVP"
                        value={mvpTargetId || teammatesGoing[0]?.id || ""}
                        onChange={(e) => setMvpTargetId(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                      >
                        {teammatesGoing.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.nickname || u.fullName} ({u.position})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const target = mvpTargetId || teammatesGoing[0]?.id;
                          if (!target) return;
                          const res = castVote(
                            match.id,
                            currentUser.id,
                            target,
                            "MVP"
                          );
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="shrink-0 rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950"
                      >
                        Vote MVP
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-800 pt-2.5">
                    <label className="block text-xs text-slate-300">
                      Tặng Tag kỹ năng mở khóa Huy hiệu
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label="Chọn đồng đội tặng Tag"
                        value={tagTargetId || teammatesGoing[0]?.id || ""}
                        onChange={(e) => setTagTargetId(e.target.value)}
                        className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                      >
                        {teammatesGoing.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.nickname || u.fullName}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Chọn loại Tag"
                        value={tagType}
                        onChange={(e) =>
                          setTagType(
                            e.target.value as Exclude<VoteType, "MVP">
                          )
                        }
                        className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                      >
                        {BADGE_CATALOG.map((b) => (
                          <option key={b.code} value={b.voteType}>
                            {b.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const target = tagTargetId || teammatesGoing[0]?.id;
                        if (!target) return;
                        const res = castVote(
                          match.id,
                          currentUser.id,
                          target,
                          tagType
                        );
                        setFeedback({ ok: res.ok, text: res.message });
                      }}
                      className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-xs font-bold text-emerald-300"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Gửi Tag Huy hiệu
                    </button>
                  </div>

                  <div className="text-[11px] text-slate-400">
                    Tổng số phiếu đã ghi nhận trong trận:{" "}
                    <strong className="text-white">
                      {votes.filter((v) => v.matchId === match.id).length}
                    </strong>
                  </div>
                </section>
              )}

              <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-white">
                    Chấm Fair-play: {opponentClub.name}
                  </span>
                  <span className="text-xs font-bold text-amber-300">
                    {fairScore} / 5★
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFairScore(star)}
                      aria-label={`Chấm ${star} sao`}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= fairScore
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={fairComment}
                  onChange={(e) => setFairComment(e.target.value)}
                  placeholder="Nhận xét nhanh về đối thủ (VD: đá sạch, đúng giờ)..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />

                <button
                  type="button"
                  onClick={() => {
                    const res = submitClubReview(
                      match.id,
                      myClubForMatch.id,
                      opponentClub.id,
                      fairScore,
                      fairComment
                    );
                    setFeedback({ ok: res.ok, text: res.message });
                  }}
                  className="min-h-[40px] w-full rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-300"
                >
                  Gửi đánh giá Fair-play
                </button>

                {reviews.filter((r) => r.matchId === match.id).length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-800 pt-2">
                    {reviews
                      .filter((r) => r.matchId === match.id)
                      .map((rev) => {
                        const reviewer = clubs.find(
                          (c) => c.id === rev.reviewerClubId
                        );
                        return (
                          <div
                            key={rev.id}
                            className="rounded-lg bg-slate-950 px-2.5 py-2 text-[11px]"
                          >
                            <span className="font-bold text-emerald-400">
                              {reviewer?.shortName}: {rev.fairPlayScore}★
                            </span>{" "}
                            <span className="text-slate-300">{rev.comment}</span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {hasScore && (
        <StoryExporterModal
          isOpen={storyOpen}
          onClose={() => setStoryOpen(false)}
          mode="match-poster"
          matchPosterData={{
            homeClubName: homeClub.name,
            awayClubName: awayClub.name,
            homeScore: match.homeScore!,
            awayScore: match.awayScore!,
            venueName: match.venueName,
            kickoffTime: match.kickoffTime,
            costSplitLabel: getCostSplitLabel(match.costSplit),
            homeEloDelta: match.homeEloDelta,
            awayEloDelta: match.awayEloDelta,
            mvpNames,
          }}
        />
      )}
    </div>
  );
}
