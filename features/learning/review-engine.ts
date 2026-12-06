import { normalizeSearchText } from "@/lib/utils";
import type {
  GrammarItem,
  RecallRating,
  SrsRating,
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
    bookmarked: prev?.bookmarked,
    mastered: false,
  };
}

export function getSrsIntervalMinutes(
  rating: SrsRating,
  knownStreak: number
): number {
  if (rating === "again") return 10;
  if (rating === "hard") {
    if (knownStreak <= 0) return 12 * 60;
    if (knownStreak === 1) return 24 * 60;
    if (knownStreak === 2) return 2 * 24 * 60;
    return 3 * 24 * 60;
  }
  if (rating === "good") {
    if (knownStreak <= 0) return 24 * 60;
    if (knownStreak === 1) return 2 * 24 * 60;
    if (knownStreak === 2) return 4 * 24 * 60;
    return 7 * 24 * 60;
  }
  // easy
  if (knownStreak <= 0) return 3 * 24 * 60;
  if (knownStreak === 1) return 5 * 24 * 60;
  if (knownStreak === 2) return 7 * 24 * 60;
  return 14 * 24 * 60;
}

export function formatSrsIntervalLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)} giờ`;
  return `${Math.round(minutes / (24 * 60))} ngày`;
}

export function applySrsRating(
  prev: VocabularyProgress | undefined,
  vocabularyId: string,
  rating: SrsRating,
  now = new Date()
): VocabularyProgress {
  const prevStreak = prev?.knownStreak ?? 0;
  const minutes = getSrsIntervalMinutes(rating, prevStreak);
  const nextReview = new Date(now.getTime() + minutes * 60_000);

  const nextStreak =
    rating === "again"
      ? 0
      : rating === "hard"
        ? Math.max(1, prevStreak)
        : rating === "good"
          ? prevStreak + 1
          : prevStreak + 2;

  const isCorrect = rating !== "again";

  return {
    vocabularyId,
    status: rating === "again" ? "learning" : "known",
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    incorrectCount: (prev?.incorrectCount ?? 0) + (isCorrect ? 0 : 1),
    knownStreak: nextStreak,
    bookmarked: prev?.bookmarked,
    mastered: rating === "again" ? false : prev?.mastered,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReview.toISOString(),
  };
}

export function markVocabularyMastered(
  prev: VocabularyProgress | undefined,
  vocabularyId: string,
  now = new Date()
): VocabularyProgress {
  const nextReview = new Date(now.getTime() + 14 * 24 * 60 * 60_000);
  return {
    vocabularyId,
    status: "known",
    correctCount: (prev?.correctCount ?? 0) + 1,
    incorrectCount: prev?.incorrectCount ?? 0,
    knownStreak: Math.max(4, (prev?.knownStreak ?? 0) + 1),
    bookmarked: prev?.bookmarked,
    mastered: true,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReview.toISOString(),
  };
}

export function toggleVocabularyBookmark(
  prev: VocabularyProgress | undefined,
  vocabularyId: string
): VocabularyProgress {
  return {
    vocabularyId,
    status: prev?.status ?? "new",
    correctCount: prev?.correctCount ?? 0,
    incorrectCount: prev?.incorrectCount ?? 0,
    knownStreak: prev?.knownStreak ?? 0,
    bookmarked: !prev?.bookmarked,
    mastered: prev?.mastered,
    lastReviewedAt: prev?.lastReviewedAt,
    nextReviewAt: prev?.nextReviewAt,
  };
}

function isLessonTag(tag: string): boolean {
  return /^bài\s*\d+$/i.test(tag.trim());
}

function scoreDistractorSimilarity(
  target: VocabularyItem,
  candidate: VocabularyItem,
  targetChars: Set<string>,
  targetSemanticTags: Set<string>,
  targetWordCount: number
): number {
  let score = 0;

  // 1. Shared Hanzi character (e.g. 棒球 vs 籃球 / 網球 / 足球)
  for (const ch of candidate.traditional) {
    if (targetChars.has(ch)) {
      score += 40;
      break;
    }
  }

  // 2. Shared semantic tag (excluding generic "bài N" tags)
  for (const tag of candidate.tags) {
    const norm = tag.trim().toLowerCase();
    if (!isLessonTag(norm) && targetSemanticTags.has(norm)) {
      score += 30;
      break;
    }
  }

  // 3. Same lesson/topic
  if (candidate.topicId === target.topicId) {
    score += 25;
  }

  // 4. Same part of speech
  if (candidate.partOfSpeech === target.partOfSpeech) {
    score += 18;
  }

  // 5. Same TOCFL level
  if (candidate.level === target.level) {
    score += 10;
  }

  // 6. Similar Vietnamese meaning length (prevents length-based guessing)
  const candidateWordCount = candidate.vietnamese.trim().split(/\s+/).length;
  const wordDiff = Math.abs(targetWordCount - candidateWordCount);
  if (wordDiff <= 1) {
    score += 8;
  } else if (wordDiff === 2) {
    score += 3;
  }

  // 7. Small random jitter so repeated reviews vary within top-ranked distractors
  return score + Math.random() * 6;
}

export function generateVocabularyMcqOptions(
  target: VocabularyItem,
  pool: VocabularyItem[],
  count = 4
): VocabularyItem[] {
  const targetMeaning = target.vietnamese.trim().toLowerCase();
  const candidates = pool.filter(
    (item) =>
      item.id !== target.id &&
      item.vietnamese.trim().toLowerCase() !== targetMeaning
  );

  const targetChars = new Set(Array.from(target.traditional));
  const targetSemanticTags = new Set(
    target.tags
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0 && !isLessonTag(t))
  );
  const targetWordCount = target.vietnamese.trim().split(/\s+/).length;

  const scoredCandidates = candidates
    .map((item) => ({
      item,
      score: scoreDistractorSimilarity(
        target,
        item,
        targetChars,
        targetSemanticTags,
        targetWordCount
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const seenMeanings = new Set<string>([targetMeaning]);
  const distractors: VocabularyItem[] = [];

  for (const item of scoredCandidates) {
    if (distractors.length >= count - 1) break;
    const meaning = item.vietnamese.trim().toLowerCase();
    if (!seenMeanings.has(meaning)) {
      seenMeanings.add(meaning);
      distractors.push(item);
    }
  }

  const result = [target, ...distractors];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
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
