"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  CreditCard,
  LogIn,
  MapPin,
  Settings,
  Shield,
  Swords,
  Trophy,
  UserCircle2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { RankBallIcon } from "@/features/rank-elo/RankBallIcon";
import { getRankTierMeta } from "@/features/rank-elo/elo";
import { useAppState } from "@/shared/auth-context";

const PLAYER_NAV_ITEMS = [
  { href: "/", label: "Thẻ tôi", icon: CreditCard },
  { href: "/clubs", label: "CLB", icon: Users },
  { href: "/matches", label: "Tìm đối", icon: Swords },
  { href: "/venues", label: "Tìm sân", icon: MapPin },
  { href: "/matches/match-2", label: "Trận", icon: Trophy },
];

const OWNER_NAV_ITEMS = [
  { href: "/owner", label: "Quản lý sân", icon: Building2 },
  { href: "/matches", label: "Bảng kèo", icon: Swords },
  { href: "/settings", label: "Cài đặt", icon: Settings },
  { href: "/login", label: "Tài khoản", icon: UserCircle2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    currentUser,
    userClubs,
    activeClub,
    venues,
    unreadNotificationCount,
    activePhoneAlert,
    setActiveClubId,
    dismissPhoneAlert,
    respondToMatchNotification,
  } = useAppState();

  const isOwnerMode = Boolean(currentUser?.isVenueOwner);
  const ownedVenue = isOwnerMode
    ? venues.find((v) => v.ownerUserId === currentUser?.id) ?? venues[0]
    : null;

  const navItems = isOwnerMode ? OWNER_NAV_ITEMS : PLAYER_NAV_ITEMS;

  return (
    <div className="app-shell-container mx-auto flex min-h-screen max-w-md flex-col border-x border-slate-800/80 bg-[#090D16] text-slate-100">
      {/* Top Sticky Header */}
      <header className="app-header-bar sticky top-0 z-30 border-b border-slate-800/80 bg-[#090D16]/95 px-3.5 py-2.5 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={isOwnerMode ? "/owner" : "/"}
            className="flex shrink-0 items-center gap-1.5"
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${
                isOwnerMode
                  ? "bg-amber-500/15 ring-amber-500/40"
                  : "bg-emerald-500/15 ring-emerald-500/40"
              }`}
            >
              {isOwnerMode ? (
                <Building2 className="h-4 w-4 text-amber-400" />
              ) : (
                <Shield className="h-4 w-4 text-emerald-400" />
              )}
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-wide text-white">
                PHỦI<span className="text-emerald-400">7</span>
              </div>
              <div className="text-[10px] leading-none text-slate-400">
                {isOwnerMode ? "Cổng Chủ Sân" : "Sân 7 VN"}
              </div>
            </div>
          </Link>

          {/* Right Controls: Club Switcher / Owner Badge + Bell + Settings */}
          <div className="flex min-w-0 items-center gap-1.5">
            {isOwnerMode && currentUser && (
              <div className="flex min-w-0 flex-col items-end">
                <span className="rounded-md border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-300 uppercase">
                  CHỦ SÂN
                </span>
                <span className="mt-0.5 max-w-[115px] truncate text-[10px] text-slate-300">
                  {ownedVenue?.name}
                </span>
              </div>
            )}

            {!isOwnerMode &&
              currentUser &&
              userClubs.length > 0 &&
              activeClub && (
                <div className="flex min-w-0 items-center gap-1">
                  <RankBallIcon tier={activeClub.rankTier} size="sm" />
                  <select
                    aria-label="Chọn CLB đang đại diện"
                    value={activeClub.id}
                    onChange={(e) => setActiveClubId(e.target.value)}
                    className="max-w-[126px] truncate rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-semibold text-amber-300 focus:border-emerald-500 focus:outline-none"
                  >
                    {userClubs.map((club) => (
                      <option key={club.id} value={club.id}>
                        {club.shortName} · {getRankTierMeta(club.rankTier).label} ({club.eloPoints})
                      </option>
                    ))}
                  </select>
                </div>
              )}

            {/* Notification Bell */}
            <Link
              href="/notifications"
              aria-label="Thông báo"
              title="Thông báo"
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-400"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>

            {/* Settings Gear */}
            <Link
              href="/settings"
              aria-label="Cài đặt"
              title="Cài đặt"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-400"
            >
              <Settings className="h-4 w-4" />
            </Link>

            {!currentUser && (
              <Link
                href="/login"
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Push Notification Banner for Upcoming Matches (1-Tap Đi / Không đi) */}
      {activePhoneAlert && activePhoneAlert.matchId && (
        <div
          role="region"
          aria-label="Thông báo trận đấu trên điện thoại"
          className="mx-3 mt-3 rounded-2xl border border-emerald-400/50 bg-slate-900/95 p-3 shadow-xl shadow-emerald-500/10"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-400 uppercase">
              <Bell className="h-3.5 w-3.5 animate-pulse" />
              Thông báo trận đấu · Vừa nhận
            </div>
            <button
              type="button"
              onClick={dismissPhoneAlert}
              aria-label="Đóng thông báo"
              className="rounded p-0.5 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 text-xs font-extrabold text-white">
            {activePhoneAlert.title}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-300">
            {activePhoneAlert.message}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                respondToMatchNotification(
                  activePhoneAlert.id,
                  activePhoneAlert.matchId!,
                  "GOING"
                )
              }
              className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Đi
            </button>
            <button
              type="button"
              onClick={() =>
                respondToMatchNotification(
                  activePhoneAlert.id,
                  activePhoneAlert.matchId!,
                  "ABSENT"
                )
              }
              className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3 py-1.5 text-xs font-extrabold text-rose-300 hover:bg-rose-500/25"
            >
              <UserX className="h-3.5 w-3.5" />
              Không đi
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-4 pb-24 pt-4">{children}</main>

      {/* Bottom Mobile Navigation */}
      <nav
        aria-label="Điều hướng chính"
        className="app-bottom-nav fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-800/90 bg-[#0B111E]/95 px-2 py-1.5 backdrop-blur"
      >
        <ul
          className={`grid gap-1 ${
            isOwnerMode ? "grid-cols-4" : "grid-cols-5"
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/matches"
                  ? pathname === "/matches"
                  : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                    isActive
                      ? isOwnerMode
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-400"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
