"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  RotateCcw,
  Sparkles,
  Volume1,
  Volume2,
  XCircle,
} from "lucide-react";
import { ALL_TOPICS, ALL_VOCABULARY } from "@/data";
import {
  formatSrsIntervalLabel,
  generateVocabularyMcqOptions,
  getSrsIntervalMinutes,
} from "@/features/learning/review-engine";
import { useAudio } from "@/hooks/useAudio";
import { useProgress } from "@/hooks/useProgress";
import { PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { AudioButton } from "@/components/audio/AudioButton";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { ProgressBar } from "@/components/common/ProgressBar";
import type { SrsRating, TocflLevel, VocabularyItem } from "@/types";

export type ReviewDeckSource = "due" | "new" | "bookmarked" | "topic";

interface VocabularyReviewSessionProps {
  initialSource?: ReviewDeckSource;
  initialTopicId?: string;
  hideSourceSelector?: boolean;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const SESSION_BATCH_LIMIT = 20;

const SRS_BUTTONS: Array<{
  rating: SrsRating;
  label: string;
  containerClass: string;
  titleClass: string;
  subClass: string;
}> = [
  {
    rating: "again",
    label: "HỌC LẠI",
    containerClass:
      "border-[var(--color-danger)]/35 bg-[var(--color-danger-soft)] hover:border-[var(--color-danger)]",
    titleClass: "text-[var(--color-seal)]",
    subClass: "text-[var(--color-seal)]/85",
  },
  {
    rating: "hard",
    label: "KHÓ",
    containerClass:
      "border-[var(--color-gold-border)]/50 bg-[var(--color-gold-soft)] hover:border-[var(--color-gold)]",
    titleClass: "text-[var(--color-gold)]",
    subClass: "text-[var(--color-gold)]/85",
  },
  {
    rating: "good",
    label: "TỐT",
    containerClass:
      "border-[var(--color-jade)]/45 bg-[var(--color-jade-soft)] hover:border-[var(--color-jade)]",
    titleClass: "text-[var(--color-jade)]",
    subClass: "text-[var(--color-jade)]/85",
  },
  {
    rating: "easy",
    label: "DỄ",
    containerClass:
      "border-sky-500/40 bg-sky-500/10 hover:border-sky-600 dark:border-sky-400/35 dark:bg-sky-400/10",
    titleClass: "text-sky-700 dark:text-sky-300",
    subClass: "text-sky-600/90 dark:text-sky-300/85",
  },
];

export function VocabularyReviewSession({
  initialSource,
  initialTopicId,
  hideSourceSelector = false,
}: VocabularyReviewSessionProps) {
  const {
    progress,
    settings,
    summary,
    isHydrated,
    rateVocabularySrs,
    masterVocabulary,
    toggleBookmarkVocabulary,
    recordStudySession,
    updateSettings,
  } = useProgress();
  const { play, isPlaying } = useAudio();

  const [sourceOverride, setSourceOverride] = useState<ReviewDeckSource | null>(null);
  const source: ReviewDeckSource =
    sourceOverride ??
    initialSource ??
    (initialTopicId
      ? "topic"
      : summary.dueVocabularyIds.length > 0
        ? "due"
        : "new");

  const [selectedLevel, setSelectedLevel] = useState<TocflLevel | "ALL">("ALL");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopicId ?? ALL_TOPICS[0]?.id ?? "ALL"
  );
  const showPinyin = settings.showPinyin;
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(false);
  const [showNote, setShowNote] = useState<boolean>(false);

  const [queueIds, setQueueIds] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const sessionStartRef = useRef<number | null>(null);

  const itemLookup = useMemo(
    () => new Map(ALL_VOCABULARY.map((item) => [item.id, item])),
    []
  );

  const candidateIds = useMemo(() => {
    if (source === "due") {
      return summary.dueVocabularyIds;
    }
    if (source === "bookmarked") {
      return ALL_VOCABULARY.filter(
        (item) => progress.vocabulary[item.id]?.bookmarked
      ).map((item) => item.id);
    }
    if (source === "new") {
      return ALL_VOCABULARY.filter((item) => {
        if (selectedLevel !== "ALL" && item.level !== selectedLevel) return false;
        const status = progress.vocabulary[item.id]?.status ?? "new";
        return status === "new";
      })
        .slice(0, SESSION_BATCH_LIMIT)
        .map((item) => item.id);
    }
    // topic
    return ALL_VOCABULARY.filter((item) => {
      if (selectedLevel !== "ALL" && item.level !== selectedLevel) return false;
      if (selectedTopicId !== "ALL" && item.topicId !== selectedTopicId) {
        return false;
      }
      return true;
    }).map((item) => item.id);
  }, [
    source,
    summary.dueVocabularyIds,
    progress.vocabulary,
    selectedLevel,
    selectedTopicId,
  ]);

  const activeIds = queueIds ?? candidateIds;
  const deckItems = useMemo(
    () =>
      activeIds
        .map((id) => itemLookup.get(id))
        .filter((item): item is VocabularyItem => Boolean(item)),
    [activeIds, itemLookup]
  );

  const currentItem = deckItems[currentIndex];
  const currentEntry = currentItem ? progress.vocabulary[currentItem.id] : undefined;
  const reviewTimes =
    (currentEntry?.correctCount ?? 0) + (currentEntry?.incorrectCount ?? 0);
  const currentStreak = currentEntry?.knownStreak ?? 0;

  // Generate 4 MCQ options whenever currentItem changes
  const options = useMemo(() => {
    if (!currentItem) return [];
    return generateVocabularyMcqOptions(currentItem, ALL_VOCABULARY, 4);
  }, [currentItem]);

  useEffect(() => {
    sessionStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (autoPlayAudio && currentItem && !sessionDone) {
      void play(currentItem.traditional, currentItem.audioSrc);
    }
  }, [autoPlayAudio, currentItem, sessionDone, play]);

  const resetDeckState = useCallback((nextQueue: string[] | null = null) => {
    setQueueIds(nextQueue);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setShowNote(false);
    setReviewedCount(0);
    setCorrectInSession(0);
    setSessionDone(false);
    sessionStartRef.current = Date.now();
  }, []);

  const handleSourceChange = (nextSource: ReviewDeckSource) => {
    setSourceOverride(nextSource);
    resetDeckState(null);
  };

  const advanceCard = useCallback(
    (wasCorrect: boolean) => {
      if (!queueIds) {
        setQueueIds([...candidateIds]);
      }

      const nextReviewed = reviewedCount + 1;
      const nextCorrect = correctInSession + (wasCorrect ? 1 : 0);
      setReviewedCount(nextReviewed);
      setCorrectInSession(nextCorrect);

      if (currentIndex + 1 >= deckItems.length) {
        const startedAt = sessionStartRef.current ?? Date.now();
        const elapsed = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
        recordStudySession({
          durationSeconds: elapsed,
          learnedCount: nextCorrect,
          reviewedCount: nextReviewed,
          activityType: "review",
        });
        setSessionDone(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
        setSelectedOptionId(null);
        setShowNote(false);
      }
    },
    [
      queueIds,
      candidateIds,
      reviewedCount,
      correctInSession,
      currentIndex,
      deckItems.length,
      recordStudySession,
    ]
  );

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (!currentItem || selectedOptionId !== null) return;
      setSelectedOptionId(optionId);
    },
    [currentItem, selectedOptionId]
  );

  const handleSrsRate = useCallback(
    (rating: SrsRating) => {
      if (!currentItem) return;
      rateVocabularySrs(currentItem.id, rating);
      const answeredCorrectly =
        selectedOptionId !== null
          ? selectedOptionId === currentItem.id
          : rating !== "again";
      advanceCard(answeredCorrectly);
    },
    [currentItem, rateVocabularySrs, selectedOptionId, advanceCard]
  );

  const handleMaster = useCallback(() => {
    if (!currentItem) return;
    masterVocabulary(currentItem.id);
    advanceCard(true);
  }, [currentItem, masterVocabulary, advanceCard]);

  // Keyboard shortcuts: 1-4 / A-D to answer; 1-4 or Enter/Space to rate after answering
  useEffect(() => {
    if (!currentItem || sessionDone) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      if (key === "r") {
        e.preventDefault();
        void play(currentItem.traditional, currentItem.audioSrc);
        return;
      }

      if (selectedOptionId === null) {
        const indexMap: Record<string, number> = {
          "1": 0,
          a: 0,
          "2": 1,
          b: 1,
          "3": 2,
          c: 2,
          "4": 3,
          d: 3,
        };
        const idx = indexMap[key];
        if (idx !== undefined && options[idx]) {
          e.preventDefault();
          handleSelectOption(options[idx].id);
        }
      } else {
        if (key === "1") {
          e.preventDefault();
          handleSrsRate("again");
        } else if (key === "2") {
          e.preventDefault();
          handleSrsRate("hard");
        } else if (key === "3" || key === "enter" || e.code === "Space") {
          e.preventDefault();
          handleSrsRate("good");
        } else if (key === "4") {
          e.preventDefault();
          handleSrsRate("easy");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentItem,
    sessionDone,
    selectedOptionId,
    options,
    play,
    handleSelectOption,
    handleSrsRate,
  ]);

  if (!isHydrated) {
    return <LoadingState label="Đang chuẩn bị phiên học từ vựng..." />;
  }

  const bookmarkedCount = Object.values(progress.vocabulary).filter(
    (entry) => entry.bookmarked
  ).length;

  return (
    <div
      className={cn(
        "mx-auto w-full",
        hideSourceSelector
          ? "max-w-3xl space-y-4"
          : "grid max-w-7xl gap-4 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start lg:gap-6"
      )}
    >
      {!hideSourceSelector && (
        <aside className="surface-card order-1 flex flex-col gap-4 rounded-3xl p-4 sm:p-5 lg:order-2 lg:sticky lg:top-6">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
              Nguồn từ vựng
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    id: "due" as const,
                    label: `Đến hạn (${summary.dueVocabularyCount})`,
                  },
                  { id: "new" as const, label: "Từ mới" },
                  {
                    id: "bookmarked" as const,
                    label: `Đã lưu (${bookmarkedCount})`,
                  },
                  { id: "topic" as const, label: "Theo chủ đề" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSourceChange(tab.id)}
                  className={cn(
                    "min-h-[38px] rounded-xl px-3 py-1.5 text-center text-xs font-bold transition-colors",
                    source === tab.id
                      ? "bg-[var(--color-primary)] text-white shadow-xs"
                      : "border border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {(source === "new" || source === "topic") && (
            <div className="space-y-2.5 border-t border-[var(--color-border)] pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["ALL", "A1", "A2"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl);
                      resetDeckState(null);
                    }}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
                      selectedLevel === lvl
                        ? "bg-[var(--color-ink)] text-[var(--color-card)]"
                        : "bg-[var(--color-paper-alt)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    {lvl === "ALL" ? "Tất cả" : `TOCFL ${lvl}`}
                  </button>
                ))}
              </div>

              {source === "topic" && (
                <select
                  aria-label="Chọn chủ đề từ vựng"
                  value={selectedTopicId}
                  onChange={(e) => {
                    setSelectedTopicId(e.target.value);
                    resetDeckState(null);
                  }}
                  className="min-h-[38px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)]"
                >
                  <option value="ALL">Tất cả chủ đề</option>
                  {ALL_TOPICS.filter(
                    (t) => selectedLevel === "ALL" || t.level === selectedLevel
                  ).map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      [{topic.level}] {topic.name} ({topic.traditionalName})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
              Tùy chọn hiển thị
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ showPinyin: !showPinyin })}
                aria-pressed={showPinyin}
                className={cn(
                  "inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  showPinyin
                    ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-muted)]"
                )}
              >
                {showPinyin ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showPinyin ? "Pinyin: Bật" : "Pinyin: Tắt"}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoPlayAudio((prev) => !prev)}
                aria-pressed={autoPlayAudio}
                className={cn(
                  "inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  autoPlayAudio
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-muted)]"
                )}
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tự đọc</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      <div className="order-2 min-w-0 space-y-5 lg:order-1">
      {sessionDone ? (
        <div className="surface-elevated rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-extrabold text-[var(--color-ink)]">
            Hoàn thành phiên ôn tập!
          </h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Bạn đã ôn{" "}
            <span className="font-bold text-[var(--color-ink)]">
              {reviewedCount}
            </span>{" "}
            từ · Trả lời đúng{" "}
            <span className="font-bold text-[var(--color-jade)]">
              {correctInSession}/{reviewedCount}
            </span>{" "}
            ({reviewedCount > 0 ? Math.round((correctInSession / reviewedCount) * 100) : 0}%).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetDeckState(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Học tiếp lượt mới</span>
            </button>
            <Link
              href="/vocabulary"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
            >
              Về kho từ vựng
            </Link>
          </div>
        </div>
      ) : deckItems.length === 0 || !currentItem ? (
        <EmptyState
          title={
            source === "due"
              ? "Không còn từ nào đến hạn ôn tập"
              : source === "bookmarked"
                ? "Chưa có từ nào được lưu"
                : "Không có từ vựng phù hợp"
          }
          description={
            source === "due"
              ? "Bạn có thể chuyển sang tab 'Từ mới' hoặc 'Theo chủ đề' ở trên để tiếp tục học ngay."
              : source === "bookmarked"
                ? "Nhấn nút 'Lưu' bên dưới thẻ từ vựng trong lúc học để gom các từ khó nhớ vào đây."
                : "Hãy thử chọn chủ đề hoặc cấp độ khác."
          }
          action={
            source !== "new" ? (
              <button
                type="button"
                onClick={() => handleSourceChange("new")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Học từ mới ngay</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3.5">
          <ProgressBar
            value={currentIndex + 1}
            max={deckItems.length}
            label={`Từ ${currentIndex + 1} / ${deckItems.length}`}
            tone="jade"
            showValue
          />

          {/* Main Centered Learning Card */}
          <div className="surface-elevated flex min-h-[380px] flex-col justify-between rounded-3xl p-5 sm:min-h-[430px] sm:p-7 lg:p-8">
            {/* Top Meta Row */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowNote((prev) => !prev)}
                aria-label="Xem gợi ý từ vựng"
                title="Xem loại từ & ghi chú Đài Loan"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                  showNote
                    ? "border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
                    : "border-transparent text-[var(--color-muted)] hover:bg-[var(--color-paper-alt)] hover:text-[var(--color-ink)]"
                )}
              >
                <Info className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="inline-flex items-center rounded-lg bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--color-primary)] tabular-nums">
                Đã ôn {reviewTimes} lần
              </span>
            </div>

            {showNote && (
              <div className="mt-3 rounded-2xl border border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-4 py-2.5 text-xs text-[var(--color-ink)]">
                <span className="font-bold">
                  {PART_OF_SPEECH_LABELS[currentItem.partOfSpeech]} · TOCFL{" "}
                  {currentItem.level}
                </span>
                {currentItem.taiwanNote && (
                  <p className="mt-1 text-[var(--color-muted)]">
                    {currentItem.taiwanNote}
                  </p>
                )}
              </div>
            )}

            {/* Word & Pronunciation */}
            <div className="mt-2 text-center">
              <h2
                className="hanzi text-4xl font-extrabold tracking-wide text-[var(--color-ink)] sm:text-5xl lg:text-6xl"
                lang="zh-Hant"
              >
                {currentItem.traditional}
              </h2>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5 text-sm text-[var(--color-muted)]">
                {showPinyin && (
                  <span className="font-mono text-base font-medium text-[var(--color-muted)]">
                    /{currentItem.pinyin}/
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    void play(currentItem.traditional, currentItem.audioSrc)
                  }
                  aria-label="Nghe phát âm chuẩn"
                  title="Nghe phát âm chuẩn (Phím R)"
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]",
                    isPlaying && "border-[var(--color-primary)] text-[var(--color-primary)]"
                  )}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void play(currentItem.traditional, currentItem.audioSrc, 0.65)
                  }
                  aria-label="Nghe phát âm chậm"
                  title="Nghe chậm (0.65x)"
                  className="inline-flex h-8 items-center gap-0.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-card)] px-2 text-[11px] font-bold text-[var(--color-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Volume1 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>0.65x</span>
                </button>
              </div>
            </div>

            {/* Multiple-Choice Prompt */}
            <p className="mt-4 text-center text-xs font-semibold text-[var(--color-muted)]">
              Chọn đáp án đúng
            </p>

            {/* 4 Options */}
            <div
              role="radiogroup"
              aria-label="Chọn nghĩa tiếng Việt đúng"
              className="mt-3 grid gap-3 sm:grid-cols-2"
            >
              {options.map((option, idx) => {
                const isSelected = selectedOptionId === option.id;
                const isCorrect = option.id === currentItem.id;
                const hasAnswered = selectedOptionId !== null;
                const showCorrectStyle = hasAnswered && isCorrect;
                const showWrongStyle = hasAnswered && isSelected && !isCorrect;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(option.id)}
                    className={cn(
                      "flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all sm:py-4",
                      !hasAnswered &&
                        "border-[var(--color-border-strong)] bg-[var(--color-card)] hover:border-[var(--color-primary)] hover:bg-[var(--color-paper-alt)]",
                      showCorrectStyle &&
                        "border-[var(--color-jade)] bg-[var(--color-jade-soft)] text-[var(--color-ink)]",
                      showWrongStyle &&
                        "border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-ink)]",
                      hasAnswered &&
                        !showCorrectStyle &&
                        !showWrongStyle &&
                        "border-[var(--color-border)] bg-[var(--color-card)] opacity-60"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                        !hasAnswered &&
                          "border-[var(--color-border-strong)] bg-[var(--color-paper)] text-[var(--color-muted)]",
                        showCorrectStyle &&
                          "border-[var(--color-jade)] bg-[var(--color-jade)] text-white",
                        showWrongStyle &&
                          "border-[var(--color-danger)] bg-[var(--color-danger)] text-white",
                        hasAnswered &&
                          !showCorrectStyle &&
                          !showWrongStyle &&
                          "border-[var(--color-border)] text-[var(--color-muted)]"
                      )}
                    >
                      {showCorrectStyle ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : showWrongStyle ? (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        OPTION_LETTERS[idx]
                      )}
                    </span>

                    <span className="flex-1 text-sm font-semibold text-[var(--color-ink)] sm:text-base">
                      {option.vietnamese}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Revealed Context After Answering */}
            {selectedOptionId !== null && currentItem.examples[0] && (
              <div className="mt-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Ví dụ · {PART_OF_SPEECH_LABELS[currentItem.partOfSpeech]}
                    </div>
                    <p
                      className="hanzi text-base font-bold text-[var(--color-ink)]"
                      lang="zh-Hant"
                    >
                      {currentItem.examples[0].traditional}
                    </p>
                    {showPinyin && (
                      <p className="text-xs text-[var(--color-muted)]">
                        {currentItem.examples[0].pinyin}
                      </p>
                    )}
                    <p className="text-xs font-medium text-[var(--color-ink)]">
                      {currentItem.examples[0].vietnamese}
                    </p>
                  </div>
                  <AudioButton
                    text={currentItem.examples[0].traditional}
                    audioSrc={currentItem.examples[0].audioSrc}
                    compact
                    label="Nghe câu ví dụ"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4-Level SRS Rating Buttons */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {SRS_BUTTONS.map((btn) => {
              const minutes = getSrsIntervalMinutes(btn.rating, currentStreak);
              const intervalLabel = formatSrsIntervalLabel(minutes);
              return (
                <button
                  key={btn.rating}
                  type="button"
                  onClick={() => handleSrsRate(btn.rating)}
                  className={cn(
                    "flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-3 py-2 text-center transition-all hover:-translate-y-0.5 active:translate-y-0",
                    btn.containerClass
                  )}
                >
                  <span className={cn("text-xs font-extrabold tracking-wide", btn.titleClass)}>
                    {btn.label}
                  </span>
                  <span className={cn("mt-0.5 text-[11px] font-semibold", btn.subClass)}>
                    {intervalLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Quick Actions: Thành thạo & Lưu */}
          <div className="flex items-center justify-center gap-6 pt-1">
            <button
              type="button"
              onClick={handleMaster}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-violet-700 transition-colors hover:bg-violet-500/10 dark:text-violet-300"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Thành thạo</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmarkVocabulary(currentItem.id)}
              aria-pressed={Boolean(currentEntry?.bookmarked)}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                currentEntry?.bookmarked
                  ? "bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
                  : "text-[var(--color-muted)] hover:bg-[var(--color-paper-alt)] hover:text-[var(--color-ink)]"
              )}
            >
              <Bookmark
                className={cn(
                  "h-4 w-4",
                  currentEntry?.bookmarked && "fill-current"
                )}
                aria-hidden="true"
              />
              <span>{currentEntry?.bookmarked ? "Đã lưu" : "Lưu"}</span>
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
