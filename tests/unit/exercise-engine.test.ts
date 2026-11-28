import { describe, expect, it } from "vitest";
import { getExerciseSetByLessonId } from "@/data";
import {
  checkPinyinWriteAnswer,
  checkSentenceOrderAnswer,
  checkViToZhAnswer,
  checkZhToViAnswer,
  convertNumericPinyinToDiacritics,
  countExerciseQuestions,
  gradeLessonExerciseSet,
  recordExerciseResult,
} from "@/features/learning/exercise-engine";
import { createDefaultUserProgress } from "@/lib/constants";

describe("Exercise Engine", () => {
  it("converts numeric pinyin tones to standard diacritics including ü/v", () => {
    expect(convertNumericPinyinToDiacritics("lao3shi1")).toBe("lǎoshī");
    expect(convertNumericPinyinToDiacritics("Tai2wan1")).toBe("Táiwān");
    expect(convertNumericPinyinToDiacritics("lv3xing2")).toBe("lǚxíng");
    expect(convertNumericPinyinToDiacritics("xie4xie5")).toBe("xièxie");
  });

  it("checks Pinyin answers and flags missing tone marks", () => {
    const lesson1 = getExerciseSetByLessonId("dd1-lesson-01");
    expect(lesson1).toBeDefined();
    if (!lesson1) return;

    const firstQ = lesson1.part1WritePinyin[0];
    expect(checkPinyinWriteAnswer(firstQ, firstQ.correctPinyin)).toEqual({
      isCorrect: true,
      missingTone: false,
    });
    expect(checkPinyinWriteAnswer(firstQ, "Tai2wan1")).toEqual({
      isCorrect: true,
      missingTone: false,
    });

    const missingTone = checkPinyinWriteAnswer(firstQ, "Taiwan");
    expect(missingTone.isCorrect).toBe(false);
    expect(missingTone.missingTone).toBe(true);
  });

  it("checks sentence ordering and accepted alternate word orders", () => {
    const lesson1 = getExerciseSetByLessonId("dd1-lesson-01");
    expect(lesson1).toBeDefined();
    if (!lesson1) return;

    const q = lesson1.part3SentenceOrder[0];
    expect(checkSentenceOrderAnswer(q, q.correctSentence)).toBe(true);
    expect(
      checkSentenceOrderAnswer(q, q.correctSentence.replace(/[。？]/g, ""))
    ).toBe(true);
    expect(checkSentenceOrderAnswer(q, "這是不對的")).toBe(false);
  });

  it("checks Vietnamese-Chinese and Chinese-Vietnamese translations", () => {
    const lesson1 = getExerciseSetByLessonId("dd1-lesson-01");
    expect(lesson1).toBeDefined();
    if (!lesson1) return;

    const viToZh = lesson1.part4ViToZh[0];
    expect(checkViToZhAnswer(viToZh, viToZh.correctChinese)).toBe(true);

    const zhToVi = lesson1.part4ZhToVi[0];
    expect(checkZhToViAnswer(zhToVi, zhToVi.sampleVietnamese)).toBe(true);
    expect(checkZhToViAnswer(zhToVi, "Hoàn toàn sai nghĩa")).toBe(false);
  });

  it("grades a full exercise set and persists progress via recordExerciseResult", () => {
    const lesson1 = getExerciseSetByLessonId("dd1-lesson-01");
    expect(lesson1).toBeDefined();
    if (!lesson1) return;

    const answers: Record<string, string> = {};
    for (const q of lesson1.part1WritePinyin) answers[q.id] = q.correctPinyin;
    for (const q of lesson1.part1ChooseHanzi) answers[q.id] = q.correctAnswer;
    for (const q of lesson1.part2FillBlank) answers[q.id] = q.correctAnswer;
    for (const q of lesson1.part3SentenceOrder) answers[q.id] = q.correctSentence;
    for (const q of lesson1.part4ViToZh) answers[q.id] = q.correctChinese;
    for (const q of lesson1.part4ZhToVi) answers[q.id] = q.sampleVietnamese;
    for (const q of lesson1.part5Questions) answers[q.id] = q.correctAnswer;

    const total = countExerciseQuestions(lesson1);
    expect(total).toBe(33);

    const graded = gradeLessonExerciseSet(lesson1, answers);
    expect(graded.totalCorrect).toBe(33);
    expect(graded.percentage).toBe(100);
    expect(graded.score10).toBe(10);

    const base = createDefaultUserProgress("2026-11-27T07:00:00.000Z");
    const updated = recordExerciseResult(
      base,
      lesson1.lessonId,
      graded.percentage,
      120,
      total,
      new Date("2026-11-27T07:02:00.000Z")
    );
    expect(updated.exercises?.[lesson1.lessonId]?.bestScore).toBe(100);
    expect(updated.exercises?.[lesson1.lessonId]?.completed).toBe(true);
    expect(updated.sessions[0]?.activityType).toBe("exercises");
  });
});
