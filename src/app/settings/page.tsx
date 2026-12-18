"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ImagePlus,
  KeyRound,
  LogOut,
  Moon,
  ShieldAlert,
  Sun,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { useAppState } from "@/shared/auth-context";
import { formatVnd, getInitials } from "@/shared/mock-data";

export default function SettingsPage() {
  const {
    theme,
    setTheme,
    currentUser,
    customAvatars,
    updateUserAvatar,
    changePassword,
    logout,
  } = useAppState();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const avatarUrl = currentUser ? customAvatars[currentUser.id] : undefined;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUser) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFeedback({ ok: false, text: "Ảnh hơi nặng (>3MB). Chọn ảnh nhẹ hơn nhé." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateUserAvatar(currentUser.id, reader.result);
        setFeedback({
          ok: true,
          text: "Đã đổi Avatar thành công! Thẻ FIFA đã được cập nhật.",
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setFeedback({ ok: false, text: "Mật khẩu mới nhập lại không khớp." });
      return;
    }
    const res = changePassword(currentPassword, newPassword);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold text-white">Cài Đặt Tài Khoản</h1>
        <p className="text-xs text-slate-400">
          Giao diện Sáng / Tối · Đổi Avatar · Đổi Mật khẩu
        </p>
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

      {/* Dark / Light Mode */}
      <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="text-xs font-extrabold text-slate-300 uppercase">
          Chế độ hiển thị (Theme)
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition ${
              theme === "dark"
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                : "border-slate-700 bg-slate-950 text-slate-400"
            }`}
          >
            <Moon className="h-4 w-4" />
            Dark Mode (Sân đêm)
          </button>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition ${
              theme === "light"
                ? "border-amber-400 bg-amber-400/20 text-amber-600"
                : "border-slate-700 bg-slate-950 text-slate-400"
            }`}
          >
            <Sun className="h-4 w-4" />
            Light Mode (Ngoài trời)
          </button>
        </div>
      </section>

      {currentUser ? (
        <>
          {/* Avatar Section */}
          <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <div className="text-xs font-extrabold text-slate-300 uppercase">
              Ảnh đại diện (Avatar &amp; Thẻ FIFA)
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-400/60 bg-slate-950 text-lg font-black text-emerald-400">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Avatar hiện tại"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(currentUser.fullName)
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-white">
                  {currentUser.nickname || currentUser.fullName}
                </div>
                <div className="text-xs text-slate-400">
                  SĐT: {currentUser.phone} ·{" "}
                  {currentUser.isVenueOwner ? "Chủ sân" : currentUser.position}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Đổi Avatar
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        updateUserAvatar(currentUser.id, null);
                        setFeedback({
                          ok: true,
                          text: "Đã khôi phục avatar mặc định.",
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Gỡ ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
              aria-label="Chọn ảnh avatar mới"
            />

            {currentUser.unpaidDebtAmount > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>
                  Cảnh báo nợ tiền sân đá ké:{" "}
                  <strong>{formatVnd(currentUser.unpaidDebtAmount)}</strong>
                </span>
              </div>
            )}
          </section>

          {/* Change Password */}
          <form
            onSubmit={handlePasswordSubmit}
            className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase">
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              Đổi Mật khẩu (Mật khẩu mẫu: phui7demo)
            </div>

            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Mật khẩu hiện tại"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới (>= 6 ký tự)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />

            <button
              type="submit"
              className="min-h-[42px] w-full rounded-xl bg-amber-400 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Cập nhật mật khẩu
            </button>
          </form>

          <button
            type="button"
            onClick={logout}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs font-extrabold text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất tài khoản
          </button>
        </>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center">
          <UserCircle2 className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-2 text-xs text-slate-300">
            Đăng nhập để đổi Avatar và Mật khẩu tài khoản của bạn.
          </p>
          <Link
            href="/login?callbackUrl=/settings"
            className="mt-3 inline-flex rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
          >
            Đăng nhập ngay
          </Link>
        </div>
      )}
    </div>
  );
}
