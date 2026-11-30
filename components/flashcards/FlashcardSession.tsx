"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Layers,
  RotateCcw,
} from "lucide-react";
import { ALL_TOPICS, ALL_VOCABULARY } from "@/data";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ProgressBar } from "@/components/common/ProgressBar";
import { Flashcard } from "./Flashcard";
import { FlashcardControls } from "./FlashcardControls";
import type { RecallRating, TocflLevel, VocabularyItem } from "@/types";

const CATALOG_PAGE_SIZE = 6;

export function FlashcardSession() {
  const { progress, settings, isHydrated, rateVocabulary, recordStudySession } =
    useProgress();

  // Catalog state: null = showing topic catalog, "ALL" or topic.id = studying
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [catalogLevel, setCatalogLevel] = useState<TocflLevel | "ALL">("ALL");
  const [catalogPage, setCatalogPage] = useState(1);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  const [deckOrder, setDeckOrder] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionKnown, setSessionKnown] = useState(0);
  const [sessionAgain, setSessionAgain] = useState(0);
  const [completed, setCompleted] = useState(false);
  const sessionStartRef = useRef<number | null>(null);

  const startTopicSession = useCallback(
    (nextTopicId: string, nextOnlyUnmastered: boolean) => {
      const nextFiltered = ALL_VOCABULARY.filter((item) => {
        if (nextTopicId !== "ALL" && item.topicId !== nextTopicId) return false;
        if (
          nextOnlyUnmastered &&
          progress.vocabulary[item.id]?.status === "known"
        ) {
          return false;
        }
        return true;
      });
      setSelectedTopicId(nextTopicId);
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

  const itemLookup = useMemo(
    () => new Map(ALL_VOCABULARY.map((item) => [item.id, item])),
    []
  );

  const deckItems = useMemo(
    () =>
      deckOrder
        .map((id) => itemLookup.get(id))
        .filter((item): item is VocabularyItem => Boolean(item)),
    [deckOrder, itemLookup]
  );

  const totalCards = deckItems.length;
  const currentItem = deckItems[currentIndex];

  const handleRate = useCallback(
    (rating: RecallRating) => {
      if (!currentItem) return;
      rateVocabulary(currentItem.id, rating);

      const nextKnown = rating === "known" ? sessionKnown + 1 : sessionKnown;
      const nextAgain = rating === "again" ? sessionAgain + 1 : sessionAgain;
      setSessionKnown(nextKnown);
      setSessionAgain(nextAgain);

      if (currentIndex + 1 >= totalCards) {
        const startedAt = sessionStartRef.current ?? Date.now();
        const elapsed = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
        recordStudySession({
          durationSeconds: elapsed,
          learnedCount: nextKnown,
          reviewedCount: totalCards,
          activityType: "flashcards",
        });
        setCompleted(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
        setRevealed(false);
      }
    },
    [
      currentItem,
      currentIndex,
      totalCards,
      sessionKnown,
      sessionAgain,
      rateVocabulary,
      recordStudySession,
    ]
  );

  const handleShuffle = () => {
    const shuffled = [...deckOrder];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDeckOrder(shuffled);
    setCurrentIndex(0);
    setRevealed(false);
  };

  const handleRestart = () => {
    if (!selectedTopicId) return;
    startTopicSession(selectedTopicId, onlyUnmastered);
  };

  useEffect(() => {
    if (!selectedTopicId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (completed || !currentItem) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.code === "Space") {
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
  }, [
    selectedTopicId,
    completed,
    currentItem,
    currentIndex,
    totalCards,
    revealed,
    handleRate,
  ]);

  const filteredTopics = useMemo(
    () =>
      catalogLevel === "ALL"
        ? ALL_TOPICS
        : ALL_TOPICS.filter((topic) => topic.level === catalogLevel),
    [catalogLevel]
  );

  const catalogTotalPages = Math.max(
    1,
    Math.ceil(filteredTopics.length / CATALOG_PAGE_SIZE)
  );
  const safeCatalogPage = Math.min(catalogPage, catalogTotalPages);
  const paginatedTopics = useMemo(() => {
    const start = (safeCatalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredTopics.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredTopics, safeCatalogPage]);

  const topicStatsMap = useMemo(() => {
    const map = new Map<string, { total: number; known: number }>();
    for (const item of ALL_VOCABULARY) {
      const entry = map.get(item.topicId) ?? { total: 0, known: 0 };
      entry.total += 1;
      if (isHydrated && progress.vocabulary[item.id]?.status === "known") {
        entry.known += 1;
      }
      map.set(item.topicId, entry);
    }
    return map;
  }, [isHydrated, progress.vocabulary]);

  // Step 1: Topic / Lesson Catalog View
  if (selectedTopicId === null) {
    return (
      <div className="space-y-6">
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5"
            role="group"
            aria-label="Lọc bài học theo cấp độ"
          >
            {(["ALL", "A1", "A2"] as const).map((lvl) => {
              const active = catalogLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setCatalogLevel(lvl);
                    setCatalogPage(1);
                  }}
                  className={cn(
                    "min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                    active
                      ? "bg-[var(--color-primary)] text-white shadow-xs"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                  )}
                >
                  {lvl === "ALL" ? `Tất cả ${ALL_TOPICS.length} bài` : `TOCFL ${lvl}`}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => startTopicSession("ALL", onlyUnmastered)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-2xl bg-[var(--color-jade-soft)] px-4 py-2 text-xs font-bold text-[var(--color-jade)] transition-colors hover:bg-[var(--color-jade)] hover:text-white sm:text-sm"
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Học tất cả ({ALL_VOCABULARY.length} từ)</span>
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedTopics.map((topic) => {
            const stats = topicStatsMap.get(topic.id) ?? { total: 0, known: 0 };
            const allKnown = stats.total > 0 && stats.known >= stats.total;

            return (
              <article
                key={topic.id}
                className="surface-card flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                      {topic.level}
                    </span>
                    {allKnown ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-jade)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Đã thuộc hết
                      </span>
                    ) : (
                      <span className="tabular-nums text-xs font-semibold text-[var(--color-muted)]">
                        {stats.known}/{stats.total} từ đã nhớ
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3.5 font-heading text-lg font-bold leading-snug text-[var(--color-ink)]">
                    {topic.name}
                  </h3>
                  <p className="hanzi mt-0.5 text-sm font-semibold text-[var(--color-jade)]">
                    {topic.traditionalName}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--color-muted)] sm:text-sm">
                    {topic.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-3.5">
                  <ProgressBar
                    value={stats.known}
                    max={Math.max(1, stats.total)}
                    tone="jade"
                  />

                  <button
                    type="button"
                    onClick={() => startTopicSession(topic.id, onlyUnmastered)}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--color-primary-dark)] sm:text-sm"
                  >
                    <span>{allKnown ? "Ôn lại bộ thẻ" : "Học từ vựng"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <Pagination
          currentPage={safeCatalogPage}
          totalPages={catalogTotalPages}
          totalItems={filteredTopics.length}
          pageSize={CATALOG_PAGE_SIZE}
          onPageChange={setCatalogPage}
          itemLabel="bài học"
        />
      </div>
    );
  }

  // Step 2: Study Session View
  const activeTopic =
    selectedTopicId === "ALL"
      ? null
      : ALL_TOPICS.find((t) => t.id === selectedTopicId) ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopicId(null)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Chọn bài khác</span>
          </button>

          <span className="rounded-xl bg-[var(--color-jade-soft)] px-3 py-1.5 text-xs font-bold text-[var(--color-jade)]">
            {activeTopic ? activeTopic.name : `Toàn bộ (${ALL_VOCABULARY.length} từ)`}
          </span>
        </div>

        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 text-xs font-semibold text-[var(--color-ink)]">
          <input
            type="checkbox"
            checked={onlyUnmastered}
            onChange={(e) => {
              const nextOnly = e.target.checked;
              setOnlyUnmastered(nextOnly);
              startTopicSession(selectedTopicId, nextOnly);
            }}
            className="h-4 w-4 accent-[var(--color-jade)]"
          />
          <span>Chỉ thẻ chưa thuộc</span>
        </label>
      </div>

      {totalCards === 0 ? (
        <EmptyState
          title="Không còn thẻ chưa thuộc trong bài này"
          description="Bạn đã nhớ toàn bộ từ vựng trong bài học này! Tắt tùy chọn 'Chỉ thẻ chưa thuộc' để ôn lại tất cả, hoặc chọn bài học khác."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setOnlyUnmastered(false);
                  startTopicSession(selectedTopicId, false);
                }}
                className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Ôn lại toàn bộ bài này
              </button>
              <button
                type="button"
                onClick={() => setSelectedTopicId(null)}
                className="min-h-[44px] rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
              >
                Chọn bài khác
              </button>
            </div>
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
            <button
              type="button"
              onClick={() => setSelectedTopicId(null)}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
            >
              Chọn bài học khác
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
