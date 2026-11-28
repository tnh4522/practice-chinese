import { describe, expect, it } from "vitest";
import {
  calculateComboMultiplier,
  calculatePointsForAnswer,
  generateAudioDashQuestions,
  generateHanziMeaningQuestions,
  generatePairMatchBoard,
  generateSpeedSprintQuestions,
  getVocabularyPool,
  recordGameResult,
} from "@/features/learning/game-engine";
import { createDefaultUserProgress } from "@/lib/constants";

describe("Quiz Game Engine", () => {
  it("filters vocabulary pool by scope (ALL, A1, A2, lessonId)", () => {
    const all = getVocabularyPool("ALL");
    const a1 = getVocabularyPool("A1");
    const a2 = getVocabularyPool("A2");
    const lesson1 = getVocabularyPool("lesson-1");

    expect(all.length).toBeGreaterThan(0);
    expect(a1.every((v) => v.level === "A1")).toBe(true);
    expect(a2.every((v) => v.level === "A2")).toBe(true);
    expect(a1.length + a2.length).toBe(all.length);
    expect(lesson1.length).toBeGreaterThan(0);
  });

  it("generates speed sprint questions with 4 distinct options including the correct answer", () => {
    const pool = getVocabularyPool("A1");
    const questions = generateSpeedSprintQuestions(pool, 12, "mixed");

    expect(questions).toHaveLength(12);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      const ids = q.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toContain(q.correctOptionId);
    }
  });

  it("generates hanzi meaning questions without pinyin subLabel", () => {
    const pool = getVocabularyPool("A1");
    const questions = generateHanziMeaningQuestions(pool, 10);

    expect(questions).toHaveLength(10);
    for (const q of questions) {
      expect(q.promptIsHanzi).toBe(true);
      expect(q.promptSubLabel).toBeUndefined();
      expect(q.options).toHaveLength(4);
      expect(q.options.every((o) => !o.isHanzi)).toBe(true);
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
    }
  });

  it("generates audio dash questions with hanzi options", () => {
    const pool = getVocabularyPool("A2");
    const questions = generateAudioDashQuestions(pool, 10);

    expect(questions).toHaveLength(10);
    for (const q of questions) {
      expect(q.speechText.length).toBeGreaterThan(0);
      expect(q.options).toHaveLength(4);
      expect(q.options.every((o) => o.isHanzi)).toBe(true);
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
    }
  });

  it("generates pair match board with matching hanzi and meaning cards", () => {
    const pool = getVocabularyPool("ALL");
    const cards = generatePairMatchBoard(pool, 6, "hanzi-vi");

    expect(cards).toHaveLength(12);
    const pairCounts = new Map<string, number>();
    for (const card of cards) {
      pairCounts.set(card.pairId, (pairCounts.get(card.pairId) ?? 0) + 1);
    }
    expect(pairCounts.size).toBe(6);
    for (const count of pairCounts.values()) {
      expect(count).toBe(2);
    }
  });

  it("calculates combo multipliers and points accurately", () => {
    expect(calculateComboMultiplier(0)).toBe(1);
    expect(calculateComboMultiplier(3)).toBe(2);
    expect(calculateComboMultiplier(6)).toBe(3);

    expect(calculatePointsForAnswer(true, 2, 100)).toEqual({
      points: 200,
      nextCombo: 3,
      multiplier: 2,
    });
    expect(calculatePointsForAnswer(false, 5, 100)).toEqual({
      points: 0,
      nextCombo: 0,
      multiplier: 1,
    });
  });

  it("records game result into UserProgress without losing prior bests", () => {
    const base = createDefaultUserProgress("2026-01-01T00:00:00.000Z");
    const first = recordGameResult(
      base,
      "pair_match",
      {
        score: 850,
        maxCombo: 4,
        durationSeconds: 32,
        reviewedCount: 6,
        completedRound: true,
      },
      new Date("2026-01-02T10:00:00.000Z")
    );

    expect(first.gameStats?.pair_match?.bestScore).toBe(850);
    expect(first.gameStats?.pair_match?.bestTimeSeconds).toBe(32);
    expect(first.gameStats?.pair_match?.gamesPlayed).toBe(1);
    expect(first.totalStudySeconds).toBe(32);

    const second = recordGameResult(
      first,
      "pair_match",
      {
        score: 700,
        maxCombo: 6,
        durationSeconds: 25,
        reviewedCount: 6,
        completedRound: true,
      },
      new Date("2026-01-02T11:00:00.000Z")
    );

    expect(second.gameStats?.pair_match?.bestScore).toBe(850);
    expect(second.gameStats?.pair_match?.maxCombo).toBe(6);
    expect(second.gameStats?.pair_match?.bestTimeSeconds).toBe(25);
    expect(second.gameStats?.pair_match?.gamesPlayed).toBe(2);
    expect(second.totalStudySeconds).toBe(57);
  });
});
