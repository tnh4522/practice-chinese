"use client";

import React from "react";
import { RotateCw } from "lucide-react";
import { PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { getTopicById } from "@/data";
import { AudioButton } from "@/components/audio/AudioButton";
import type { VocabularyItem } from "@/types";

interface FlashcardProps {
  item: VocabularyItem;
  revealed: boolean;
  showPinyin?: boolean;
  onReveal: () => void;
}

export function Flashcard({
  item,
  revealed,
  showPinyin = true,
  onReveal,
}: FlashcardProps) {
  const topic = getTopicById(item.topicId);
  const example = item.examples[0];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onReveal}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onReveal();
        }
      }}
      aria-label={
        revealed
          ? `Thẻ đang mở mặt sau: ${item.traditional} - ${item.vietnamese}. Nhấn để lật lại.`
          : `Thẻ mặt trước: ${item.traditional}. Nhấn để xem pinyin và nghĩa.`
      }
      className="surface-elevated flex min-h-[360px] w-full cursor-pointer flex-col justify-between rounded-3xl border-[var(--color-gold-border)]/40 p-6 transition-all hover:border-[var(--color-jade)]/60 sm:p-8"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-bold text-white">
            {item.level}
          </span>
          {topic && (
            <span className="rounded-lg bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-jade)]">
              {topic.name}
            </span>
          )}
          <span className="text-xs font-medium text-[var(--color-muted)]">
            {PART_OF_SPEECH_LABELS[item.partOfSpeech]}
          </span>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <AudioButton
            text={item.traditional}
            audioSrc={item.audioSrc}
            label="Nghe"
            compact
          />
        </div>
      </div>

      <div className="my-6 flex flex-col items-center justify-center text-center">
        <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-paper)] px-8 py-5 shadow-xs">
          <p className="hanzi text-5xl font-bold tracking-wider text-[var(--color-ink)] sm:text-6xl">
            {item.traditional}
          </p>
        </div>

        {!revealed ? (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-4 py-1.5 text-xs font-semibold text-[var(--color-ink)]">
            <RotateCw className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
            <span>Nhấn vào thẻ hoặc phím Space để lật mặt sau</span>
          </p>
        ) : (
          <div className="mt-5 w-full max-w-lg space-y-3 border-t border-[var(--color-border)] pt-5">
            {showPinyin && (
              <p className="text-xl font-bold text-[var(--color-jade)]">
                {item.pinyin}
              </p>
            )}
            <p className="font-heading text-2xl font-extrabold text-[var(--color-ink)]">
              {item.vietnamese}
            </p>
            {example && (
              <div className="mt-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4 text-left">
                <p className="hanzi text-base font-medium text-[var(--color-ink)]">
                  {example.traditional}
                </p>
                {showPinyin && (
                  <p className="mt-0.5 text-xs font-semibold text-[var(--color-jade)]">
                    {example.pinyin}
                  </p>
                )}
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  {example.vietnamese}
                </p>
              </div>
            )}
            {item.taiwanNote && (
              <p className="rounded-xl bg-[var(--color-gold-soft)] px-3 py-2 text-xs text-[var(--color-ink)]">
                Ghi chú Đài Loan: {item.taiwanNote}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
        <span>{revealed ? "Mặt sau · Đánh giá bên dưới" : "Mặt trước · Chữ Phồn thể"}</span>
        <span>Phím tắt: Space lật · 1/2 đánh giá</span>
      </div>
    </div>
  );
}
