"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Heart,
  Music,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import {
  calculateComboMultiplier,
  calculatePointsForAnswer,
  generateAudioDashQuestions,
} from "@/features/learning/game-engine";
import { playGameSfx, startGameBgm } from "@/lib/audio/game-sound-engine";
import { useAudio } from "@/hooks/useAudio";
import { useProgress } from "@/hooks/useProgress";
import { ProgressBar } from "@/components/common/ProgressBar";
import { GameResultCard } from "./GameResultCard";
import type { GameQuestion, VocabularyItem } from "@/types";

const MAX_LIVES = 3;
const ROUND_SIZE = 10;

interface AudioDashGameProps {
  pool: VocabularyItem[];
  scopeLabel: string;
  onExit: () => void;
}

export function AudioDashGame({
  pool,
  scopeLabel,
  onExit,
}: AudioDashGameProps) {
  const { settings, progress, completeGame, rateVocabulary } = useProgress();
  const { play, isPlaying } = useAudio();

  const [questions, setQuestions] = useState<GameQuestion[]>(() =>
    generateAudioDashQuestions(pool, ROUND_SIZE)
  );
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [finalDuration, setFinalDuration] = useState(0);
  const [bgmEnabled, setBgmEnabled] = useState(true);

  const startTimeRef = useRef<number | null>(null);
  const recordedRef = useRef(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (finished || !bgmEnabled || !settings.audioEnabled) return;
    const bgm = startGameBgm();
    return () => bgm.stop();
  }, [bgmEnabled, finished, settings.audioEnabled]);

  const currentQuestion = questions[index];

  // Auto-play pronunciation on new question
  useEffect(() => {
    if (finished || !currentQuestion || !settings.audioEnabled) return;
    const timer = setTimeout(() => {
      void play(currentQuestion.speechText, currentQuestion.promptAudioSrc);
    }, 150);
    return () => clearTimeout(timer);
  }, [currentQuestion, finished, play, settings.audioEnabled]);

  const finishGame = useCallback(
    (finalScore: number, finalMaxCombo: number, reviewed: number, completedRound: boolean) => {
      if (recordedRef.current) return;
      recordedRef.current = true;
      const startedAt = startTimeRef.current ?? Date.now();
      const elapsed = Math.max(
        1,
        Math.round((Date.now() - startedAt) / 1000)
      );
      setFinalDuration(elapsed);
      const prevBest = progress.gameStats?.audio_dash?.bestScore ?? 0;
      setIsNewRecord(finalScore > 0 && finalScore > prevBest);
      completeGame("audio_dash", {
        score: finalScore,
        maxCombo: finalMaxCombo,
        durationSeconds: elapsed,
        reviewedCount: reviewed,
        completedRound,
      });
      setFinished(true);
    },
    [completeGame, progress.gameStats?.audio_dash?.bestScore]
  );

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (finished || selectedOptionId !== null || !currentQuestion) return;

      const isCorrect = optionId === currentQuestion.correctOptionId;
      setSelectedOptionId(optionId);
      setAttemptedCount((a) => a + 1);

      const { points, nextCombo } = calculatePointsForAnswer(isCorrect, combo, 120);
      setScore((s) => s + points);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        playGameSfx("correct");
        if (settings.audioEnabled) {
          void play(currentQuestion.speechText, currentQuestion.promptAudioSrc);
        }
      } else {
        setLives((l) => l - 1);
        playGameSfx("wrong");
      }

      rateVocabulary(currentQuestion.vocabularyId, isCorrect ? "known" : "again");
    },
    [combo, currentQuestion, finished, play, rateVocabulary, selectedOptionId, settings.audioEnabled]
  );

  const handleNext = useCallback(() => {
    if (selectedOptionId === null) return;
    if (lives <= 0 || index + 1 >= questions.length) {
      finishGame(score, maxCombo, attemptedCount, lives > 0);
    } else {
      setIndex((i) => i + 1);
      setSelectedOptionId(null);
    }
  }, [
    attemptedCount,
    finishGame,
    index,
    lives,
    maxCombo,
    questions.length,
    score,
    selectedOptionId,
  ]);

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      if (selectedOptionId === null && e.key >= "1" && e.key <= "4") {
        const opt = currentQuestion.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handleSelectOption(opt.id);
        }
      } else if (e.code === "Space") {
        e.preventDefault();
        void play(currentQuestion.speechText, currentQuestion.promptAudioSrc);
      } else if (e.key === "Enter" && selectedOptionId !== null) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, finished, handleNext, handleSelectOption, play, selectedOptionId]);

  const handleRestart = () => {
    recordedRef.current = false;
    startTimeRef.current = Date.now();
    setQuestions(generateAudioDashQuestions(pool, ROUND_SIZE));
    setIndex(0);
    setLives(MAX_LIVES);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setAttemptedCount(0);
    setSelectedOptionId(null);
    setIsNewRecord(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <GameResultCard
        title={lives <= 0 ? "Hết lượt nghe rồi!" : "Hoàn thành vòng nghe!"}
        subtitle={`Nghe & Bắt chữ · ${scopeLabel}`}
        score={score}
        correctCount={correctCount}
        totalAttempted={attemptedCount}
        maxCombo={maxCombo}
        durationSeconds={finalDuration}
        isNewRecord={isNewRecord}
        onPlayAgain={handleRestart}
        onChangeMode={onExit}
      />
    );
  }

  if (!currentQuestion) return null;

  const multiplier = calculateComboMultiplier(combo);
  const isCorrectAnswer = selectedOptionId === currentQuestion.correctOptionId;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="surface-card rounded-3xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-[var(--color-muted)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Thoát
            </button>

            <button
              type="button"
              onClick={() => setBgmEnabled((v) => !v)}
              aria-label={bgmEnabled ? "Tắt nhạc nền" : "Bật nhạc nền"}
              title={bgmEnabled ? "Tắt nhạc nền" : "Bật nhạc nền"}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] px-2.5 text-xs font-semibold text-[var(--color-muted)] transition-colors hover:border-[var(--color-jade)] hover:text-[var(--color-ink)]"
            >
              {bgmEnabled ? (
                <Music className="h-3.5 w-3.5 text-[var(--color-jade)]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{bgmEnabled ? "Nhạc nền" : "Đã tắt"}</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1" aria-label={`Còn ${lives} tim`}>
              {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-5 w-5 ${
                    idx < lives
                      ? "fill-[var(--color-seal)] text-[var(--color-seal)]"
                      : "text-[var(--color-border)]"
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--color-gold)]">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Combo {combo}</span>
              {multiplier > 1 && (
                <span className="rounded-md bg-[var(--color-gold)] px-1.5 py-0.5 text-[10px] text-white">
                  x{multiplier}
                </span>
              )}
            </div>

            <div className="tabular-nums text-right">
              <div className="text-[11px] font-medium text-[var(--color-muted)]">
                Điểm
              </div>
              <div className="font-heading text-lg font-extrabold text-[var(--color-jade)]">
                {score.toLocaleString("vi-VN")}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <ProgressBar
            value={index + (selectedOptionId ? 1 : 0)}
            max={questions.length}
            label={`Câu ${index + 1}/${questions.length}`}
            showValue
          />
        </div>
      </div>

      <div className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="rounded-lg bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-jade)]">
            Nghe & Bắt chữ · {scopeLabel}
          </span>
          <p className="mt-3 text-sm font-medium text-[var(--color-muted)]">
            {currentQuestion.prompt}
          </p>

          <button
            type="button"
            onClick={() =>
              void play(currentQuestion.speechText, currentQuestion.promptAudioSrc)
            }
            aria-label="Phát âm thanh câu hỏi"
            className={`mt-5 flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all ${
              isPlaying
                ? "scale-105 border-[var(--color-jade)] bg-[var(--color-jade)] text-white shadow-lg"
                : "border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold)] hover:scale-105 hover:bg-[var(--color-jade)] hover:text-white"
            }`}
          >
            <Volume2 className="h-9 w-9" aria-hidden="true" />
          </button>
          <span className="mt-2 text-xs text-[var(--color-muted)]">
            Nhấn để nghe lại (Space)
          </span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {currentQuestion.options.map((opt, optIdx) => {
            const isSelected = selectedOptionId === opt.id;
            const isCorrectOpt = opt.id === currentQuestion.correctOptionId;
            const showResult = selectedOptionId !== null;

            let stateClass =
              "border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-jade)]/60";
            if (showResult && isCorrectOpt) {
              stateClass =
                "border-[var(--color-jade)] bg-[var(--color-jade-soft)] text-[var(--color-jade)]";
            } else if (showResult && isSelected && !isCorrectOpt) {
              stateClass =
                "border-[var(--color-seal)] bg-[var(--color-seal)]/10 text-[var(--color-seal)]";
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={selectedOptionId !== null}
                onClick={() => handleSelectOption(opt.id)}
                className={`flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${stateClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold opacity-75">
                    {optIdx + 1}
                  </span>
                  <div>
                    <div className="hanzi text-2xl font-bold">{opt.label}</div>
                    {(showResult || settings.showPinyin) && opt.subLabel && (
                      <div className="text-xs opacity-75">{opt.subLabel}</div>
                    )}
                  </div>
                </div>
                {showResult && isCorrectOpt && (
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                {showResult && isSelected && !isCorrectOpt && (
                  <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {selectedOptionId !== null && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div
                className={`text-xs font-bold ${
                  isCorrectAnswer
                    ? "text-[var(--color-jade)]"
                    : "text-[var(--color-seal)]"
                }`}
              >
                {isCorrectAnswer ? "Chính xác!" : "Chưa chính xác"}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <span className="hanzi text-lg font-bold text-[var(--color-ink)]">
                  {currentQuestion.traditional}
                </span>
                <span className="text-sm font-medium text-[var(--color-jade)]">
                  {currentQuestion.pinyin}
                </span>
                <span className="text-sm text-[var(--color-muted)]">
                  — {currentQuestion.meaningVi}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              {lives <= 0 || index + 1 >= questions.length
                ? "Xem kết quả"
                : "Câu tiếp theo"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
