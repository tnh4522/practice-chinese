"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Flame, Heart, Music, Timer, Volume2, VolumeX, XCircle } from "lucide-react";
import {
  calculateComboMultiplier,
  calculatePointsForAnswer,
  generateHanziMeaningQuestions,
  generateSpeedSprintQuestions,
} from "@/features/learning/game-engine";
import { playGameSfx, startGameBgm } from "@/lib/audio/game-sound-engine";
import { useAudio } from "@/hooks/useAudio";
import { useProgress } from "@/hooks/useProgress";
import { GameResultCard } from "./GameResultCard";
import type { GameQuestion, VocabularyItem } from "@/types";

const SPRINT_SECONDS = 60;
const MAX_LIVES = 3;

interface SpeedSprintGameProps {
  pool: VocabularyItem[];
  scopeLabel: string;
  mode?: "speed_sprint" | "hanzi_meaning";
  onExit: () => void;
}

export function SpeedSprintGame({
  pool,
  scopeLabel,
  mode = "speed_sprint",
  onExit,
}: SpeedSprintGameProps) {
  const { settings, progress, completeGame, rateVocabulary } = useProgress();
  const { play } = useAudio();

  const buildQuestions = useCallback(
    (count: number) =>
      mode === "hanzi_meaning"
        ? generateHanziMeaningQuestions(pool, count)
        : generateSpeedSprintQuestions(pool, count, "mixed"),
    [mode, pool]
  );

  const [questions, setQuestions] = useState<GameQuestion[]>(() =>
    buildQuestions(30)
  );
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SPRINT_SECONDS);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);

  const recordedRef = useRef(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentQuestion = questions[index];

  const finishGame = useCallback(
    (finalScore: number, finalMaxCombo: number, reviewed: number, elapsedSeconds: number) => {
      if (recordedRef.current) return;
      recordedRef.current = true;
      const prevBest = progress.gameStats?.[mode]?.bestScore ?? 0;
      setIsNewRecord(finalScore > 0 && finalScore > prevBest);
      completeGame(mode, {
        score: finalScore,
        maxCombo: finalMaxCombo,
        durationSeconds: Math.max(1, elapsedSeconds),
        reviewedCount: reviewed,
      });
      setFinished(true);
    },
    [completeGame, mode, progress.gameStats]
  );

  // Countdown timer
  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [finished]);

  useEffect(() => {
    if (timeLeft === 0 && !finished) {
      finishGame(score, maxCombo, attemptedCount, SPRINT_SECONDS);
    }
  }, [attemptedCount, finishGame, finished, maxCombo, score, timeLeft]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (finished || !bgmEnabled || !settings.audioEnabled) return;
    const bgm = startGameBgm();
    return () => bgm.stop();
  }, [bgmEnabled, finished, settings.audioEnabled]);

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (finished || selectedOptionId !== null || !currentQuestion) return;

      const isCorrect = optionId === currentQuestion.correctOptionId;
      setSelectedOptionId(optionId);

      const nextAttempted = attemptedCount + 1;
      setAttemptedCount(nextAttempted);

      const { points, nextCombo } = calculatePointsForAnswer(isCorrect, combo, 100);
      const nextScore = score + points;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const nextLives = isCorrect ? lives : lives - 1;

      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        playGameSfx("correct");
        if (settings.audioEnabled) {
          void play(currentQuestion.speechText, currentQuestion.promptAudioSrc);
        }
      } else {
        setLives(nextLives);
        playGameSfx("wrong");
      }

      rateVocabulary(currentQuestion.vocabularyId, isCorrect ? "known" : "again");

      advanceTimerRef.current = setTimeout(() => {
        if (nextLives <= 0) {
          playGameSfx("victory");
          finishGame(
            nextScore,
            nextMaxCombo,
            nextAttempted,
            SPRINT_SECONDS - timeLeft
          );
          return;
        }

        if (index + 1 >= questions.length) {
          setQuestions((prev) => [...prev, ...buildQuestions(20)]);
        }
        setIndex((i) => i + 1);
        setSelectedOptionId(null);
      }, isCorrect ? 950 : 600);
    },
    [
      attemptedCount,
      buildQuestions,
      combo,
      currentQuestion,
      finishGame,
      finished,
      index,
      lives,
      maxCombo,
      play,
      questions.length,
      rateVocabulary,
      score,
      selectedOptionId,
      settings.audioEnabled,
      timeLeft,
    ]
  );

  // Keyboard shortcuts: 1-4 to pick option, Space to play audio
  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      if (e.key >= "1" && e.key <= "4") {
        const opt = currentQuestion.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handleSelectOption(opt.id);
        }
      } else if (e.code === "Space" && mode !== "hanzi_meaning") {
        e.preventDefault();
        void play(currentQuestion.speechText, currentQuestion.promptAudioSrc);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, finished, handleSelectOption, mode, play]);

  const handleRestart = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    recordedRef.current = false;
    setQuestions(buildQuestions(30));
    setIndex(0);
    setTimeLeft(SPRINT_SECONDS);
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
        title={lives <= 0 ? "Hết lượt rồi!" : "Hết giờ!"}
        subtitle={`${
          mode === "hanzi_meaning" ? "Nhìn chữ chọn nghĩa" : "Phản xạ nhanh"
        } · ${scopeLabel}`}
        score={score}
        correctCount={correctCount}
        totalAttempted={attemptedCount}
        maxCombo={maxCombo}
        durationSeconds={Math.max(1, SPRINT_SECONDS - timeLeft)}
        isNewRecord={isNewRecord}
        onPlayAgain={handleRestart}
        onChangeMode={onExit}
      />
    );
  }

  if (!currentQuestion) return null;

  const multiplier = calculateComboMultiplier(combo);
  const timePercent = Math.round((timeLeft / SPRINT_SECONDS) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top HUD */}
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
                  className={`h-5 w-5 transition-transform ${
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

        {/* Countdown bar */}
        <div className="mt-3 flex items-center gap-3">
          <Timer
            className={`h-4 w-4 shrink-0 ${
              timeLeft <= 10 ? "text-[var(--color-seal)]" : "text-[var(--color-jade)]"
            }`}
            aria-hidden="true"
          />
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--color-border)]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                timeLeft <= 10 ? "bg-[var(--color-seal)]" : "bg-[var(--color-jade)]"
              }`}
              style={{ width: `${timePercent}%` }}
            />
          </div>
          <span
            className={`tabular-nums w-9 text-right text-sm font-bold ${
              timeLeft <= 10 ? "text-[var(--color-seal)]" : "text-[var(--color-ink)]"
            }`}
          >
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Question Card */}
      <div className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-lg bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-jade)]">
            Câu {index + 1} · {scopeLabel}
          </span>
          {mode !== "hanzi_meaning" && (
            <button
              type="button"
              onClick={() =>
                void play(currentQuestion.speechText, currentQuestion.promptAudioSrc)
              }
              aria-label="Nghe phát âm từ vựng"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-3 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)]"
            >
              <Volume2 className="h-4 w-4 text-[var(--color-jade)]" aria-hidden="true" />
              Nghe (Space)
            </button>
          )}
        </div>

        <div className="my-6 text-center">
          <div
            className={
              currentQuestion.promptIsHanzi
                ? "hanzi text-4xl font-bold text-[var(--color-ink)] sm:text-5xl"
                : "font-heading text-2xl font-bold text-[var(--color-ink)] sm:text-3xl"
            }
          >
            {currentQuestion.prompt}
          </div>
          {settings.showPinyin && currentQuestion.promptSubLabel && (
            <div className="mt-2 text-base font-medium text-[var(--color-muted)]">
              {currentQuestion.promptSubLabel}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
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
                className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${stateClass}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold opacity-75">
                    {optIdx + 1}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={
                        opt.isHanzi
                          ? "hanzi text-xl font-bold"
                          : "text-sm font-semibold sm:text-base"
                      }
                    >
                      {opt.label}
                    </div>
                    {settings.showPinyin && opt.subLabel && (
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

        <p className="mt-4 text-center text-xs text-[var(--color-muted)]">
          Mẹo: Dùng phím <kbd className="rounded border px-1.5 py-0.5">1</kbd>–
          <kbd className="rounded border px-1.5 py-0.5">4</kbd> để chọn nhanh
          {mode !== "hanzi_meaning" ? (
            <>
              , <kbd className="rounded border px-1.5 py-0.5">Space</kbd> để nghe lại.
            </>
          ) : (
            "."
          )}
        </p>
      </div>
    </div>
  );
}
