"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileText,
} from "lucide-react";
import { ALL_LESSON_EXERCISES } from "@/data";
import { countExerciseQuestions } from "@/features/learning/exercise-engine";
import { useProgress } from "@/hooks/useProgress";
import { QUIZ_PASS_SCORE } from "@/lib/constants";
import {
  countDraftAnswered,
  loadExerciseDraft,
  loadLastExerciseSubmission,
} from "@/lib/storage/exercise-draft";
import { cn } from "@/lib/utils";
import { Pagination } from "@/components/common/Pagination";
import { ProgressBar } from "@/components/common/ProgressBar";
import type { TocflLevel } from "@/types";

const EXERCISE_PAGE_SIZE = 6;

export function ExerciseHub() {
  const { progress, isHydrated } = useProgress();
  const [levelFilter, setLevelFilter] = useState<"ALL" | TocflLevel>("ALL");
  const [page, setPage] = useState(1);

  const filteredSets = useMemo(() => {
    if (levelFilter === "ALL") return ALL_LESSON_EXERCISES;
    return ALL_LESSON_EXERCISES.filter((item) => item.level === levelFilter);
  }, [levelFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredSets.length / EXERCISE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedSets = useMemo(() => {
    const start = (safePage - 1) * EXERCISE_PAGE_SIZE;
    return filteredSets.slice(start, start + EXERCISE_PAGE_SIZE);
  }, [filteredSets, safePage]);

  const stats = useMemo(() => {
    const exMap = progress.exercises ?? {};
    const completedCount = ALL_LESSON_EXERCISES.filter(
      (item) => exMap[item.lessonId]?.completed
    ).length;
    const attempted = ALL_LESSON_EXERCISES.map((item) => exMap[item.lessonId]).filter(
      (entry): entry is NonNullable<typeof entry> => Boolean(entry)
    );
    const avgBestScore =
      attempted.length > 0
        ? Math.round(
            attempted.reduce((acc, item) => acc + item.bestScore, 0) /
              attempted.length
          )
        : 0;
    const totalQuestions = ALL_LESSON_EXERCISES.reduce(
      (sum, item) => sum + countExerciseQuestions(item),
      0
    );

    return {
      completedCount,
      attemptedCount: attempted.length,
      avgBestScore,
      totalQuestions,
    };
  }, [progress.exercises]);

  return (
    <div className="space-y-6">
      <section className="surface-elevated rounded-3xl border-[var(--color-gold-border)]/35 p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-jade-soft)] px-3 py-1 text-xs font-bold text-[var(--color-jade)]">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Bài tập tổng hợp 5 dạng · Phồn thể
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[var(--color-ink)]">
              Bài tập ôn luyện Đương Đại 1 (Bài 1 – Bài 15)
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--color-muted)]">
              Mỗi bài gồm đầy đủ 5 dạng đề chuẩn: Từ vựng & Pinyin, Điền từ vào chỗ trống,
              Sắp xếp câu, Dịch thuật hai chiều và Đọc hiểu đoạn văn.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[330px]">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
              <p className="text-xl font-extrabold text-[var(--color-ink)] tabular-nums">
                {stats.completedCount}/{ALL_LESSON_EXERCISES.length}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">Bài đạt ≥{QUIZ_PASS_SCORE}%</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
              <p className="text-xl font-extrabold text-[var(--color-seal)] tabular-nums">
                {stats.totalQuestions}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">Tổng câu hỏi</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
              <p className="text-xl font-extrabold text-[var(--color-jade)] tabular-nums">
                {stats.attemptedCount > 0 ? `${stats.avgBestScore}%` : "—"}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">Điểm TB cao nhất</p>
            </div>
          </div>
        </div>
      </section>

      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5">
          {(["ALL", "A1", "A2"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => {
                setLevelFilter(level);
                setPage(1);
              }}
              className={cn(
                "min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                levelFilter === level
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
              )}
            >
              {level === "ALL"
                ? `Tất cả (${ALL_LESSON_EXERCISES.length} bài)`
                : `TOCFL ${level}`}
            </button>
          ))}
        </div>

        <p className="text-xs font-medium text-[var(--color-muted)]">
          Cấu trúc mỗi bài: 33 câu · 5 dạng · Tự lưu điểm vào Tiến độ
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {paginatedSets.map((exSet) => {
          const exProgress = progress.exercises?.[exSet.lessonId];
          const questionCount = countExerciseQuestions(exSet);
          const passed = Boolean(exProgress?.completed);
          const draft = isHydrated ? loadExerciseDraft(exSet.lessonId) : null;
          const lastSubmission = isHydrated
            ? loadLastExerciseSubmission(exSet.lessonId)
            : null;
          const canReview = Boolean(lastSubmission || draft?.submitted);
          const draftCount = draft && !draft.submitted ? countDraftAnswered(draft) : 0;

          return (
            <div
              key={exSet.id}
              className="surface-card flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center rounded-lg bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                      TOCFL {exSet.level} · Bài {exSet.lessonNumber}
                    </span>
                    <h3 className="mt-2.5 font-heading text-xl font-bold text-[var(--color-ink)]">
                      {exSet.title}
                    </h3>
                    <p className="hanzi text-sm font-semibold text-[var(--color-jade)]">
                      {exSet.traditionalTitle}
                    </p>
                  </div>

                  {draftCount > 0 ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-gold-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-gold)]">
                      Đang làm · {draftCount}/{questionCount}
                    </span>
                  ) : passed ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-jade)]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Đã đạt
                    </span>
                  ) : exProgress ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-gold-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-gold)]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      Đã thử
                    </span>
                  ) : null}
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs text-[var(--color-muted)]">
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2 py-1">
                    Dạng 1: Pinyin & Hán tự ({exSet.part1WritePinyin.length + exSet.part1ChooseHanzi.length})
                  </span>
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2 py-1">
                    Dạng 2: Điền từ ({exSet.part2FillBlank.length})
                  </span>
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2 py-1">
                    Dạng 3: Sắp xếp ({exSet.part3SentenceOrder.length})
                  </span>
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2 py-1">
                    Dạng 4: Dịch thuật ({exSet.part4ViToZh.length + exSet.part4ZhToVi.length})
                  </span>
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2 py-1">
                    Dạng 5: Đọc hiểu ({exSet.part5Questions.length})
                  </span>
                </div>

                {exProgress && (
                  <div className="mt-4">
                    <ProgressBar
                      value={exProgress.bestScore}
                      label={`Điểm cao nhất: ${exProgress.bestScore}% (${exProgress.attempts} lần làm)`}
                      showValue
                      tone={passed ? "jade" : "gold"}
                    />
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  {questionCount} câu hỏi tự luyện
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {canReview && (
                    <Link
                      href={`/exercises/${exSet.lessonId}?mode=review`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)] hover:text-[var(--color-jade)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Xem lại bài đã làm</span>
                    </Link>
                  )}

                  <Link
                    href={
                      draftCount > 0 || !canReview
                        ? `/exercises/${exSet.lessonId}`
                        : `/exercises/${exSet.lessonId}?mode=new`
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-xs font-bold text-white hover:bg-[var(--color-primary-dark)]"
                  >
                    <span>
                      {draftCount > 0
                        ? "Tiếp tục làm"
                        : canReview || exProgress
                          ? "Làm lại bài tập"
                          : "Làm bài tập"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filteredSets.length}
        pageSize={EXERCISE_PAGE_SIZE}
        onPageChange={setPage}
        itemLabel="bài tập"
      />
    </div>
  );
}
