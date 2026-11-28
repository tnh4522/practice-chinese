"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import { PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { formatRelativeReviewTime } from "@/lib/date";
import { ALL_LESSONS, ALL_VOCABULARY, getTopicById } from "@/data";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import type { VocabularyItem, VocabularyStatus } from "@/types";

interface VocabularyDetailProps {
  item: VocabularyItem;
}

export function VocabularyDetail({ item }: VocabularyDetailProps) {
  const { progress, settings, now, setVocabularyStatus, isHydrated } = useProgress();
  const entry = isHydrated ? progress.vocabulary[item.id] : undefined;
  const status: VocabularyStatus = entry?.status ?? "new";
  const topic = getTopicById(item.topicId);

  const index = ALL_VOCABULARY.findIndex((v) => v.id === item.id);
  const prevItem = index > 0 ? ALL_VOCABULARY[index - 1] : null;
  const nextItem =
    index >= 0 && index < ALL_VOCABULARY.length - 1
      ? ALL_VOCABULARY[index + 1]
      : null;

  const relatedLesson = ALL_LESSONS.find((lesson) =>
    lesson.vocabularyIds.includes(item.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/vocabulary"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại kho từ vựng</span>
        </Link>

        {relatedLesson && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/exercises/${relatedLesson.id}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)]"
            >
              <span>Làm bài tập {relatedLesson.title.split(":")[0]}</span>
            </Link>
            <Link
              href={`/practice/${relatedLesson.id}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-jade-soft)] px-4 py-2 text-sm font-bold text-[var(--color-jade)] hover:opacity-90"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Luyện nghe {relatedLesson.title.split(":")[0]}</span>
            </Link>
          </div>
        )}
      </div>

      <section className="surface-elevated rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-bold text-white">
                TOCFL {item.level}
              </span>
              {topic && (
                <span className="rounded-lg bg-[var(--color-paper-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--color-muted)]">
                  {topic.name} ({topic.traditionalName})
                </span>
              )}
              <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--color-muted)]">
                {PART_OF_SPEECH_LABELS[item.partOfSpeech]}
              </span>
            </div>

            <h2 className="hanzi mt-5 text-5xl font-bold tracking-wider text-[var(--color-ink)] sm:text-6xl">
              {item.traditional}
            </h2>
            {settings.showPinyin && (
              <p className="mt-2.5 text-xl font-bold text-[var(--color-jade)]">
                {item.pinyin}
              </p>
            )}
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-ink)]">
              {item.vietnamese}
            </p>
          </div>

          <AudioButton
            text={item.traditional}
            audioSrc={item.audioSrc}
            label="Phát âm chuẩn (zh-TW)"
          />
        </div>

        {item.taiwanNote && (
          <div className="mt-6 rounded-2xl border border-[var(--color-gold-border)]/45 bg-[var(--color-gold-soft)] p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" />
              <div className="text-sm leading-relaxed text-[var(--color-ink)]">
                <strong className="font-bold">Ghi chú văn hóa & cách dùng tại Đài Loan: </strong>
                {item.taiwanNote}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-[var(--color-border)] pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-[var(--color-ink)]">
                Trạng thái ghi nhớ cá nhân
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {entry?.nextReviewAt
                    ? `Lịch ôn tiếp theo: ${formatRelativeReviewTime(entry.nextReviewAt, now)}`
                    : "Chưa có lịch ôn tập"}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "new", label: "Chưa học" },
                  { value: "learning", label: "Đang học" },
                  { value: "known", label: "Đã nhớ" },
                ] as const
              ).map((option) => {
                const active = status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setVocabularyStatus(item.id, option.value)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      active
                        ? option.value === "known"
                          ? "bg-[var(--color-jade)] text-white"
                          : option.value === "learning"
                            ? "bg-[var(--color-gold-bright)] text-[#183f37]"
                            : "bg-[var(--color-ink)] text-[var(--color-card)]"
                        : "border border-[var(--color-border-strong)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                    }`}
                  >
                    {active && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="surface-card rounded-3xl p-6">
        <h3 className="font-heading text-xl font-bold text-[var(--color-ink)]">
          Ví dụ thực tế ({item.examples.length})
        </h3>
        <div className="mt-4 space-y-3">
          {item.examples.map((ex, idx) => (
            <div
              key={`${item.id}-ex-${idx}`}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <p className="hanzi text-xl font-medium text-[var(--color-ink)]">
                  {ex.traditional}
                </p>
                {settings.showPinyin && (
                  <p className="text-sm font-semibold text-[var(--color-jade)]">
                    {ex.pinyin}
                  </p>
                )}
                <p className="text-sm text-[var(--color-muted)]">{ex.vietnamese}</p>
              </div>
              <AudioButton
                text={ex.traditional}
                audioSrc={ex.audioSrc}
                label="Nghe câu ví dụ"
                compact
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        {prevItem ? (
          <Link
            href={`/vocabulary/${prevItem.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hanzi">{prevItem.traditional}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextItem && (
          <Link
            href={`/vocabulary/${nextItem.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
          >
            <span className="hanzi">{nextItem.traditional}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
