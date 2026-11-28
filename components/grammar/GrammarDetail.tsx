"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ClipboardCheck, Headphones } from "lucide-react";
import { getLessonById } from "@/data";
import { ExampleSentence } from "./ExampleSentence";
import type { GrammarItem } from "@/types";

interface GrammarDetailProps {
  item: GrammarItem;
}

export function GrammarDetail({ item }: GrammarDetailProps) {
  const relatedLessons = (item.lessonIds ?? [])
    .map((id) => getLessonById(id))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));

  return (
    <div className="space-y-6">
      <Link
        href="/grammar"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Quay lại danh sách ngữ pháp</span>
      </Link>

      <section className="surface-elevated rounded-3xl p-6 sm:p-8">
        <span className="inline-block rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-bold text-white">
          TOCFL {item.level}
        </span>

        <h2 className="mt-3 font-heading text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl">
          {item.title}
        </h2>

        <div className="mt-4 rounded-2xl border border-[var(--color-jade)]/30 bg-[var(--color-jade-soft)]/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-jade)]">
            Công thức cấu trúc
          </p>
          <p className="hanzi mt-1 text-lg font-bold text-[var(--color-ink)]">
            {item.pattern}
          </p>
        </div>

        <div className="mt-5">
          <h3 className="font-heading text-base font-bold text-[var(--color-ink)]">
            Giải thích cách dùng
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[var(--color-ink)]">
            {item.explanation}
          </p>
        </div>
      </section>

      <section className="surface-card rounded-3xl p-6">
        <h3 className="font-heading text-xl font-bold text-[var(--color-ink)]">
          Câu ví dụ minh họa ({item.examples.length})
        </h3>
        <div className="mt-4 space-y-3">
          {item.examples.map((ex, idx) => (
            <ExampleSentence key={`${item.id}-ex-${idx}`} example={ex} />
          ))}
        </div>
      </section>

      {item.notes && item.notes.length > 0 && (
        <section className="rounded-3xl border border-[var(--color-gold-border)]/45 bg-[var(--color-gold-soft)] p-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-[var(--color-gold)]" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
              Lưu ý & lỗi người Việt thường gặp
            </h3>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--color-ink)]">
            {item.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      {relatedLessons.length > 0 && (
        <section className="surface-card rounded-3xl p-6">
          <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
            Bài học & Luyện nghe liên quan
          </h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {relatedLessons.map((lesson) => (
              <div key={lesson.id} className="flex flex-wrap gap-2">
                <Link
                  href={`/exercises/${lesson.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)]"
                >
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Làm bài tập {lesson.title}</span>
                </Link>
                <Link
                  href={`/practice/${lesson.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                >
                  <Headphones className="h-4 w-4" aria-hidden="true" />
                  <span>Luyện nghe</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
