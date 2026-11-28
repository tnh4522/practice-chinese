"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Flame, Music, RotateCcw, Timer, VolumeX } from "lucide-react";
import { generatePairMatchBoard } from "@/features/learning/game-engine";
import { playGameSfx, startGameBgm } from "@/lib/audio/game-sound-engine";
import { useAudio } from "@/hooks/useAudio";
import { useProgress } from "@/hooks/useProgress";
import { GameResultCard } from "./GameResultCard";
import type { PairMatchCard, VocabularyItem } from "@/types";

interface PairMatchGameProps {
  pool: VocabularyItem[];
  scopeLabel: string;
  onExit: () => void;
}

export function PairMatchGame({
  pool,
  scopeLabel,
  onExit,
}: PairMatchGameProps) {
  const { settings, progress, completeGame, rateVocabulary } = useProgress();
  const { play } = useAudio();

  const [pairCount, setPairCount] = useState<6 | 8>(6);
  const [cards, setCards] = useState<PairMatchCard[]>(() =>
    generatePairMatchBoard(pool, 6, "hanzi-vi")
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);

  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedRef = useRef(false);

  // Elapsed timer
  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [finished]);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (finished || !bgmEnabled || !settings.audioEnabled) return;
    const bgm = startGameBgm();
    return () => bgm.stop();
  }, [bgmEnabled, finished, settings.audioEnabled]);

  const resetBoard = useCallback(
    (nextPairCount: 6 | 8 = pairCount) => {
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
      recordedRef.current = false;
      setPairCount(nextPairCount);
      setCards(generatePairMatchBoard(pool, nextPairCount, "hanzi-vi"));
      setSelectedIds([]);
      setMatchedPairIds(new Set());
      setMismatchIds([]);
      setCombo(0);
      setMaxCombo(0);
      setMistakes(0);
      setElapsedSeconds(0);
      setFinalScore(0);
      setIsNewRecord(false);
      setFinished(false);
    },
    [pairCount, pool]
  );

  const handleCardClick = (card: PairMatchCard) => {
    if (
      finished ||
      mismatchIds.length > 0 ||
      matchedPairIds.has(card.pairId) ||
      selectedIds.includes(card.id)
    ) {
      return;
    }

    if (selectedIds.length === 0) {
      setSelectedIds([card.id]);
      playGameSfx("select");
      if (card.kind === "hanzi" && settings.audioEnabled) {
        void play(card.speechText, card.audioSrc);
      }
      return;
    }

    const firstCard = cards.find((c) => c.id === selectedIds[0]);
    if (!firstCard) return;

    // If user clicked another card of the same kind, switch selection
    if (firstCard.kind === card.kind) {
      setSelectedIds([card.id]);
      playGameSfx("select");
      if (card.kind === "hanzi" && settings.audioEnabled) {
        void play(card.speechText, card.audioSrc);
      }
      return;
    }

    if (firstCard.pairId === card.pairId) {
      const nextMatched = new Set(matchedPairIds);
      nextMatched.add(card.pairId);
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);

      setMatchedPairIds(nextMatched);
      setSelectedIds([]);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);

      playGameSfx("correct");
      if (settings.audioEnabled) {
        void play(card.speechText, card.audioSrc);
      }
      rateVocabulary(card.vocabularyId, "known");

      if (nextMatched.size >= pairCount && !recordedRef.current) {
        recordedRef.current = true;
        playGameSfx("victory");
        const duration = Math.max(1, elapsedSeconds);
        const computedScore = Math.max(
          100,
          pairCount * 150 + nextMaxCombo * 40 - mistakes * 30 - duration * 2
        );
        const prevBest = progress.gameStats?.pair_match?.bestScore ?? 0;
        setFinalScore(computedScore);
        setIsNewRecord(computedScore > prevBest);
        completeGame("pair_match", {
          score: computedScore,
          maxCombo: nextMaxCombo,
          durationSeconds: duration,
          reviewedCount: pairCount,
          completedRound: true,
        });
        setFinished(true);
      }
    } else {
      playGameSfx("wrong");
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setCombo(0);
      setMismatchIds([firstCard.id, card.id]);
      setSelectedIds([]);
      rateVocabulary(firstCard.vocabularyId, "again");

      mismatchTimerRef.current = setTimeout(() => {
        setMismatchIds([]);
      }, 450);
    }
  };

  if (finished) {
    const totalAttempts = pairCount + mistakes;
    return (
      <GameResultCard
        title="Ghép cặp hoàn tất!"
        subtitle={`Ghép cặp thẻ bài · ${scopeLabel}`}
        score={finalScore}
        correctCount={pairCount}
        totalAttempted={totalAttempts}
        maxCombo={maxCombo}
        durationSeconds={Math.max(1, elapsedSeconds)}
        isNewRecord={isNewRecord}
        extraStatLabel="Thời gian"
        extraStatValue={`${Math.max(1, elapsedSeconds)}s`}
        onPlayAgain={() => resetBoard(pairCount)}
        onChangeMode={onExit}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Top HUD */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-[var(--color-muted)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Thoát
          </button>

          <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-1">
            {([6, 8] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => resetBoard(cnt)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  pairCount === cnt
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {cnt} cặp
              </button>
            ))}
          </div>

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

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-xl bg-[var(--color-jade-soft)] px-3 py-1 text-xs font-bold text-[var(--color-jade)]">
            Đã ghép: {matchedPairIds.size}/{pairCount}
          </span>

          <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--color-gold)]">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            Combo {combo}
          </span>

          <span className="tabular-nums inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ink)]">
            <Timer className="h-4 w-4 text-[var(--color-jade)]" aria-hidden="true" />
            {elapsedSeconds}s
          </span>

          <button
            type="button"
            onClick={() => resetBoard(pairCount)}
            aria-label="Xáo trộn bảng mới"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[var(--color-border)] px-2.5 text-xs font-semibold text-[var(--color-muted)] hover:border-[var(--color-jade)] hover:text-[var(--color-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Đổi bộ
          </button>
        </div>
      </div>

      {/* Card Grid */}
      <div
        className={`grid gap-3 ${
          pairCount === 8
            ? "grid-cols-2 sm:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
        }`}
      >
        {cards.map((card) => {
          const isMatched = matchedPairIds.has(card.pairId);
          const isSelected = selectedIds.includes(card.id);
          const isMismatch = mismatchIds.includes(card.id);

          let cardClass =
            "border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-jade)]/60";
          if (isMatched) {
            cardClass =
              "border-[var(--color-jade)]/40 bg-[var(--color-jade-soft)] text-[var(--color-jade)] opacity-75";
          } else if (isMismatch) {
            cardClass =
              "border-[var(--color-seal)] bg-[var(--color-seal)]/15 text-[var(--color-seal)]";
          } else if (isSelected) {
            cardClass =
              "border-[var(--color-gold)] bg-[var(--color-gold-soft)] ring-2 ring-[var(--color-gold)]/40";
          }

          return (
            <button
              key={card.id}
              type="button"
              disabled={isMatched}
              onClick={() => handleCardClick(card)}
              className={`relative flex min-h-[92px] flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all ${cardClass}`}
            >
              {isMatched && (
                <span className="absolute right-2 top-2">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
              <span
                className={
                  card.kind === "hanzi"
                    ? "hanzi text-2xl font-bold"
                    : "text-sm font-semibold leading-snug"
                }
              >
                {card.text}
              </span>
              {settings.showPinyin && card.subText && (
                <span className="mt-1 text-xs opacity-75">{card.subText}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
