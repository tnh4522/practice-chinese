"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import type { QuizQuestion } from "@/types";

interface MultipleChoiceQuestionProps {
  question: QuizQuestion;
  selectedAnswer: string;
  submitted: boolean;
  onSelect: (optionId: string) => void;
}

export function MultipleChoiceQuestion({
  question,
  selectedAnswer,
  submitted,
  onSelect,
}: MultipleChoiceQuestionProps) {
  const { settings } = useProgress();

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-lg font-semibold leading-snug text-[var(--color-ink)]">
          {question.prompt}
        </p>

        {question.type === "listening" && (question.promptSpeechText || question.promptAudioSrc) && (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4">
            <AudioButton
              text={question.promptSpeechText ?? ""}
              audioSrc={question.promptAudioSrc}
              label="Nghe câu hỏi (zh-TW)"
            />
          </div>
        )}
      </div>

      <div className="grid gap-3" role="radiogroup" aria-label={question.prompt}>
        {(question.options ?? []).map((option) => {
          const isSelected = selectedAnswer === option.id;
          const isCorrect = option.id === question.correctAnswer;

          let stateStyle =
            "border-[var(--color-border-strong)] bg-[var(--color-card)] hover:border-[var(--color-primary)] hover:bg-[var(--color-paper)]";

          if (submitted) {
            if (isCorrect) {
              stateStyle =
                "border-[var(--color-jade)] bg-[var(--color-jade-soft)] text-[var(--color-ink)]";
            } else if (isSelected && !isCorrect) {
              stateStyle =
                "border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-ink)]";
            } else {
              stateStyle = "border-[var(--color-border)] bg-[var(--color-card)] opacity-60";
            }
          } else if (isSelected) {
            stateStyle =
              "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-ink)]";
          }

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted}
              onClick={() => onSelect(option.id)}
              className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors ${stateStyle}`}
            >
              <div>
                <span className="hanzi text-base font-semibold text-[var(--color-ink)]">
                  {option.label}
                </span>
                {settings.showPinyin && option.pinyin && (
                  <span className="ml-2 text-sm font-semibold text-[var(--color-jade)]">
                    ({option.pinyin})
                  </span>
                )}
              </div>

              {submitted && isCorrect && (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[var(--color-jade)]"
                  aria-label="Đáp án đúng"
                />
              )}
              {submitted && isSelected && !isCorrect && (
                <XCircle
                  className="h-5 w-5 shrink-0 text-[var(--color-danger)]"
                  aria-label="Đáp án chưa đúng"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
