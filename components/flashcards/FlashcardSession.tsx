"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Award, RotateCcw } from "lucide-react";
import { ALL_TOPICS, ALL_VOCABULARY } from "@/data";
import { useProgress } from "@/hooks/useProgress";
import { ProgressBar } from "@/components/common/ProgressBar";
import { EmptyState } from "@/components/common/EmptyState";
import { Flashcard } from "./Flashcard";
import { FlashcardControls } from "./FlashcardControls";
import type { RecallRating, TocflLevel, VocabularyItem } from "@/types";

export function FlashcardSession() {
  const { progress, settings, rateVocabulary, recordStudySession } = useProgress();

  const [level, setLevel] = useState<TocflLevel | "ALL">("ALL");
  const [topicId, setTopicId] = useState<string>("ALL");
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  const filteredSource = useMemo(() => {
    return ALL_VOCABULARY.filter((item) => {
      if (level !== "ALL" && item.level !== level) return false;
      if (topicId !== "ALL" && item.topicId !== topicId) return false;
      if (onlyUnmastered && progress.vocabulary[item.id]?.status === "known") {
        return false;
      }
      return true;
    });
  }, [level, topicId, onlyUnmastered, progress.vocabulary]);

  const [deckOrder, setDeckOrder] = useState<string[]>(() =>
    ALL_VOCABULARY.map((v) => v.id)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionKnown, setSessionKnown] = useState(0);
  const [sessionAgain, setSessionAgain] = useState(0);
  const [completed, setCompleted] = useState(false);
  const sessionStartRef = useRef<number | null>(null);

  useEffect(() => {
    sessionStartRef.current = Date.now();
  }, []);

  const resetSessionProgress = useCallback(
    (nextLevel: TocflLevel | "ALL", nextTopicId: string, nextOnlyUnmastered: boolean) => {
      const nextFiltered = ALL_VOCABULARY.filter((item) => {
        if (nextLevel !== "ALL" && item.level !== nextLevel) return false;
        if (nextTopicId !== "ALL" && item.topicId !== nextTopicId) return false;
        if (nextOnlyUnmastered && progress.vocabulary[item.id]?.status === "known") {
          return false;
        }
        return true;
      });
      setDeckOrder(nextFiltered.map((v) => v.id));
      setCurrentIndex(0);
      setRevealed(false);
      setSessionKnown(0);
      setSessionAgain(0);
      setCompleted(false);
      sessionStartRef.current = Date.now();
    },
    [progress.vocabulary]
  );

  const deckItems = useMemo(() => {
    const map = new Map(filteredSource.map((item) => [item.id, item]));
    const ordered = deckOrder
      .map((id) => map.get(id))
      .filter((item): item is VocabularyItem => Boolean(item));
    return ordered.length > 0 ? ordered : filteredSource;
  }, [deckOrder, filteredSource]);

  const currentItem = deckItems[currentIndex];
  const totalCards = deckItems.length;

  const finishSession = useCallback(
    (knownCount: number, againCount: number) => {
      const startedAt = sessionStartRef.current ?? Date.now();
      const elapsedSeconds = Math.max(
        5,
        Math.round((Date.now() - startedAt) / 1000)
      );
      recordStudySession({
        durationSeconds: elapsedSeconds,
        learnedCount: knownCount,
        reviewedCount: knownCount + againCount,
        activityType: "flashcards",
      });
      setCompleted(true);
    },
    [recordStudySession]
  );

  const handleRate = useCallback(
    (rating: RecallRating) => {
      if (!currentItem) return;
      rateVocabulary(currentItem.id, rating);

      const nextKnown = sessionKnown + (rating === "known" ? 1 : 0);
      const nextAgain = sessionAgain + (rating === "again" ? 1 : 0);
      setSessionKnown(nextKnown);
      setSessionAgain(nextAgain);

      if (currentIndex + 1 >= totalCards) {
        finishSession(nextKnown, nextAgain);
      } else {
        setCurrentIndex((prev) => prev + 1);
        setRevealed(false);
      }
    },
    [
      currentItem,
      rateVocabulary,
      sessionKnown,
      sessionAgain,
      currentIndex,
      totalCards,
      finishSession,
    ]
  );

  const handleShuffle = useCallback(() => {
    const ids = deckItems.map((item) => item.id);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setDeckOrder(ids);
    setCurrentIndex(0);
    setRevealed(false);
  }, [deckItems]);

  const handleRestart = () => {
    resetSessionProgress(level, topicId, onlyUnmastered);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (completed || !currentItem) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) {
        return;
      }

      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setRevealed((prev) => !prev);
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
        setRevealed(false);
      } else if (e.key === "ArrowRight" && currentIndex + 1 < totalCards) {
        setCurrentIndex((prev) => prev + 1);
        setRevealed(false);
      } else if (revealed && e.key === "1") {
        handleRate("again");
      } else if (revealed && e.key === "2") {
        handleRate("known");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [completed, currentItem, currentIndex, totalCards, revealed, handleRate]);

  const availableTopics =
    level === "ALL"
      ? ALL_TOPICS
      : ALL_TOPICS.filter((topic) => topic.level === level);

  return (
    <div className="space-y-6">
      <section className="surface-card rounded-3xl p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="flashcard-level"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Cấp độ
            </label>
            <select
              id="flashcard-level"
              value={level}
              onChange={(e) => {
                const nextLevel = e.target.value as TocflLevel | "ALL";
                setLevel(nextLevel);
                setTopicId("ALL");
                resetSessionProgress(nextLevel, "ALL", onlyUnmastered);
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-jade)] focus:outline-none"
            >
              <option value="ALL">Tất cả (A1–A2)</option>
              <option value="A1">TOCFL A1</option>
              <option value="A2">TOCFL A2</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="flashcard-topic"
              className="mb-1 block text-xs font-semibold text-[var(--color-muted)]"
            >
              Chủ đề bài học
            </label>
            <select
              id="flashcard-topic"
              value={topicId}
              onChange={(e) => {
                const nextTopic = e.target.value;
                setTopicId(nextTopic);
                resetSessionProgress(level, nextTopic, onlyUnmastered);
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-jade)] focus:outline-none"
            >
              <option value="ALL">Tất cả chủ đề</option>
              {availableTopics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  [{topic.level}] {topic.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3.5 text-sm font-semibold text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={onlyUnmastered}
                onChange={(e) => {
                  const nextOnly = e.target.checked;
                  setOnlyUnmastered(nextOnly);
                  resetSessionProgress(level, topicId, nextOnly);
                }}
                className="h-4 w-4 accent-[var(--color-jade)]"
              />
              <span>Chỉ thẻ chưa thuộc</span>
            </label>
          </div>
        </div>
      </section>

      {totalCards === 0 ? (
        <EmptyState
          title="Không có thẻ nào trong bộ lọc này"
          description="Bạn đã thuộc hết các thẻ trong nhóm này hoặc bộ lọc chưa khớp từ nào. Hãy tắt tùy chọn 'Chỉ thẻ chưa thuộc' hoặc chọn chủ đề khác."
          action={
            <button
              type="button"
              onClick={() => {
                setLevel("ALL");
                setTopicId("ALL");
                setOnlyUnmastered(false);
                resetSessionProgress("ALL", "ALL", false);
              }}
              className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Mở toàn bộ bộ thẻ
            </button>
          }
        />
      ) : completed ? (
        <section className="surface-card rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-[var(--color-ink)]">
            Hoàn thành phiên học Flashcard!
          </h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Kết quả đánh giá và lịch ôn tập đã được lưu vào thiết bị của bạn.
          </p>

          <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[var(--color-jade-soft)] p-4">
              <div className="tabular-nums text-2xl font-bold text-[var(--color-jade)]">
                {sessionKnown}
              </div>
              <div className="text-xs font-medium text-[var(--color-ink)]">Đã nhớ</div>
            </div>
            <div className="rounded-2xl bg-[var(--color-primary-soft)] p-4">
              <div className="tabular-nums text-2xl font-bold text-[var(--color-primary)]">
                {sessionAgain}
              </div>
              <div className="text-xs font-medium text-[var(--color-ink)]">
                Cần ôn lại
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Học lại bộ này</span>
            </button>
            <Link
              href="/review"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
            >
              Đến trang Ôn tập
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <ProgressBar
              value={currentIndex + 1}
              max={totalCards}
              label={`Thẻ ${currentIndex + 1} / ${totalCards}`}
              showValue
            />
          </div>

          {currentItem && (
            <Flashcard
              item={currentItem}
              revealed={revealed}
              showPinyin={settings.showPinyin}
              onReveal={() => setRevealed((prev) => !prev)}
            />
          )}

          <FlashcardControls
            revealed={revealed}
            canPrev={currentIndex > 0}
            canNext={currentIndex + 1 < totalCards}
            onPrev={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1));
              setRevealed(false);
            }}
            onNext={() => {
              setCurrentIndex((prev) => Math.min(totalCards - 1, prev + 1));
              setRevealed(false);
            }}
            onShuffle={handleShuffle}
            onReveal={() => setRevealed(true)}
            onRate={handleRate}
          />
        </div>
      )}
    </div>
  );
}
