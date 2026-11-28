"use client";

import React from "react";
import { Award, Flame, RotateCcw, Sparkles, Timer, Trophy } from "lucide-react";

interface GameResultCardProps {
  title: string;
  subtitle: string;
  score: number;
  correctCount: number;
  totalAttempted: number;
  maxCombo: number;
  durationSeconds: number;
  isNewRecord: boolean;
  extraStatLabel?: string;
  extraStatValue?: string;
  onPlayAgain: () => void;
  onChangeMode: () => void;
}

export function GameResultCard({
  title,
  subtitle,
  score,
  correctCount,
  totalAttempted,
  maxCombo,
  durationSeconds,
  isNewRecord,
  extraStatLabel,
  extraStatValue,
  onPlayAgain,
  onChangeMode,
}: GameResultCardProps) {
  const accuracy =
    totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

  return (
    <div className="surface-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-2xl border ${
            isNewRecord
              ? "border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
              : "border-[var(--color-jade)]/30 bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
          }`}
        >
          {isNewRecord ? (
            <Trophy className="h-8 w-8" aria-hidden="true" />
          ) : (
            <Award className="h-8 w-8" aria-hidden="true" />
          )}
        </div>

        {isNewRecord && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--color-gold)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Kỷ lục mới!
          </span>
        )}

        <h2 className="mt-3 font-heading text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">{subtitle}</p>

        <div className="mt-6 w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)]/60 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Tổng điểm
          </div>
          <div className="tabular-nums mt-1 font-heading text-4xl font-extrabold text-[var(--color-jade)]">
            {score.toLocaleString("vi-VN")}
          </div>
        </div>

        <div className="mt-4 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-3.5 text-left">
            <div className="text-xs font-medium text-[var(--color-muted)]">
              Độ chính xác
            </div>
            <div className="tabular-nums mt-1 text-lg font-bold text-[var(--color-ink)]">
              {accuracy}%{" "}
              <span className="text-xs font-normal text-[var(--color-muted)]">
                ({correctCount}/{totalAttempted})
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-3.5 text-left">
            <div className="flex items-center gap-1 text-xs font-medium text-[var(--color-muted)]">
              <Flame className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
              Combo cao nhất
            </div>
            <div className="tabular-nums mt-1 text-lg font-bold text-[var(--color-ink)]">
              {maxCombo}
            </div>
          </div>

          <div className="col-span-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-3.5 text-left sm:col-span-1">
            <div className="flex items-center gap-1 text-xs font-medium text-[var(--color-muted)]">
              <Timer className="h-3.5 w-3.5 text-[var(--color-jade)]" aria-hidden="true" />
              {extraStatLabel ?? "Thời gian"}
            </div>
            <div className="tabular-nums mt-1 text-lg font-bold text-[var(--color-ink)]">
              {extraStatValue ?? `${durationSeconds}s`}
            </div>
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--color-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Chơi lại
          </button>
          <button
            type="button"
            onClick={onChangeMode}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] px-5 py-3 text-sm font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)]"
          >
            Chọn chế độ khác
          </button>
        </div>
      </div>
    </div>
  );
}
