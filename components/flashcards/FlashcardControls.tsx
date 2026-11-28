"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import type { RecallRating } from "@/types";

interface FlashcardControlsProps {
  revealed: boolean;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onReveal: () => void;
  onRate: (rating: RecallRating) => void;
}

export function FlashcardControls({
  revealed,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onShuffle,
  onReveal,
  onRate,
}: FlashcardControlsProps) {
  return (
    <div className="space-y-4">
      {!revealed ? (
        <button
          type="button"
          onClick={onReveal}
          className="cta-jade min-h-[52px] w-full rounded-2xl px-6 py-3 text-base font-bold"
        >
          Lật thẻ xem nghĩa
        </button>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onRate("again")}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-[var(--color-seal)] bg-[var(--color-card)] px-5 py-3 text-sm font-bold text-[var(--color-seal)] transition-colors hover:bg-[var(--color-danger-soft)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Chưa nhớ (ôn sau 10 phút)</span>
          </button>

          <button
            type="button"
            onClick={() => onRate("known")}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[var(--color-jade)] px-5 py-3 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Đã nhớ (lên lịch ôn)</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[var(--color-paper-alt)]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Thẻ trước</span>
        </button>

        <button
          type="button"
          onClick={onShuffle}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          <span>Xáo trộn</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[var(--color-paper-alt)]"
        >
          <span>Thẻ tiếp</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
