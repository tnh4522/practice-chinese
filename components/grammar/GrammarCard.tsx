"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import type { GrammarItem } from "@/types";

interface GrammarCardProps {
  item: GrammarItem;
}

export function GrammarCard({ item }: GrammarCardProps) {
  const { settings } = useProgress();
  const preview = item.examples[0];

  return (
    <article className="surface-card flex min-w-0 flex-col justify-between rounded-3xl p-4 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {item.level}
          </span>
          {item.notes && item.notes.length > 0 && (
            <span className="rounded-lg bg-[var(--color-gold-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-gold)]">
              Có lưu ý lỗi thường gặp
            </span>
          )}
        </div>

        <Link href={`/grammar/${item.id}`} className="group mt-3.5 block">
          <h3 className="font-heading text-lg font-bold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-jade)] sm:text-xl">
            {item.title}
          </h3>
        </Link>

        <div className="mt-2.5 rounded-2xl border border-[var(--color-jade)]/25 bg-[var(--color-jade-soft)]/55 px-3.5 py-2.5">
          <p className="hanzi break-words text-sm font-bold text-[var(--color-ink)]">
            {item.pattern}
          </p>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
          {item.explanation}
        </p>

        {preview && (
          <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5">
            <div className="min-w-0">
              <p className="hanzi truncate text-sm font-medium text-[var(--color-ink)]">
                {preview.traditional}
              </p>
              {settings.showPinyin && (
                <p className="truncate text-xs font-semibold text-[var(--color-jade)]">
                  {preview.pinyin}
                </p>
              )}
              <p className="truncate text-xs text-[var(--color-muted)]">
                {preview.vietnamese}
              </p>
            </div>
            <AudioButton
              text={preview.traditional}
              audioSrc={preview.audioSrc}
              label={`Nghe ${preview.traditional}`}
              compact
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end border-t border-[var(--color-border)] pt-3.5">
        <Link
          href={`/grammar/${item.id}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-[var(--color-jade)] hover:bg-[var(--color-jade-soft)]"
        >
          <span>Xem chi tiết & ví dụ</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
