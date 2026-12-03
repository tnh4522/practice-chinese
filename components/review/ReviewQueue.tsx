"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Layers, ListChecks, RotateCcw } from "lucide-react";
import { getVocabularyById } from "@/data";
import { formatRelativeReviewTime } from "@/lib/date";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { ProgressBar } from "@/components/common/ProgressBar";
import { Flashcard } from "@/components/flashcards/Flashcard";
import { FlashcardControls } from "@/components/flashcards/FlashcardControls";
import { VocabularyReviewSession } from "@/components/review/VocabularyReviewSession";
import type { RecallRating, VocabularyItem } from "@/types";

export function ReviewQueue() {
  const { progress, settings, summary, now, isHydrated, rateVocabulary, recordStudySession } =
    useProgress();

  const [reviewMode, setReviewMode] = useState<"mcq" | "flashcard">("mcq");
  const [queueIds, setQueueIds] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [knownInSession, setKnownInSession] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const startTimeRef = useRef<number | null>(null);

  React.useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const activeIds = queueIds ?? summary.dueVocabularyIds;
  const dueItems = useMemo(
    () =>
      activeIds
        .map((id) => getVocabularyById(id))
        .filter((item): item is VocabularyItem => Boolean(item)),
    [activeIds]
  );

  const upcomingItems = useMemo(() => {
    const dueSet = new Set(summary.dueVocabularyIds);
    return Object.values(progress.vocabulary)
      .filter((entry) => entry.status !== "new" && !dueSet.has(entry.vocabularyId))
      .sort((a, b) => (a.nextReviewAt ?? "").localeCompare(b.nextReviewAt ?? ""))
      .slice(0, 8);
  }, [progress.vocabulary, summary.dueVocabularyIds]);

  if (!isHydrated) {
    return <LoadingState label="Đang kiểm tra lịch ôn tập..." />;
  }

  const startSession = () => {
    setQueueIds([...summary.dueVocabularyIds]);
    setCurrentIndex(0);
    setRevealed(false);
    setReviewedInSession(0);
    setKnownInSession(0);
    setSessionDone(false);
    startTimeRef.current = Date.now();
  };

  const handleRate = (rating: RecallRating) => {
    const current = dueItems[currentIndex];
    if (!current) return;

    if (!queueIds) {
      setQueueIds([...summary.dueVocabularyIds]);
    }

    rateVocabulary(current.id, rating);

    const nextReviewed = reviewedInSession + 1;
    const nextKnown = knownInSession + (rating === "known" ? 1 : 0);
    setReviewedInSession(nextReviewed);
    setKnownInSession(nextKnown);

    if (currentIndex + 1 >= dueItems.length) {
      const startedAt = startTimeRef.current ?? Date.now();
      const elapsed = Math.max(
        5,
        Math.round((Date.now() - startedAt) / 1000)
      );
      recordStudySession({
        durationSeconds: elapsed,
        learnedCount: nextKnown,
        reviewedCount: nextReviewed,
        activityType: "review",
      });
      setSessionDone(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setRevealed(false);
    }
  };

  const currentItem = dueItems[currentIndex];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Từ cần ôn ngay
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-seal)]">
            {summary.dueVocabularyCount}
          </div>
        </div>
        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Đang học (chưa vững)
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-gold)]">
            {summary.learningVocabulary}
          </div>
        </div>
        <div className="surface-card rounded-3xl p-5">
          <div className="text-xs font-semibold text-[var(--color-muted)]">
            Đã nhớ ổn định
          </div>
          <div className="mt-1 font-heading tabular-nums text-3xl font-extrabold text-[var(--color-jade)]">
            {summary.knownVocabulary}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-card)] p-1">
          <button
            type="button"
            onClick={() => setReviewMode("mcq")}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
              reviewMode === "mcq"
                ? "bg-[var(--color-primary)] text-white"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            <span>Trắc nghiệm SRS</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewMode("flashcard")}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
              reviewMode === "flashcard"
                ? "bg-[var(--color-primary)] text-white"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Thẻ lật Flashcard</span>
          </button>
        </div>
      </div>

      {reviewMode === "mcq" ? (
        <VocabularyReviewSession initialSource="due" />
      ) : sessionDone ? (
        <div className="surface-elevated rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-extrabold text-[var(--color-ink)]">
            Đã hoàn tất lượt ôn tập!
          </h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Bạn vừa ôn {reviewedInSession} từ ({knownInSession} từ đã nhớ, lịch ôn tiếp theo đã được cập nhật).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {summary.dueVocabularyCount > 0 && (
              <button
                type="button"
                onClick={startSession}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ôn tiếp {summary.dueVocabularyCount} từ đến hạn</span>
              </button>
            )}
            <Link
              href="/flashcards"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
            >
              Học thêm thẻ mới
            </Link>
          </div>
        </div>
      ) : dueItems.length === 0 ? (
        <EmptyState
          title="Chưa có từ nào đến hạn ôn tập"
          description="Khi bạn học Flashcards hoặc làm Quiz, các từ 'Chưa nhớ' sẽ hiện lại sau 10 phút và các từ 'Đã nhớ' sẽ quay lại sau 1, 3 hoặc 7 ngày."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/flashcards"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)]"
              >
                Học Flashcards ngay
              </Link>
              <Link
                href="/vocabulary"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
              >
                Duyệt kho từ vựng
              </Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-5">
          <ProgressBar
            value={currentIndex + 1}
            max={dueItems.length}
            label={`Ôn tập từ ${currentIndex + 1} / ${dueItems.length}`}
            tone="jade"
            showValue
          />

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
            canNext={currentIndex + 1 < dueItems.length}
            onPrev={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1));
              setRevealed(false);
            }}
            onNext={() => {
              setCurrentIndex((prev) => Math.min(dueItems.length - 1, prev + 1));
              setRevealed(false);
            }}
            onShuffle={() => {
              const copy = [...dueItems.map((d) => d.id)];
              for (let i = copy.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
              }
              setQueueIds(copy);
              setCurrentIndex(0);
              setRevealed(false);
            }}
            onReveal={() => setRevealed(true)}
            onRate={handleRate}
          />
        </div>
      )}

      {upcomingItems.length > 0 && (
        <section className="surface-card rounded-3xl p-5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
            <h3 className="font-heading text-base font-bold text-[var(--color-ink)]">
              Lịch ôn sắp tới
            </h3>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {upcomingItems.map((entry) => {
              const vocab = getVocabularyById(entry.vocabularyId);
              if (!vocab) return null;
              return (
                <Link
                  key={entry.vocabularyId}
                  href={`/vocabulary/${vocab.id}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm transition-colors hover:border-[var(--color-jade)]"
                >
                  <div>
                    <span className="hanzi font-bold text-[var(--color-ink)]">
                      {vocab.traditional}
                    </span>
                    <span className="ml-2 text-xs text-[var(--color-muted)]">
                      {vocab.vietnamese}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[var(--color-jade)]">
                    {formatRelativeReviewTime(entry.nextReviewAt, now)}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
