import { describe, expect, it } from "vitest";
import {
  areChineseCharsEquivalent,
  evaluateSpokenReading,
  getSpeakingPrompts,
  normalizeToTraditional,
} from "@/features/speaking/pronunciation-engine";

describe("Pronunciation Engine for Whisper Speaking Practice", () => {
  it("normalizes Simplified Chinese to Traditional equivalents", () => {
    expect(normalizeToTraditional("欢迎来台湾学中文")).toBe("歡迎來台灣學中文");
    expect(areChineseCharsEquivalent("臺", "台")).toBe(true);
    expect(areChineseCharsEquivalent("麵", "面")).toBe(true);
    expect(areChineseCharsEquivalent("面", "面")).toBe(true);
    expect(areChineseCharsEquivalent("茶", "咖")).toBe(false);
    expect(
      evaluateSpokenReading("歡迎來臺灣學中文", "欢迎来台湾学中文").accuracy
    ).toBe(100);
  });

  it("grades exact Traditional and Simplified Whisper output as 100% match", () => {
    const exact = evaluateSpokenReading(
      "請問你是陳月美小姐嗎？",
      "請問你是陳月美小姐嗎？"
    );
    expect(exact.accuracy).toBe(100);
    expect(exact.passed).toBe(true);
    expect(exact.feedbackLevel).toBe("excellent");

    const simplifiedOutput = evaluateSpokenReading(
      "請問你是陳月美小姐嗎？",
      "请问你是陈月美小姐吗。"
    );
    expect(simplifiedOutput.accuracy).toBe(100);
    expect(simplifiedOutput.passed).toBe(true);
    expect(simplifiedOutput.matchedCount).toBe(10);
    expect(simplifiedOutput.totalCount).toBe(10);
  });

  it("aligns skipped characters using LCS without breaking subsequent characters", () => {
    const partial = evaluateSpokenReading(
      "請問你是陳月美小姐嗎？",
      "请问你是月美小姐吗"
    );
    expect(partial.matchedCount).toBe(9);
    expect(partial.totalCount).toBe(10);
    expect(partial.accuracy).toBe(90);
    expect(partial.passed).toBe(true);

    const chenResult = partial.charResults.find((item) => item.char === "陳");
    expect(chenResult?.status).toBe("mismatch");
    const lastChar = partial.charResults[partial.charResults.length - 1];
    expect(lastChar).toEqual({ char: "嗎", status: "match" });
  });

  it("handles empty recognition gracefully", () => {
    const empty = evaluateSpokenReading("烏龍茶", "   ");
    expect(empty.accuracy).toBe(0);
    expect(empty.passed).toBe(false);
    expect(empty.feedbackLevel).toBe("needs_practice");
    expect(empty.feedbackMessage).toMatch(/Chưa nghe rõ/i);
  });

  it("extracts speaking prompts for vocabulary, dialogue, and examples", () => {
    const vocabPrompts = getSpeakingPrompts("dd1-lesson-01", "vocabulary");
    expect(vocabPrompts.length).toBeGreaterThan(0);
    expect(vocabPrompts.every((p) => p.lessonId === "dd1-lesson-01")).toBe(true);

    const dialoguePrompts = getSpeakingPrompts("dd1-lesson-01", "dialogue");
    expect(dialoguePrompts.length).toBeGreaterThan(0);
    expect(dialoguePrompts[0].speaker).toBeTruthy();

    const examplePrompts = getSpeakingPrompts("A1", "example");
    expect(examplePrompts.length).toBeGreaterThan(0);
    expect(examplePrompts.every((p) => p.level === "A1")).toBe(true);
  });
});
