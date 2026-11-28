"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { getTopicById } from "@/data";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import type { VocabularyItem, VocabularyStatus } from "@/types";

interface VocabularyCardProps {
  item: VocabularyItem;
}

const STATUS_BADGE: Record<
  VocabularyStatus,
  { label: string; className: string }
> = {
  new: {
    label: "Chưa học",
    className: "bg-[var(--color-paper-alt)] text-[var(--color-muted)]",
  },
  learning: {
    label: "Đang học",
    className: "bg-[var(--color-gold-soft)] text-[var(--color-gold)]",
  },
  known: {
    label: "Đã nhớ",
    className: "bg-[var(--color-jade-soft)] text-[var(--color-jade)]",
  },
};

export function VocabularyCard({ item }: VocabularyCardProps) {
  const { progress, settings, setVocabularyStatus, isHydrated } = useProgress();
  const status: VocabularyStatus = isHydrated
    ? (progress.vocabulary[item.id]?.status ?? "new")
    : "new";
  const topic = getTopicById(item.topicId);
  const badge = STATUS_BADGE[status];
  const firstExample = item.examples[0];

  const handleToggleKnown = () => {
    setVocabularyStatus(item.id, status === "known" ? "learning" : "known");
  };

  return (
    <article className="surface-card flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-bold text-white">
              {item.level}
            </span>
            {topic && (
              <span className="rounded-lg bg-[var(--color-paper-alt)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-muted)]">
                {topic.name}
              </span>
            )}
            <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${badge.className}`}>
              {badge.label}
            </span>
          </div>
          <AudioButton
            text={item.traditional}
            audioSrc={item.audioSrc}
            label={`Nghe ${item.traditional}`}
            compact
          />
        </div>

        <div className="mt-3.5">
          <Link
            href={`/vocabulary/${item.id}`}
            className="group inline-block"
          >
            <h3 className="hanzi text-3xl font-bold tracking-wide text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-jade)]">
              {item.traditional}
            </h3>
          </Link>
          {settings.showPinyin && (
            <p className="mt-0.5 text-sm font-semibold text-[var(--color-jade)]">
              {item.pinyin}
            </p>
          )}
          <p className="mt-1.5 text-base font-bold text-[var(--color-ink)]">
            {item.vietnamese}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[var(--color-muted)]">
            {PART_OF_SPEECH_LABELS[item.partOfSpeech]}
          </p>
        </div>

        {firstExample && (
          <div className="mt-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-xs">
            <p className="hanzi text-sm font-medium text-[var(--color-ink)]">
              {firstExample.traditional}
            </p>
            {settings.showPinyin && (
              <p className="mt-0.5 font-medium text-[var(--color-jade)]">
                {firstExample.pinyin}
              </p>
            )}
            <p className="mt-0.5 text-[var(--color-muted)]">{firstExample.vietnamese}</p>
          </div>
        )}

        {item.taiwanNote && (
          <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-[var(--color-gold-soft)]/70 px-2.5 py-2 text-xs leading-relaxed text-[var(--color-ink)]">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
            <span>{item.taiwanNote}</span>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
        <button
          type="button"
          onClick={handleToggleKnown}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
            status === "known"
              ? "bg-[var(--color-jade)] text-white"
              : "border border-[var(--color-border-strong)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:border-[var(--color-jade)] hover:text-[var(--color-jade)]"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{status === "known" ? "Đã nhớ" : "Đánh dấu đã nhớ"}</span>
        </button>

        <Link
          href={`/vocabulary/${item.id}`}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-xs font-bold text-[var(--color-jade)] hover:bg-[var(--color-jade-soft)]"
        >
          <span>Chi tiết</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
