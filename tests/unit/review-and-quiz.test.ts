import { describe, expect, it } from "vitest";
import { ALL_GRAMMAR, ALL_QUIZZES, ALL_VOCABULARY } from "@/data";
import { createDefaultUserProgress } from "@/lib/constants";
import {
  applyRecallRating,
  applySrsRating,
  filterGrammar,
  filterVocabulary,
  formatSrsIntervalLabel,
  generateVocabularyMcqOptions,
  getDueVocabularyIds,
  getNextReviewDate,
  getSrsIntervalMinutes,
  markVocabularyMastered,
  toggleVocabularyBookmark,
} from "@/features/learning/review-engine";
import {
  calculateQuizScore,
  checkQuizAnswer,
  recordQuizResult,
} from "@/features/learning/quiz-engine";
import { aggregateProgress } from "@/features/progress/progress-service";

describe("Review, Search, Quiz & Progress Engines", () => {
  it("computes MVP review intervals accurately (10m, 1d, 3d, 7d)", () => {
    const base = new Date("2026-11-26T08:00:00.000Z");

    expect(getNextReviewDate("again", 3, base).getTime() - base.getTime()).toBe(
      10 * 60_000
    );
    expect(getNextReviewDate("known", 1, base).getTime() - base.getTime()).toBe(
      24 * 60 * 60_000
    );
    expect(getNextReviewDate("known", 2, base).getTime() - base.getTime()).toBe(
      3 * 24 * 60 * 60_000
    );
    expect(getNextReviewDate("known", 3, base).getTime() - base.getTime()).toBe(
      7 * 24 * 60 * 60_000
    );
  });

  it("tracks vocabulary recall state transitions and due items", () => {
    const t0 = new Date("2026-11-26T08:00:00.000Z");
    const afterAgain = applyRecallRating(undefined, "dd1-01-01", "again", t0);
    expect(afterAgain.status).toBe("learning");
    expect(afterAgain.knownStreak).toBe(0);
    expect(afterAgain.incorrectCount).toBe(1);

    const afterKnown1 = applyRecallRating(afterAgain, "dd1-01-01", "known", t0);
    expect(afterKnown1.status).toBe("known");
    expect(afterKnown1.knownStreak).toBe(1);
    expect(afterKnown1.correctCount).toBe(1);

    const progress = createDefaultUserProgress(t0.toISOString());
    progress.vocabulary["dd1-01-01"] = afterAgain; // due at +10m
    progress.vocabulary["dd1-01-02"] = applyRecallRating(
      undefined,
      "dd1-01-02",
      "known",
      t0
    ); // due at +1d

    const plus15Min = new Date(t0.getTime() + 15 * 60_000);
    const dueIds = getDueVocabularyIds(
      progress,
      ALL_VOCABULARY.map((v) => v.id),
      plus15Min
    );
    expect(dueIds).toEqual(["dd1-01-01"]);
  });

  it("filters vocabulary by Traditional Chinese, tone-less Pinyin, Vietnamese, level and topic", () => {
    const byTraditional = filterVocabulary(ALL_VOCABULARY, { query: "烏龍茶" });
    expect(byTraditional.map((v) => v.id)).toContain("dd1-01-10");

    const byPinyinToneless = filterVocabulary(ALL_VOCABULARY, { query: "wulong" });
    expect(byPinyinToneless.map((v) => v.id)).toContain("dd1-01-10");

    const byVietnamese = filterVocabulary(ALL_VOCABULARY, { query: "tau dien ngam" });
    expect(byVietnamese.map((v) => v.id)).toContain("dd1-08-08");

    const byLevelAndTopic = filterVocabulary(ALL_VOCABULARY, {
      level: "A1",
      topicId: "dd1-l01",
    });
    expect(byLevelAndTopic.length).toBeGreaterThanOrEqual(40);
    expect(
      byLevelAndTopic.every((v) => v.level === "A1" && v.topicId === "dd1-l01")
    ).toBe(true);
  });

  it("filters grammar by level and keyword", () => {
    const a2Grammar = filterGrammar(ALL_GRAMMAR, "A2", "比");
    expect(a2Grammar.some((g) => g.id === "dd1-gram-16")).toBe(true);
  });

  it("validates quiz answers and calculates score correctly", () => {
    const quiz1 = ALL_QUIZZES[0];
    const mc = quiz1.questions.find((q) => q.type === "multiple_choice")!;
    const fill = quiz1.questions.find((q) => q.type === "fill_blank")!;

    expect(checkQuizAnswer(mc, mc.correctAnswer)).toBe(true);
    expect(checkQuizAnswer(mc, "wrong-id")).toBe(false);
    expect(checkQuizAnswer(fill, fill.correctAnswer)).toBe(true);
    expect(checkQuizAnswer(fill, "bu keqi")).toBe(true);
    expect(calculateQuizScore(5, 6)).toBe(83);
  });

  it("aggregates progress accurately from persisted data only", () => {
    const now = new Date("2026-11-26T10:00:00.000Z");
    let progress = createDefaultUserProgress(now.toISOString());
    progress.vocabulary["dd1-01-01"] = applyRecallRating(
      undefined,
      "dd1-01-01",
      "known",
      now
    );
    progress.vocabulary["dd1-01-02"] = applyRecallRating(
      undefined,
      "dd1-01-02",
      "again",
      now
    );
    progress = recordQuizResult(progress, "dd1-lesson-01", 83, 90, 6, now);

    const summary = aggregateProgress(progress, now);
    expect(summary.knownVocabulary).toBe(1);
    expect(summary.learningVocabulary).toBe(1);
    expect(summary.learnedVocabulary).toBe(2);
    expect(summary.completedLessons).toBe(1);
    expect(summary.totalStudySeconds).toBe(90);
    expect(summary.levelStats.A1.completedLessons).toBe(1);
    expect(summary.recommendedLesson.id).toBe("dd1-lesson-02");
  });

  it("supports 4-level SRS ratings, mastering, bookmarking, and MCQ distractor generation", () => {
    const base = new Date("2026-11-26T08:00:00.000Z");

    expect(formatSrsIntervalLabel(getSrsIntervalMinutes("again", 2))).toBe("10 phút");
    expect(formatSrsIntervalLabel(getSrsIntervalMinutes("hard", 0))).toBe("12 giờ");
    expect(formatSrsIntervalLabel(getSrsIntervalMinutes("good", 0))).toBe("1 ngày");
    expect(formatSrsIntervalLabel(getSrsIntervalMinutes("easy", 0))).toBe("3 ngày");

    const afterGood = applySrsRating(undefined, "dd1-01-01", "good", base);
    expect(afterGood.status).toBe("known");
    expect(afterGood.knownStreak).toBe(1);
    expect(afterGood.correctCount).toBe(1);

    const afterAgain = applySrsRating(afterGood, "dd1-01-01", "again", base);
    expect(afterAgain.status).toBe("learning");
    expect(afterAgain.knownStreak).toBe(0);
    expect(afterAgain.incorrectCount).toBe(1);

    const mastered = markVocabularyMastered(afterAgain, "dd1-01-01", base);
    expect(mastered.status).toBe("known");
    expect(mastered.mastered).toBe(true);
    expect(mastered.knownStreak).toBeGreaterThanOrEqual(4);

    const bookmarked = toggleVocabularyBookmark(mastered, "dd1-01-01");
    expect(bookmarked.bookmarked).toBe(true);
    const unbookmarked = toggleVocabularyBookmark(bookmarked, "dd1-01-01");
    expect(unbookmarked.bookmarked).toBe(false);

    const target = ALL_VOCABULARY[0];
    const options = generateVocabularyMcqOptions(target, ALL_VOCABULARY, 4);
    expect(options).toHaveLength(4);
    expect(options.some((item) => item.id === target.id)).toBe(true);
    const meanings = new Set(options.map((item) => item.vietnamese.trim().toLowerCase()));
    expect(meanings.size).toBe(4);

    // Distractors should prioritize related words (same topic/tag/shared character) over unrelated ones
    const baseball = ALL_VOCABULARY.find((item) => item.traditional === "棒球");
    if (baseball) {
      const baseballOptions = generateVocabularyMcqOptions(baseball, ALL_VOCABULARY, 4);
      const relatedCount = baseballOptions.filter(
        (opt) =>
          opt.id !== baseball.id &&
          (opt.topicId === baseball.topicId ||
            opt.traditional.includes("球") ||
            opt.partOfSpeech === baseball.partOfSpeech)
      ).length;
      expect(relatedCount).toBe(3);
    }
  });
});
