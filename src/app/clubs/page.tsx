"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  KeyRound,
  MapPin,
  Plus,
  RefreshCw,
  ShieldAlert,
  Star,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { getRankTierMeta } from "@/features/rank-elo/elo";
import type { GuestPositionNeed } from "@/shared/types";
import { useAppState } from "@/shared/auth-context";
import { formatMatchDateTime, formatVnd } from "@/shared/mock-data";

const POSITION_NEEDS: { value: GuestPositionNeed; label: string }[] = [
  { value: "ANY", label: "Mọi vị trí (Lấp đủ đội)" },
  { value: "GK", label: "Thủ môn (GK)" },
  { value: "CB", label: "Trung vệ (CB)" },
  { value: "CM", label: "Tiền vệ giữa (CM)" },
  { value: "W", label: "Chạy cánh (W)" },
  { value: "ST", label: "Tiền đạo (ST)" },
];

function ClubsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "guests" ? "guests" : "clubs";

  const {
    currentUser,
    users,
    clubs,
    userClubs,
    activeClub,
    clubMembers,
    playerStats,
    matches,
    guestCallouts,
    setActiveClubId,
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
  } = useAppState();

  const [activeTab, setActiveTab] = useState<"clubs" | "guests">(initialTab);
  const [showCreateClub, setShowCreateClub] = useState(false);
  const [showCreateCallout, setShowCreateCallout] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  // Create Club state
  const [clubName, setClubName] = useState("");
  const [clubShort, setClubShort] = useState("");
  const [clubDistrict, setClubDistrict] = useState("Cầu Giấy");
  const [bankAccountNo, setBankAccountNo] = useState("");

  // OTP Join state
  const [otpTargetClubId, setOtpTargetClubId] = useState("");
  const [otpInput, setOtpInput] = useState("");

  // Captain add member by phone state
  const [addMemberPhone, setAddMemberPhone] = useState("");
  const [addMemberName, setAddMemberName] = useState("");

  // Create Guest Callout state
  const [calloutMatchId, setCalloutMatchId] = useState<string>("match-2");
  const [calloutVenue, setCalloutVenue] = useState("Cụm sân Thành Phát · Sân 7C");
  const [calloutDistrict, setCalloutDistrict] = useState("Cầu Giấy");
  const [calloutPosition, setCalloutPosition] =
    useState<GuestPositionNeed>("ANY");
  const [calloutSlots, setCalloutSlots] = useState(1);
  const [calloutFee, setCalloutFee] = useState(60000);
  const [calloutNote, setCalloutNote] = useState("");

  const otherClubs = clubs.filter(
    (c) => !userClubs.some((uc) => uc.id === c.id)
  );
  const selectedJoinClub =
    otherClubs.find((c) => c.id === otpTargetClubId) ?? otherClubs[0] ?? null;

  const activeClubRoster = activeClub
    ? clubMembers
        .filter((m) => m.clubId === activeClub.id)
        .map((m) => ({
          member: m,
          user: users.find((u) => u.id === m.userId),
          stats: playerStats.find((s) => s.userId === m.userId),
        }))
        .filter((item) => Boolean(item.user))
        .sort((a, b) =>
          a.member.role === "CAPTAIN" ? -1 : b.member.role === "CAPTAIN" ? 1 : 0
        )
    : [];

  const isCaptainOfActiveClub = Boolean(
    currentUser &&
      activeClub &&
      clubMembers.some(
        (m) =>
          m.clubId === activeClub.id &&
          m.userId === currentUser.id &&
          m.role === "CAPTAIN"
      )
  );

  const captainRecord = activeClubRoster.find(
    (r) => r.member.role === "CAPTAIN"
  );

  const handleCreateClub = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createClub({
      name: clubName,
      shortName: clubShort,
      district: clubDistrict,
      bankBin: "970422",
      bankName: "MB Bank",
      bankAccountNo,
      bankAccountName: currentUser?.fullName ?? "DOI TRUONG",
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setShowCreateClub(false);
      setClubName("");
      setClubShort("");
    }
  };

  const handleJoinWithOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJoinClub) return;
    const res = joinClubWithOtp(selectedJoinClub.id, otpInput);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setOtpInput("");
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClub) return;
    const res = addMemberToClub(activeClub.id, addMemberPhone, addMemberName);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setAddMemberPhone("");
      setAddMemberName("");
    }
  };

  const handleCreateCallout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClub) return;
    const linkedMatch = matches.find((m) => m.id === calloutMatchId);
    const res = createGuestCallout({
      clubId: activeClub.id,
      matchId: linkedMatch ? linkedMatch.id : null,
      venueName: linkedMatch ? linkedMatch.venueName : calloutVenue,
      district: linkedMatch ? linkedMatch.district : calloutDistrict,
      kickoffTime: linkedMatch
        ? linkedMatch.kickoffTime
        : "2026-12-23T19:00:00+07:00",
      positionNeeded: calloutPosition,
      slotsNeeded: calloutSlots,
      feeContribution: calloutFee,
      note: calloutNote,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setShowCreateCallout(false);
      setCalloutNote("");
    }
  };

  const handleCopyOtp = async (code: string, name: string) => {
    try {
      await navigator.clipboard.writeText(
        `Mã OTP vào ${name}: ${code} (1 tài khoản có thể vào nhiều FC trên PHỦI7)`
      );
      setFeedback({ ok: true, text: `Đã copy mã OTP ${code} để gửi cho đồng đội!` });
    } catch {
      setFeedback({ ok: true, text: `Mã mời OTP của CLB là: ${code}` });
    }
  };

  const usersWithDebt = users.filter((u) => u.unpaidDebtAmount > 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold text-white">
          Câu Lạc Bộ &amp; Gọi Người Ngoài
        </h1>
        <p className="text-xs text-slate-400">
          1 CLB có 1 Captain · Nhập OTP để vào nhiều FC · Chế tài bùng tiền
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setActiveTab("clubs")}
          className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
            activeTab === "clubs"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          CLB của tôi ({userClubs.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("guests")}
          className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
            activeTab === "guests"
              ? "bg-sky-400 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Gọi người ngoài (
          {guestCallouts.filter((g) => g.status === "OPEN").length})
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

      {/* TAB 1: MY CLUBS (1 CAPTAIN + OTP + ADD/FIRE MEMBERS) */}
      {activeTab === "clubs" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">
              Các FC của tài khoản ({userClubs.length})
            </span>
            <button
              type="button"
              onClick={() => setShowCreateClub((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950"
            >
              {showCreateClub ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showCreateClub ? "Đóng" : "Lập FC mới"}
            </button>
          </div>

          {showCreateClub && (
            <form
              onSubmit={handleCreateClub}
              className="space-y-2.5 rounded-2xl border border-emerald-500/40 bg-slate-900 p-4"
            >
              <div className="text-xs font-extrabold text-emerald-400 uppercase">
                Tạo Câu Lạc Bộ mới (Tự sinh mã mời OTP 6 số)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Tên FC (VD: FC Bão Táp)"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  className="col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Viết tắt"
                  value={clubShort}
                  onChange={(e) => setClubShort(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs uppercase text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={clubDistrict}
                  onChange={(e) => setClubDistrict(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="Cầu Giấy">Cầu Giấy</option>
                  <option value="Thanh Xuân">Thanh Xuân</option>
                  <option value="Nam Từ Liêm">Nam Từ Liêm</option>
                  <option value="Đống Đa">Đống Đa</option>
                </select>
                <input
                  type="text"
                  placeholder="STK quỹ VietQR"
                  value={bankAccountNo}
                  onChange={(e) => setBankAccountNo(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="min-h-[40px] w-full rounded-xl bg-emerald-500 text-xs font-extrabold text-slate-950"
              >
                Tạo FC &amp; Làm Đội trưởng
              </button>
            </form>
          )}

          {/* User Clubs List */}
          <div className="space-y-2.5">
            {userClubs.map((club) => {
              const isCurrent = activeClub?.id === club.id;
              const membership = clubMembers.find(
                (m) => m.clubId === club.id && m.userId === currentUser?.id
              );
              return (
                <div
                  key={club.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    isCurrent
                      ? "border-emerald-400 bg-emerald-500/10"
                      : "border-slate-800 bg-slate-900/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <RankBallIcon tier={club.rankTier} size="md" />
                      <div>
                        <h2 className="text-sm font-extrabold text-white">
                          {club.name}
                        </h2>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                          <span>{club.district}</span>
                          <span>·</span>
                          <span className="font-semibold text-amber-300">
                            {getRankTierMeta(club.rankTier).label} ({club.eloPoints})
                          </span>
                          <span>·</span>
                          <span className="font-bold text-emerald-400">
                            {membership?.role ?? "MEMBER"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isCurrent ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Đang chọn
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveClubId(club.id)}
                        className="shrink-0 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-emerald-500/50"
                      >
                        Chuyển FC
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Club OTP + Captain Roster Controls */}
          {activeClub && (
            <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white uppercase">
                  <Users className="h-4 w-4 text-emerald-400" />
                  Đội hình {activeClub.name} ({activeClubRoster.length})
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {activeClub.fairPlayAvg.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                  <Crown className="h-3.5 w-3.5 text-amber-400" />
                  Đội trưởng duy nhất:
                </span>
                <span className="font-extrabold text-white">
                  {captainRecord?.user?.nickname || captainRecord?.user?.fullName}
                </span>
              </div>

              {/* Invite OTP Box (Visible to club members / Captain can regenerate) */}
              <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                      <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                      Mã xác thực OTP gia nhập CLB
                    </div>
                    <div className="mt-1 font-mono text-lg font-black tracking-[0.25em] text-emerald-400">
                      {activeClub.inviteCode}
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyOtp(activeClub.inviteCode, activeClub.name)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-200"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                    {isCaptainOfActiveClub && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = regenerateClubInviteCode(activeClub.id);
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        title="Tạo mã OTP mới"
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-300"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Đổi mã
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Captain: Add member by phone */}
              {isCaptainOfActiveClub && (
                <form
                  onSubmit={handleAddMember}
                  className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3"
                >
                  <div className="text-[11px] font-extrabold text-emerald-400 uppercase">
                    Quyền Đội trưởng · Thêm thành viên vào CLB
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      required
                      value={addMemberPhone}
                      onChange={(e) => setAddMemberPhone(e.target.value)}
                      placeholder="SĐT (VD: 0913000205)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={addMemberName}
                      onChange={(e) => setAddMemberName(e.target.value)}
                      placeholder="Tên (nếu acc mới)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex min-h-[36px] w-full items-center justify-center gap-1 rounded-lg bg-emerald-500 text-xs font-extrabold text-slate-950"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Thêm vào đội hình
                  </button>
                </form>
              )}

              {/* Roster List + Captain Fire / Transfer Captain buttons */}
              <div className="space-y-1.5">
                {activeClubRoster.map(({ member, user, stats }) => (
                  <div
                    key={member.userId}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-7 shrink-0 rounded bg-slate-800 py-0.5 text-center text-[10px] font-extrabold text-emerald-400">
                        {user?.position}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 truncate font-bold text-white">
                          {member.role === "CAPTAIN" && (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          )}
                          <span className="truncate">
                            {user?.nickname || user?.fullName}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {member.role} · #{user?.jerseyNumber} ·{" "}
                          <span className="text-amber-300">
                            {stats?.ovr ?? 65} OVR
                          </span>
                        </div>
                      </div>
                    </div>

                    {isCaptainOfActiveClub && member.role !== "CAPTAIN" && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const res = transferCaptainRole(
                              activeClub.id,
                              member.userId
                            );
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          title="Chuyển băng Đội trưởng"
                          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-300"
                        >
                          Trao C
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = removeMemberFromClub(
                              activeClub.id,
                              member.userId
                            );
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          title="Sa thải khỏi CLB"
                          className="inline-flex items-center gap-0.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[10px] font-bold text-rose-300"
                        >
                          <UserMinus className="h-3 w-3" />
                          Sa thải
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Join Another Club via 6-digit OTP */}
          {otherClubs.length > 0 && selectedJoinClub && (
            <form
              onSubmit={handleJoinWithOtp}
              className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300 uppercase">
                <KeyRound className="h-4 w-4" />
                Gia nhập thêm FC bằng Mã OTP
              </div>
              <p className="text-[11px] text-slate-400">
                1 tài khoản có thể vào nhiều FC. Hãy nhập mã OTP 6 số do người
                trong FC cung cấp.
              </p>

              <select
                aria-label="Chọn CLB muốn gia nhập"
                value={selectedJoinClub.id}
                onChange={(e) => setOtpTargetClubId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white"
              >
                {otherClubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.district} ·{" "}
                    {getRankTierMeta(c.rankTier).label})
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Nhập mã OTP 6 số"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm tracking-widest text-white"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950"
                >
                  Xác thực OTP
                </button>
              </div>

              <div className="text-[10px] text-slate-400">
                Gợi ý test nhanh mã OTP của {selectedJoinClub.shortName}:{" "}
                <strong className="font-mono text-emerald-400">
                  {selectedJoinClub.inviteCode}
                </strong>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: GUEST CALLOUTS + ANTI-BAIL PENALTY ENFORCEMENT */}
      {activeTab === "guests" && (
        <div className="space-y-4">
          {currentUser && currentUser.unpaidDebtAmount > 0 && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-500/50 bg-rose-500/15 p-3.5 text-xs text-rose-200">
              <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <div className="font-extrabold">
                  Tài khoản đang bị khóa nhận slot đá ké 30 ngày!
                </div>
                <p className="mt-0.5 text-[11px]">
                  Còn nợ {formatVnd(currentUser.unpaidDebtAmount)} tiền sân.
                  Đội trưởng xác nhận đã trả nợ sẽ mở khóa lại ngay.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">
              Đội thiếu người gọi đá ké
            </span>
            <button
              type="button"
              onClick={() => setShowCreateCallout((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-sky-400 px-3 py-1.5 text-xs font-extrabold text-slate-950"
            >
              {showCreateCallout ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
              {showCreateCallout ? "Đóng" : "Gọi người ngoài"}
            </button>
          </div>

          {showCreateCallout && (
            <form
              onSubmit={handleCreateCallout}
              className="space-y-2.5 rounded-2xl border border-sky-500/40 bg-slate-900 p-4"
            >
              <div className="text-xs font-extrabold text-sky-400 uppercase">
                Đăng tin tìm người đá ké cho {activeClub?.name}
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Gắn vào trận đấu (tự cộng điểm danh GOING)
                </label>
                <select
                  value={calloutMatchId}
                  onChange={(e) => setCalloutMatchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {matches
                    .filter((m) => m.status === "SCHEDULED")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.venueName} ({formatMatchDateTime(m.kickoffTime)})
                      </option>
                    ))}
                  <option value="">Tự nhập sân &amp; giờ đá khác</option>
                </select>
              </div>

              {!calloutMatchId && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={calloutVenue}
                    onChange={(e) => setCalloutVenue(e.target.value)}
                    placeholder="Tên sân"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={calloutDistrict}
                    onChange={(e) => setCalloutDistrict(e.target.value)}
                    placeholder="Quận"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={calloutPosition}
                  onChange={(e) =>
                    setCalloutPosition(e.target.value as GuestPositionNeed)
                  }
                  className="col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  {POSITION_NEEDS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={calloutSlots}
                  onChange={(e) => setCalloutSlots(Number(e.target.value))}
                  placeholder="SL"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Phí góp (0đ = Miễn phí bắt gôn / đá ké)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={calloutFee}
                  onChange={(e) => setCalloutFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>

              <input
                type="text"
                value={calloutNote}
                onChange={(e) => setCalloutNote(e.target.value)}
                placeholder="Ghi chú thêm (màu áo, trình độ...)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />

              <button
                type="submit"
                className="min-h-[40px] w-full rounded-xl bg-sky-400 text-xs font-extrabold text-slate-950"
              >
                Đăng tin gọi người ngoài
              </button>
            </form>
          )}

          <div className="space-y-3">
            {guestCallouts.map((g) => {
              const club = clubs.find((c) => c.id === g.clubId);
              const slotsLeft = Math.max(
                0,
                g.slotsNeeded - g.claimedUserIds.length
              );
              const alreadyClaimed = currentUser
                ? g.claimedUserIds.includes(currentUser.id)
                : false;

              const canModerateCallout = Boolean(
                currentUser &&
                  clubMembers.some(
                    (m) =>
                      m.clubId === g.clubId &&
                      m.userId === currentUser.id &&
                      (m.role === "CAPTAIN" || m.role === "VICE")
                  )
              );

              return (
                <article
                  key={g.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {club && <RankBallIcon tier={club.rankTier} size="sm" />}
                      <div>
                        <h2 className="text-sm font-extrabold text-white">
                          {club?.name}
                        </h2>
                        <p className="text-[11px] text-slate-400">
                          {formatMatchDateTime(g.kickoffTime)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        g.feeContribution === 0
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {g.feeContribution === 0
                        ? "MIỄN PHÍ"
                        : `Góp ${formatVnd(g.feeContribution)}`}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-lg bg-sky-500/15 px-2 py-0.5 font-bold text-sky-300">
                      Cần:{" "}
                      {g.positionNeeded === "ANY"
                        ? "Mọi vị trí"
                        : g.positionNeeded}
                    </span>
                    <span className="rounded-lg bg-slate-800 px-2 py-0.5 font-bold text-slate-200">
                      Còn {slotsLeft}/{g.slotsNeeded} slot
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-300">{g.note}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {g.venueName} ({g.district})
                    </span>
                  </div>

                  {/* Claimed Guests & Captain Payment Enforcement */}
                  {g.claimedUserIds.length > 0 && (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">
                        Người ngoài đã nhận kèo &amp; Đối soát tiền sân
                      </div>
                      {g.claimedUserIds.map((uid) => {
                        const guest = users.find((u) => u.id === uid);
                        const isPaid = g.paidUserIds.includes(uid);
                        const isDefaulted = g.defaultedUserIds.includes(uid);

                        return (
                          <div
                            key={uid}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white">
                                {guest?.nickname || guest?.fullName}
                              </span>
                              {isPaid && (
                                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                  Đã đóng
                                </span>
                              )}
                              {isDefaulted && (
                                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                                  Bùng tiền (-15 FAIR)
                                </span>
                              )}
                            </div>

                            {canModerateCallout && g.feeContribution > 0 && (
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = markGuestPaid(g.id, uid);
                                    setFeedback({ ok: res.ok, text: res.message });
                                  }}
                                  className="inline-flex items-center gap-0.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300"
                                >
                                  <Check className="h-3 w-3" />
                                  Đã đóng
                                </button>
                                {!isDefaulted && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = reportGuestDefault(g.id, uid);
                                      setFeedback({
                                        ok: res.ok,
                                        text: res.message,
                                      });
                                    }}
                                    className="inline-flex items-center gap-0.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2 py-1 text-[10px] font-bold text-rose-300"
                                  >
                                    <AlertTriangle className="h-3 w-3" />
                                    Báo bùng tiền
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={
                      g.status === "FILLED" || alreadyClaimed || !currentUser
                    }
                    onClick={() => {
                      if (!currentUser) return;
                      const res = claimGuestSlot(g.id, currentUser.id);
                      setFeedback({ ok: res.ok, text: res.message });
                    }}
                    className={`mt-3 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
                      g.status === "FILLED" || alreadyClaimed
                        ? "bg-slate-800 text-slate-400"
                        : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    }`}
                  >
                    <UserPlus className="h-4 w-4" />
                    {alreadyClaimed
                      ? "Bạn đã nhận slot đá ké này"
                      : g.status === "FILLED"
                        ? "Đã đủ quân"
                        : "Nhận slot đá ké 1 chạm"}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Debt Ledger for Transparency */}
          {usersWithDebt.length > 0 && (
            <section className="space-y-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-300 uppercase">
                <ShieldAlert className="h-4 w-4" />
                Danh sách cảnh báo bùng tiền sân ({usersWithDebt.length})
              </div>
              {usersWithDebt.map((debtor) => (
                <div
                  key={debtor.id}
                  className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">
                      {debtor.nickname || debtor.fullName}
                    </div>
                    <div className="text-[11px] text-rose-300">
                      Nợ {formatVnd(debtor.unpaidDebtAmount)} · Khóa đá ké 30 ngày
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = clearUserGuestDebt(debtor.id);
                      setFeedback({ ok: res.ok, text: res.message });
                    }}
                    className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950"
                  >
                    Đã trả nợ · Gỡ khóa
                  </button>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function ClubsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
          Đang tải Câu lạc bộ...
        </div>
      }
    >
      <ClubsContent />
    </Suspense>
  );
}
