import { normalizeSearchText } from "@/lib/utils";
import type {
  GrammarItem,
  RecallRating,
  TocflLevel,
  UserProgress,
  VocabularyItem,
  VocabularyProgress,
  VocabularyStatus,
} from "@/types";

export function getNextReviewDate(
  rating: RecallRating,
  knownStreak: number,
  now = new Date()
): Date {
  const minutes =
    rating === "again"
      ? 10
      : knownStreak <= 1
        ? 24 * 60
        : knownStreak === 2
          ? 3 * 24 * 60
          : 7 * 24 * 60;

  return new Date(now.getTime() + minutes * 60_000);
}

export function applyRecallRating(
  prev: VocabularyProgress | undefined,
  vocabularyId: string,
  rating: RecallRating,
  now = new Date()
): VocabularyProgress {
  const previousStreak = prev?.knownStreak ?? 0;
  const nextStreak = rating === "known" ? previousStreak + 1 : 0;
  const nextReview = getNextReviewDate(rating, nextStreak, now);

  return {
    vocabularyId,
    status: rating === "known" ? "known" : "learning",
    correctCount: (prev?.correctCount ?? 0) + (rating === "known" ? 1 : 0),
    incorrectCount: (prev?.incorrectCount ?? 0) + (rating === "again" ? 1 : 0),
    knownStreak: nextStreak,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReview.toISOString(),
  };
}

export function setManualVocabularyStatus(
  prev: VocabularyProgress | undefined,
  vocabularyId: string,
  status: VocabularyStatus,
  now = new Date()
): VocabularyProgress {
  if (status === "known") {
    return applyRecallRating(prev, vocabularyId, "known", now);
  }
  if (status === "learning") {
    return {
      vocabularyId,
      status: "learning",
      correctCount: prev?.correctCount ?? 0,
      incorrectCount: prev?.incorrectCount ?? 0,
      knownStreak: 0,
      lastReviewedAt: now.toISOString(),
      nextReviewAt: getNextReviewDate("again", 0, now).toISOString(),
    };
  }
  return {
    vocabularyId,
    status: "new",
    correctCount: prev?.correctCount ?? 0,
    incorrectCount: prev?.incorrectCount ?? 0,
    knownStreak: 0,
  };
}

export function getDueVocabularyIds(
  progress: UserProgress,
  validVocabularyIds: string[],
  now = new Date()
): string[] {
  const validSet = new Set(validVocabularyIds);
  const nowMs = now.getTime();

  return Object.values(progress.vocabulary)
    .filter((entry) => {
      if (!validSet.has(entry.vocabularyId)) return false;
      if (entry.status === "new") return false;
      if (!entry.nextReviewAt) return entry.status === "learning";
      const dueMs = new Date(entry.nextReviewAt).getTime();
      return !Number.isNaN(dueMs) && dueMs <= nowMs;
    })
    .sort((a, b) => {
      const aTime = a.nextReviewAt ? new Date(a.nextReviewAt).getTime() : 0;
      const bTime = b.nextReviewAt ? new Date(b.nextReviewAt).getTime() : 0;
      return aTime - bTime;
    })
    .map((entry) => entry.vocabularyId);
}

export interface VocabularyFilterCriteria {
  query?: string;
  level?: TocflLevel | "ALL";
  topicId?: string | "ALL";
  status?: VocabularyStatus | "ALL";
}

export function filterVocabulary(
  items: VocabularyItem[],
  criteria: VocabularyFilterCriteria,
  progress?: UserProgress
): VocabularyItem[] {
  const normalizedQuery = normalizeSearchText(criteria.query ?? "");

  return items.filter((item) => {
    if (criteria.level && criteria.level !== "ALL" && item.level !== criteria.level) {
      return false;
    }
    if (criteria.topicId && criteria.topicId !== "ALL" && item.topicId !== criteria.topicId) {
      return false;
    }
    if (criteria.status && criteria.status !== "ALL" && progress) {
      const currentStatus: VocabularyStatus =
        progress.vocabulary[item.id]?.status ?? "new";
      if (currentStatus !== criteria.status) return false;
    }

    if (!normalizedQuery) return true;

    const traditionalMatch = item.traditional.includes(criteria.query?.trim() ?? "");
    const pinyinMatch = normalizeSearchText(item.pinyin).includes(normalizedQuery);
    const vietnameseMatch = normalizeSearchText(item.vietnamese).includes(normalizedQuery);
    const tagMatch = item.tags.some((t) =>
      normalizeSearchText(t).includes(normalizedQuery)
    );

    return traditionalMatch || pinyinMatch || vietnameseMatch || tagMatch;
  });
}

export function filterGrammar(
  items: GrammarItem[],
  level: TocflLevel | "ALL" = "ALL",
  query = ""
): GrammarItem[] {
  const normalizedQuery = normalizeSearchText(query);
  return items.filter((item) => {
    if (level !== "ALL" && item.level !== level) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.pattern.includes(query.trim()) ||
      normalizeSearchText(item.title).includes(normalizedQuery) ||
      normalizeSearchText(item.explanation).includes(normalizedQuery)
    );
  });
}
