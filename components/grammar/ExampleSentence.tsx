"use client";

import React from "react";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import type { GrammarExample } from "@/types";

interface ExampleSentenceProps {
  example: GrammarExample;
}

export function ExampleSentence({ example }: ExampleSentenceProps) {
  const { settings } = useProgress();

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <p className="hanzi text-xl font-medium text-[var(--color-ink)]">
          {example.traditional}
        </p>
        {settings.showPinyin && (
          <p className="text-sm font-semibold text-[var(--color-jade)]">
            {example.pinyin}
          </p>
        )}
        <p className="text-sm text-[var(--color-muted)]">{example.vietnamese}</p>
      </div>
      <AudioButton
        text={example.traditional}
        audioSrc={example.audioSrc}
        label="Nghe ví dụ"
        compact
      />
    </div>
  );
}
