"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Bell,
  BellRing,
  CheckCheck,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { useAppState } from "@/shared/auth-context";
import { formatMatchDateTime } from "@/shared/mock-data";

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    respondToMatchNotification,
    pushDemoMatchAlert,
  } = useAppState();

  const [feedback, setFeedback] = useState<string | null>(null);

  const getIcon = (type: string) => {
    switch (type) {
      case "MATCH_INVITE":
        return <BellRing className="h-4 w-4 text-emerald-400" />;
      case "ELO_UPDATE":
        return <TrendingUp className="h-4 w-4 text-amber-400" />;
      case "STATS_UPDATE":
        return <Award className="h-4 w-4 text-sky-400" />;
      case "DEBT_WARNING":
        return <AlertTriangle className="h-4 w-4 text-rose-400" />;
      default:
        return <Users className="h-4 w-4 text-emerald-300" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-extrabold text-white">
            Thông Báo ({unreadNotificationCount} mới)
          </h1>
          <p className="text-xs text-slate-400">
            Biến động Elo · Chỉ số thẻ · Lịch đá bấm Đi / Không đi ngay
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:border-emerald-500/40"
        >
          <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
          Đọc hết
        </button>
      </div>

      {/* Demo Push Notification Button */}
      <button
        type="button"
        onClick={() => {
          pushDemoMatchAlert();
          setFeedback(
            "Đã gửi thông báo lịch trận đấu lên thanh đầu điện thoại!"
          );
        }}
        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25"
      >
        <Bell className="h-4 w-4" />
        Gửi thử thông báo trận đấu lên điện thoại (Đi / Không đi)
      </button>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Notifications List */}
      <div className="space-y-2.5">
        {notifications.map((notif) => (
          <article
            key={notif.id}
            onClick={() => markNotificationRead(notif.id)}
            className={`rounded-2xl border p-3.5 transition ${
              notif.isRead
                ? "border-slate-800 bg-slate-900/60"
                : "border-emerald-500/40 bg-slate-900/95"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-950">
                  {getIcon(notif.type)}
                </div>
                <div>
                  <h2 className="text-xs font-extrabold text-white">
                    {notif.title}
                  </h2>
                  <span className="text-[10px] text-slate-400">
                    {formatMatchDateTime(notif.createdAt)}
                  </span>
                </div>
              </div>
              {!notif.isRead && (
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" />
              )}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {notif.message}
            </p>

            {/* 1-Tap Going / Not Going directly on Match Invite Notification */}
            {notif.type === "MATCH_INVITE" && notif.matchId && (
              <div
                className="mt-3 flex flex-wrap items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    const res = respondToMatchNotification(
                      notif.id,
                      notif.matchId!,
                      "GOING"
                    );
                    setFeedback(res.message);
                  }}
                  className={`flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    notif.rsvpResponse === "GOING"
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Đi {notif.rsvpResponse === "GOING" ? "(Đã chốt)" : ""}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const res = respondToMatchNotification(
                      notif.id,
                      notif.matchId!,
                      "ABSENT"
                    );
                    setFeedback(res.message);
                  }}
                  className={`flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    notif.rsvpResponse === "ABSENT"
                      ? "bg-rose-500 text-white"
                      : "border border-rose-500/40 bg-rose-500/15 text-rose-300"
                  }`}
                >
                  <UserX className="h-3.5 w-3.5" />
                  Không đi {notif.rsvpResponse === "ABSENT" ? "(Đã báo)" : ""}
                </button>

                <Link
                  href={`/matches/${notif.matchId}`}
                  className="text-[11px] font-bold text-sky-400 underline"
                >
                  Chi tiết →
                </Link>
              </div>
            )}

            {notif.type !== "MATCH_INVITE" && notif.matchId && (
              <Link
                href={`/matches/${notif.matchId}`}
                className="mt-2 inline-block text-[11px] font-bold text-emerald-400 underline"
              >
                Xem chi tiết trận đấu →
              </Link>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
