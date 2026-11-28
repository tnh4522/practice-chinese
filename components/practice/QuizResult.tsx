"use client";

import React from "react";
import Link from "next/link";
import { Award, ArrowRight, RotateCcw } from "lucide-react";
import { QUIZ_PASS_SCORE } from "@/lib/constants";
import { formatStudyDuration } from "@/lib/utils";
import type { Lesson } from "@/types";

interface QuizResultProps {
  lesson: Lesson;
  nextLesson?: Lesson;
  correctCount: number;
  totalQuestions: number;
  score: number;
  durationSeconds: number;
  onRetry: () => void;
}

export function QuizResult({
  lesson,
  nextLesson,
  correctCount,
  totalQuestions,
  score,
  durationSeconds,
  onRetry,
}: QuizResultProps) {
  const passed = score >= QUIZ_PASS_SCORE;

  return (
    <section className="surface-card rounded-3xl p-6 text-center sm:p-8">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
          passed
            ? "bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
            : "bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
        }`}
      >
        <Award className="h-8 w-8" aria-hidden="true" />
      </div>

      <h2 className="mt-4 text-2xl font-bold text-[var(--color-ink)]">
        {passed ? "Hoàn thành bài kiểm tra!" : "Cần ôn tập thêm một chút"}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--color-muted)]">{lesson.title}</p>

      <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[var(--color-paper)] p-4">
          <div
            className={`tabular-nums text-2xl font-bold ${
              passed ? "text-[var(--color-jade)]" : "text-[var(--color-primary)]"
            }`}
          >
            {score}%
          </div>
          <div className="mt-0.5 text-xs text-[var(--color-muted)]">Điểm số</div>
        </div>
        <div className="rounded-2xl bg-[var(--color-paper)] p-4">
          <div className="tabular-nums text-2xl font-bold text-[var(--color-ink)]">
            {correctCount}/{totalQuestions}
          </div>
          <div className="mt-0.5 text-xs text-[var(--color-muted)]">Câu đúng</div>
        </div>
        <div className="rounded-2xl bg-[var(--color-paper)] p-4">
          <div className="tabular-nums text-lg font-bold text-[var(--color-ink)]">
            {formatStudyDuration(durationSeconds)}
          </div>
          <div className="mt-0.5 text-xs text-[var(--color-muted)]">Thời gian</div>
        </div>
      </div>

      <p className="mt-4 text-xs text-[var(--color-muted)]">
        {passed
          ? `Bạn đã đạt từ ${QUIZ_PASS_SCORE}% trở lên — bài học này được đánh dấu hoàn thành.`
          : `Đạt tối thiểu ${QUIZ_PASS_SCORE}% để hoàn thành bài học. Hãy thử lại nhé!`}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Làm lại bài này</span>
        </button>

        {nextLesson ? (
          <Link
            href={`/practice/${nextLesson.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
          >
            <span>Bài tiếp theo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/practice"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
          >
            <span>Về danh sách bài học</span>
          </Link>
        )}
      </div>
    </section>
  );
}
