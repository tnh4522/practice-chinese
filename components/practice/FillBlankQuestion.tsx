"use client";

import React from "react";
import { AudioButton } from "@/components/audio/AudioButton";
import type { QuizQuestion } from "@/types";

interface FillBlankQuestionProps {
  question: QuizQuestion;
  value: string;
  submitted: boolean;
  onChange: (value: string) => void;
}

export function FillBlankQuestion({
  question,
  value,
  submitted,
  onChange,
}: FillBlankQuestionProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="hanzi text-lg font-semibold leading-relaxed text-[var(--color-ink)]">
          {question.prompt}
        </p>

        {(question.promptSpeechText || question.promptAudioSrc) && (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4">
            <AudioButton
              text={question.promptSpeechText ?? ""}
              audioSrc={question.promptAudioSrc}
              label="Nghe câu hỏi"
            />
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor={`fill-blank-${question.id}`}
          className="mb-1.5 block text-xs font-medium text-[var(--color-muted)]"
        >
          Nhập chữ Hán / pinyin hoặc chạm chọn gợi ý bên dưới
        </label>
        <input
          id={`fill-blank-${question.id}`}
          type="text"
          disabled={submitted}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Nhập đáp án vào đây..."
          className="hanzi min-h-[48px] w-full rounded-xl border-2 border-[var(--color-border-strong)] bg-[var(--color-paper)] px-4 text-lg font-semibold text-[var(--color-ink)] placeholder:text-sm placeholder:font-normal placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-75"
        />
      </div>

      {question.options && question.options.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--color-muted)]">
            Gợi ý chọn nhanh:
          </p>
          <div className="flex flex-wrap gap-2">
            {question.options.map((chip) => {
              const selected = value.trim() === chip.label;
              return (
                <button
                  key={chip.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => onChange(chip.label)}
                  className={`hanzi min-h-[44px] rounded-xl border px-4 py-2 text-base font-semibold transition-colors ${
                    selected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                      : "border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                  } disabled:cursor-not-allowed disabled:opacity-65`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
