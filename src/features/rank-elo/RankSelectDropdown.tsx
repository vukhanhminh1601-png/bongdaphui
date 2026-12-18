"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Shield } from "lucide-react";
import { RANK_TIERS } from "@/features/rank-elo/elo";
import type { RankTier } from "@/shared/types";
import { RankBallIcon } from "./RankBallIcon";

interface RankSelectDropdownProps {
  value: string; // "ALL" | "" | RankTier
  onChange: (value: string) => void;
  allLabel?: string;
  allValue?: string;
  prefixLabel?: string;
  ariaLabel?: string;
}

export function RankSelectDropdown({
  value,
  onChange,
  allLabel = "Mọi bậc Rank",
  allValue = "ALL",
  prefixLabel = "Rank ",
  ariaLabel = "Chọn bậc Rank",
}: RankSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const selectedMeta = RANK_TIERS.find((t) => t.tier === value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 focus:border-emerald-500 focus:outline-none"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {selectedMeta ? (
            <>
              <RankBallIcon tier={selectedMeta.tier} size="sm" />
              <span className="truncate">
                {prefixLabel}
                {selectedMeta.label}
              </span>
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="truncate">{allLabel}</span>
            </>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-1 shadow-2xl"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === allValue}
              onClick={() => {
                onChange(allValue);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                value === allValue
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              <Shield className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{allLabel}</span>
            </button>
          </li>

          {RANK_TIERS.map((t) => {
            const isSelected = value === t.tier;
            return (
              <li key={t.tier}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(t.tier);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                    isSelected
                      ? "bg-amber-500/20 text-amber-200"
                      : "text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <RankBallIcon tier={t.tier as RankTier} size="sm" />
                    <span>
                      {prefixLabel}
                      {t.label}
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {t.maxElo ? `${t.minElo}–${t.maxElo}` : `≥${t.minElo}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
