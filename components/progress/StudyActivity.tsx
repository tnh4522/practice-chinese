import React from "react";
import { CalendarDays } from "lucide-react";
import { formatVietnameseDate } from "@/lib/date";
import { formatStudyDuration } from "@/lib/utils";
import type { StudySession } from "@/types";

interface StudyActivityProps {
  sessions: StudySession[];
}

const ACTIVITY_LABELS: Record<NonNullable<StudySession["activityType"]>, string> = {
  flashcards: "Ôn thẻ Flashcard",
  quiz: "Làm bài kiểm tra",
  review: "Ôn tập đến hạn",
  vocabulary: "Học từ vựng",
  exercises: "Làm bài tập tổng hợp",
  speaking: "Luyện đọc phát âm",
};

export function StudyActivity({ sessions }: StudyActivityProps) {
  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
        <h2 className="text-lg font-bold text-[var(--color-ink)]">
          Hoạt động học gần đây
        </h2>
      </div>

      {sessions.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--color-muted)]">
          Chưa có phiên học nào được ghi lại.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--color-border)]">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-[var(--color-ink)]">
                  {session.activityType
                    ? ACTIVITY_LABELS[session.activityType]
                    : "Phiên tự học"}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {formatVietnameseDate(session.date)} · Đã ôn {session.reviewedCount} mục
                </p>
              </div>
              <span className="tabular-nums rounded-lg bg-[var(--color-paper-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)]">
                {formatStudyDuration(session.durationSeconds)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
