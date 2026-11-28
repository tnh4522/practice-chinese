"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { ALL_LESSONS } from "@/data";
import { formatVietnameseDate } from "@/lib/date";
import { formatStudyDuration } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { ProgressBar } from "@/components/common/ProgressBar";
import { StudyActivity } from "./StudyActivity";

export function ProgressOverview() {
  const { progress, summary, isHydrated } = useProgress();

  if (!isHydrated) {
    return <LoadingState label="Đang tổng hợp tiến độ học tập..." />;
  }

  const hasAnyProgress =
    summary.learnedVocabulary > 0 ||
    summary.completedLessons > 0 ||
    summary.recentSessions.length > 0;

  if (!hasAnyProgress) {
    return (
      <EmptyState
        title="Chưa có dữ liệu tiến độ học tập"
        description="Mọi thống kê được tính trực tiếp từ quá trình học thực tế trên thiết bị của bạn. Hãy bắt đầu với bài từ vựng hoặc flashcard đầu tiên!"
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/flashcards"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Học Flashcards
            </Link>
            <Link
              href="/practice/dd1-lesson-01"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)]"
            >
              Làm bài 1
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Từ đã nhớ vững
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-jade)]">
            {summary.knownVocabulary}
            <span className="text-sm font-normal text-[var(--color-muted)]">
              /{summary.totalVocabulary}
            </span>
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Từ đang học
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-gold)]">
            {summary.learningVocabulary}
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Bài học hoàn thành
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-ink)]">
            {summary.completedLessons}
            <span className="text-sm font-normal text-[var(--color-muted)]">
              /{summary.totalLessons}
            </span>
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Tổng thời gian học
          </div>
          <div className="mt-1 font-heading tabular-nums text-2xl font-extrabold text-[var(--color-ink)]">
            {formatStudyDuration(summary.totalStudySeconds)}
          </div>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {(["A1", "A2"] as const).map((lvl) => {
          const stat = summary.levelStats[lvl];
          return (
            <div key={lvl} className="surface-card rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                  Trình độ TOCFL {lvl}
                </h2>
                <span className="tabular-nums text-sm font-bold text-[var(--color-jade)]">
                  {stat.completedLessons}/{stat.totalLessons} bài
                </span>
              </div>

              <ProgressBar
                value={stat.knownVocabulary}
                max={stat.totalVocabulary}
                label={`Từ đã nhớ: ${stat.knownVocabulary}/${stat.totalVocabulary}`}
                tone="jade"
                showValue
              />

              <div className="flex justify-between text-xs text-[var(--color-muted)]">
                <span>Đang học: {stat.learningVocabulary} từ</span>
                <span>Tổng đã tiếp cận: {stat.learnedVocabulary} từ</span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="surface-card rounded-2xl p-5">
        <h2 className="text-lg font-bold text-[var(--color-ink)]">
          Kết quả theo từng bài học
        </h2>
        <div className="mt-4 divide-y divide-[var(--color-border)]">
          {ALL_LESSONS.map((lesson) => {
            const state = progress.lessons[lesson.id];
            return (
              <div
                key={lesson.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[var(--color-primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                      {lesson.level}
                    </span>
                    <Link
                      href={`/practice/${lesson.id}`}
                      className="truncate text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-primary)]"
                    >
                      {lesson.title}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {state ? (
                    <>
                      <span className="tabular-nums text-[var(--color-muted)]">
                        {state.attempts} lần làm · Cao nhất {state.bestScore ?? 0}%
                      </span>
                      {state.completed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-soft)] px-2.5 py-0.5 font-semibold text-[var(--color-jade)]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Đạt ({formatVietnameseDate(state.completedAt)})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-paper-alt)] px-2.5 py-0.5 font-medium text-[var(--color-muted)]">
                          <Clock className="h-3.5 w-3.5" />
                          Đang luyện
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-[var(--color-muted)]">Chưa làm bài</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <StudyActivity sessions={summary.recentSessions} />
    </div>
  );
}
