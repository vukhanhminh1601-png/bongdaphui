"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Lock, Phone, ShieldCheck, Sparkles, User } from "lucide-react";
import { useAppState } from "@/shared/auth-context";

const PLAYER_ACCOUNTS = [
  {
    phone: "0912000104",
    label: 'Tuấn "Nhạc Trưởng"',
    desc: "Đội trưởng Cầu Giấy + Thành viên Thanh Xuân (đa CLB)",
  },
  {
    phone: "0913000204",
    label: 'Tùng "Xavi"',
    desc: "Đội trưởng FC Anh Em Thanh Xuân",
  },
];

const OWNER_ACCOUNTS = [
  {
    phone: "0901000001",
    label: "Anh Thành Sân",
    desc: "Chủ Cụm sân Thành Phát (Cầu Giấy · Sân 11 + 7A/7B/7C)",
  },
  {
    phone: "0901000002",
    label: "Bảo Sân PKKQ",
    desc: "Chủ Cụm sân PKKQ (Thanh Xuân · Sân 11 + 7 số 1/2)",
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { loginByPhone } = useAppState();

  const [roleTab, setRoleTab] = useState<"PLAYER" | "OWNER">("PLAYER");
  const [phone, setPhone] = useState("0912000104");
  const [password, setPassword] = useState("phui7demo");
  const [displayName, setDisplayName] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const handleSwitchRole = (nextRole: "PLAYER" | "OWNER") => {
    setRoleTab(nextRole);
    setFeedback(null);
    setPhone(nextRole === "OWNER" ? "0901000001" : "0912000104");
  };

  const navigateAfterLogin = (role: "PLAYER" | "OWNER") => {
    if (role === "OWNER") {
      router.push("/owner");
    } else {
      router.push(callbackUrl === "/owner" ? "/" : callbackUrl);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginByPhone(phone, { displayName, role: roleTab });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      navigateAfterLogin(roleTab);
    }
  };

  const handleQuickLogin = (quickPhone: string, role: "PLAYER" | "OWNER") => {
    const res = loginByPhone(quickPhone, { role });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      navigateAfterLogin(role);
    }
  };

  const quickList = roleTab === "OWNER" ? OWNER_ACCOUNTS : PLAYER_ACCOUNTS;

  return (
    <div className="space-y-5">
      {/* Role Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
        <button
          type="button"
          onClick={() => handleSwitchRole("PLAYER")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
            roleTab === "PLAYER"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <User className="h-4 w-4" />
          Cầu thủ / Đội trưởng
        </button>
        <button
          type="button"
          onClick={() => handleSwitchRole("OWNER")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
            roleTab === "OWNER"
              ? "bg-amber-400 text-slate-950"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Building2 className="h-4 w-4" />
          Chủ sân bóng
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
        <div className="mb-4 flex items-center gap-2.5">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              roleTab === "OWNER"
                ? "bg-amber-500/15 text-amber-400"
                : "bg-emerald-500/15 text-emerald-400"
            }`}
          >
            {roleTab === "OWNER" ? (
              <Building2 className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">
              {roleTab === "OWNER"
                ? "Đăng nhập Chủ Sân Bóng"
                : "Đăng nhập Cầu Thủ PHỦI7"}
            </h1>
            <p className="text-xs text-slate-400">
              {roleTab === "OWNER"
                ? "Quản lý lịch 9 khung giờ, khóa Sân 11 cố định & đặt hộ"
                : "1 tài khoản SĐT — tham gia nhiều FC & giữ thẻ FIFA riêng"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="login-phone"
              className="mb-1 block text-xs font-semibold text-slate-300"
            >
              Số điện thoại
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                id="login-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={roleTab === "OWNER" ? "0901000001" : "0912000104"}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-semibold text-slate-300"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-name"
              className="mb-1 block text-xs font-semibold text-slate-400"
            >
              {roleTab === "OWNER"
                ? "Tên Chủ sân (nếu SĐT mới)"
                : "Tên / Biệt danh (nếu SĐT mới)"}
            </label>
            <input
              id="login-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={
                roleTab === "OWNER" ? "VD: Anh Hùng Sân Mới" : 'VD: Minh "Xoáy"'
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                feedback.ok
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            className={`min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-950 transition ${
              roleTab === "OWNER"
                ? "bg-amber-400 hover:bg-amber-300"
                : "bg-emerald-500 hover:bg-emerald-400"
            }`}
          >
            {roleTab === "OWNER"
              ? "Vào Cổng Quản Lý Chủ Sân"
              : "Đăng nhập & Tiếp tục"}
          </button>
        </form>
      </div>

      {/* Quick Demo Logins filtered by Role */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Đăng nhập nhanh ({roleTab === "OWNER" ? "Chủ sân" : "Cầu thủ"})
        </div>
        <div className="space-y-2">
          {quickList.map((acc) => (
            <button
              key={acc.phone}
              type="button"
              onClick={() => handleQuickLogin(acc.phone, roleTab)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-left transition hover:border-emerald-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  {acc.label}
                </span>
                <span className="font-mono text-xs text-emerald-400">
                  {acc.phone}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">{acc.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
          Đang tải trang đăng nhập...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
