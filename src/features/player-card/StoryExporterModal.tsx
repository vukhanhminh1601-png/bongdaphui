"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Download, Flame, Trophy, X } from "lucide-react";
import { formatMatchDateTime, getCostSplitLabel } from "@/shared/mock-data";
import { FifaPlayerCard, type FifaPlayerCardProps } from "./FifaPlayerCard";

interface MatchPosterData {
  homeClubName: string;
  awayClubName: string;
  homeScore: number;
  awayScore: number;
  venueName: string;
  kickoffTime: string;
  costSplitLabel: string;
  homeEloDelta: number | null;
  awayEloDelta: number | null;
  mvpNames: string[];
}

interface StoryExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "player-card" | "match-poster";
  playerCardData?: FifaPlayerCardProps;
  matchPosterData?: MatchPosterData;
}

export function StoryExporterModal({
  isOpen,
  onClose,
  mode,
  playerCardData,
  matchPosterData,
}: StoryExporterModalProps) {
  const storyRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownload = async () => {
    if (!storyRef.current) return;
    setExporting(true);
    setExportMessage(null);
    try {
      const dataUrl = await toPng(storyRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download =
        mode === "player-card"
          ? `phui7-the-cau-thu-${playerCardData?.user.jerseyNumber ?? "card"}.png`
          : "phui7-poster-ty-so-mvp.png";
      link.href = dataUrl;
      link.click();
      setExportMessage("Đã tải ảnh Story 9:16 thành công! Sẵn sàng up Zalo/Facebook.");
    } catch {
      setExportMessage("Không thể xuất ảnh trên trình duyệt này. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem trước và tải ảnh Story 9:16"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-sm flex-col rounded-2xl border border-slate-700 bg-slate-900 p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-white">
              Xuất ảnh Story (9:16)
            </h2>
            <p className="text-[11px] text-slate-400">
              Chuẩn khung dọc khoe lên Zalo / Facebook / TikTok
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 9:16 Capture Canvas */}
        <div className="overflow-y-auto">
          <div
            ref={storyRef}
            className="fifa-card-preserve relative mx-auto flex aspect-[9/16] w-full max-w-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#070B14] p-4 text-white"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 18%, rgba(34,197,94,0.22), transparent 55%), radial-gradient(circle at 50% 85%, rgba(245,158,11,0.16), transparent 50%)",
            }}
          >
            {/* Top Watermark */}
            <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
              <span>PHỦI7 · SÂN 7 VN</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-slate-200">
                SEASON 2026
              </span>
            </div>

            {mode === "player-card" && playerCardData && (
              <div className="my-auto py-1">
                <FifaPlayerCard {...playerCardData} compact />
              </div>
            )}

            {mode === "match-poster" && matchPosterData && (
              <div className="my-auto flex flex-col items-center gap-4 text-center">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                  <Flame className="h-3 w-3" />
                  KẾT QUẢ CHÍNH THỨC
                </span>

                <div className="w-full rounded-2xl border border-white/15 bg-slate-900/80 p-4">
                  <div className="text-xs font-bold text-slate-300">
                    {matchPosterData.homeClubName}
                  </div>
                  <div className="my-2 flex items-center justify-center gap-4 text-5xl font-black tracking-tight text-amber-400">
                    <span>{matchPosterData.homeScore}</span>
                    <span className="text-2xl text-slate-500">-</span>
                    <span>{matchPosterData.awayScore}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    {matchPosterData.awayClubName}
                  </div>

                  {(matchPosterData.homeEloDelta !== null ||
                    matchPosterData.awayEloDelta !== null) && (
                    <div className="mt-3 flex items-center justify-center gap-3 text-[11px] font-bold">
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                        Chủ:{" "}
                        {matchPosterData.homeEloDelta &&
                        matchPosterData.homeEloDelta >= 0
                          ? "+"
                          : ""}
                        {matchPosterData.homeEloDelta ?? 0} Elo
                      </span>
                      <span className="rounded bg-sky-500/15 px-2 py-0.5 text-sky-300">
                        Khách:{" "}
                        {matchPosterData.awayEloDelta &&
                        matchPosterData.awayEloDelta >= 0
                          ? "+"
                          : ""}
                        {matchPosterData.awayEloDelta ?? 0} Elo
                      </span>
                    </div>
                  )}
                </div>

                <div className="w-full rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3">
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold tracking-wider text-amber-300 uppercase">
                    <Trophy className="h-3.5 w-3.5" />
                    MVP TRẬN ĐẤU
                  </div>
                  <div className="mt-1 text-sm font-black text-white">
                    {matchPosterData.mvpNames.length > 0
                      ? matchPosterData.mvpNames.join(" & ")
                      : "Đang bình chọn MVP"}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400">
                  <div>{matchPosterData.venueName}</div>
                  <div className="mt-0.5 font-semibold text-slate-300">
                    {formatMatchDateTime(matchPosterData.kickoffTime)} ·{" "}
                    {matchPosterData.costSplitLabel || getCostSplitLabel("3-4-5")}
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Caption */}
            <div className="border-t border-white/10 pt-2 text-center text-[10px] font-semibold text-slate-400">
              Leo Rank Sân 7 · Chống bùng kèo · Chia VietQR 1 chạm
            </div>
          </div>
        </div>

        {exportMessage && (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <Check className="h-4 w-4 shrink-0" />
            <span>{exportMessage}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleDownload}
          disabled={exporting}
          className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {exporting ? "Đang tạo ảnh PNG..." : "Tải ảnh Story 9:16 (PNG)"}
        </button>
      </div>
    </div>
  );
}
