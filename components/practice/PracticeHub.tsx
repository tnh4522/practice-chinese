"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Gamepad2, Headphones, Mic } from "lucide-react";
import { ALL_LESSONS } from "@/data";
import { useProgress } from "@/hooks/useProgress";
import { Pagination } from "@/components/common/Pagination";
import type { TocflLevel } from "@/types";

const PRACTICE_PAGE_SIZE = 6;

export function PracticeHub() {
  const { progress, isHydrated } = useProgress();
  const [levelFilter, setLevelFilter] = useState<TocflLevel | "ALL">("ALL");
  const [page, setPage] = useState(1);

  const lessons = useMemo(
    () =>
      levelFilter === "ALL"
        ? ALL_LESSONS
        : ALL_LESSONS.filter((l) => l.level === levelFilter),
    [levelFilter]
  );

  const totalPages = Math.max(1, Math.ceil(lessons.length / PRACTICE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLessons = useMemo(() => {
    const start = (safePage - 1) * PRACTICE_PAGE_SIZE;
    return lessons.slice(start, start + PRACTICE_PAGE_SIZE);
  }, [lessons, safePage]);

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
        <div
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5"
          role="group"
          aria-label="Lọc bài luyện nghe theo cấp độ"
        >
          {(["ALL", "A1", "A2"] as const).map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl);
                  setPage(1);
                }}
                className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? "bg-[var(--color-primary)] text-white shadow-xs"
                    : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                }`}
              >
                {lvl === "ALL" ? `Tất cả ${ALL_LESSONS.length} bài` : `TOCFL ${lvl}`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-medium text-[var(--color-muted)]">
            Audio MP3 trực tiếp từ SGK Đương Đại 1 + hội thoại & quiz kiểm tra
          </p>
          <Link
            href="/speaking"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)]"
          >
            <Mic className="h-3.5 w-3.5 text-[var(--color-jade)]" aria-hidden="true" />
            Luyện đọc phát âm
          </Link>
          <Link
            href="/game"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--color-jade-soft)] px-3 py-1.5 text-xs font-bold text-[var(--color-jade)] transition-colors hover:bg-[var(--color-jade)] hover:text-white"
          >
            <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
            Thử Quiz Game
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {paginatedLessons.map((lesson) => {
          const lessonState = isHydrated ? progress.lessons[lesson.id] : undefined;
          const completed = Boolean(lessonState?.completed);

          return (
            <article
              key={lesson.id}
              className="surface-card flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                      {lesson.level}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-[var(--color-muted)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lesson.estimatedMinutes} phút
                    </span>
                    {lesson.audioTracks && lesson.audioTracks.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-gold-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-gold)]">
                        <Headphones className="h-3 w-3" aria-hidden="true" />
                        MP3
                      </span>
                    )}
                  </div>

                  {completed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-jade)]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hoàn thành
                    </span>
                  )}
                </div>

                <h3 className="mt-3.5 font-heading text-xl font-bold text-[var(--color-ink)]">
                  {lesson.title}
                </h3>
                <p className="hanzi text-sm font-semibold text-[var(--color-jade)]">
                  {lesson.traditionalTitle}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  {lesson.description}
                </p>

                <ul className="mt-3 space-y-1 text-xs text-[var(--color-muted)]">
                  {lesson.objectives.slice(0, 2).map((obj, idx) => (
                    <li key={idx}>• {obj}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
                <div className="text-xs text-[var(--color-muted)]">
                  {lessonState ? (
                    <span>
                      Điểm cao nhất:{" "}
                      <strong className="tabular-nums text-[var(--color-ink)]">
                        {lessonState.bestScore ?? 0}%
                      </strong>{" "}
                      ({lessonState.attempts} lần)
                    </span>
                  ) : (
                    <span>{lesson.vocabularyIds.length} từ · 6 câu hỏi</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/exercises/${lesson.id}`}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                  >
                    Bài tập
                  </Link>
                  <Link
                    href={`/practice/${lesson.id}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-xs font-bold text-white hover:bg-[var(--color-primary-dark)]"
                  >
                    <span>{lessonState ? "Làm lại" : "Bắt đầu"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={lessons.length}
        pageSize={PRACTICE_PAGE_SIZE}
        onPageChange={setPage}
        itemLabel="bài luyện nghe"
      />
    </div>
  );
}
