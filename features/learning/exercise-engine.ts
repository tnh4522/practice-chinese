import { QUIZ_PASS_SCORE } from "@/lib/constants";
import { toLocalDateKey } from "@/lib/date";
import { normalizeSearchText } from "@/lib/utils";
import type {
  FillBlankExerciseQuestion,
  HanziChoiceQuestion,
  LessonExerciseSet,
  PinyinWriteQuestion,
  ReadingComprehensionQuestion,
  SentenceOrderQuestion,
  UserProgress,
  ViToZhTranslationQuestion,
  ZhToViTranslationQuestion,
} from "@/types";

const VOWEL_TONES: Record<string, [string, string, string, string, string]> = {
  a: ["ā", "á", "ǎ", "à", "a"],
  e: ["ē", "é", "ě", "è", "e"],
  i: ["ī", "í", "ǐ", "ì", "i"],
  o: ["ō", "ó", "ǒ", "ò", "o"],
  u: ["ū", "ú", "ǔ", "ù", "u"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
};

export const PINYIN_TONE_BAR_GROUPS: string[][] = [
  ["ā", "á", "ǎ", "à"],
  ["ē", "é", "ě", "è"],
  ["ī", "í", "ǐ", "ì"],
  ["ō", "ó", "ǒ", "ò"],
  ["ū", "ú", "ǔ", "ù"],
  ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
];

function applyToneToSyllable(syllable: string, tone: number): string {
  const hasLeadingCap =
    syllable.length > 0 && syllable[0] !== syllable[0].toLowerCase();
  const normalized = syllable.toLowerCase().replace(/v/g, "ü");
  const idx = tone >= 1 && tone <= 4 ? tone - 1 : 4;

  // Standard Pinyin tone placement: a/e/o takes precedence, then 'u' in 'iu', else last vowel
  const markIndex = (() => {
    const aIdx = normalized.indexOf("a");
    if (aIdx >= 0) return aIdx;
    const eIdx = normalized.indexOf("e");
    if (eIdx >= 0) return eIdx;
    const ouIdx = normalized.indexOf("ou");
    if (ouIdx >= 0) return ouIdx;
    const oIdx = normalized.indexOf("o");
    if (oIdx >= 0) return oIdx;
    const iuIdx = normalized.indexOf("iu");
    if (iuIdx >= 0) return iuIdx + 1;
    for (let i = normalized.length - 1; i >= 0; i -= 1) {
      if (VOWEL_TONES[normalized[i]]) return i;
    }
    return -1;
  })();

  if (markIndex < 0) {
    return hasLeadingCap && normalized.length > 0
      ? normalized[0].toUpperCase() + normalized.slice(1)
      : normalized;
  }
  const target = normalized[markIndex];
  const toned = VOWEL_TONES[target]?.[idx] ?? target;
  const combined =
    normalized.slice(0, markIndex) + toned + normalized.slice(markIndex + 1);
  return hasLeadingCap && combined.length > 0
    ? combined[0].toUpperCase() + combined.slice(1)
    : combined;
}

/**
 * Converts numeric tone Pinyin like "lao3shi1" or "ni3 hao3" to diacritic Pinyin "lǎoshī" / "nǐ hǎo".
 */
export function convertNumericPinyinToDiacritics(input: string): string {
  return input
    .trim()
    .replace(/([a-züvA-ZÜV]+)([1-5])/g, (_, rawSyllable: string, d: string) =>
      applyToneToSyllable(rawSyllable, Number(d))
    );
}

export function normalizePinyinWithTones(input: string): string {
  return convertNumericPinyinToDiacritics(input)
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’·\-.,!?;:()/\s]+/g, "");
}

export function hasToneMarksOrNumbers(input: string): boolean {
  return (
    /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(input) ||
    /[a-züvA-ZÜV][1-4]/.test(input)
  );
}

export function checkPinyinWriteAnswer(
  question: PinyinWriteQuestion,
  userAnswer: string
): { isCorrect: boolean; missingTone: boolean } {
  const trimmed = userAnswer.trim();
  if (!trimmed) {
    return { isCorrect: false, missingTone: false };
  }

  const normalizedUser = normalizePinyinWithTones(trimmed);
  const candidates = [question.correctPinyin, ...(question.acceptedPinyins ?? [])];
  const isCorrect = candidates.some(
    (candidate) => normalizePinyinWithTones(candidate) === normalizedUser
  );

  if (isCorrect) {
    return { isCorrect: true, missingTone: false };
  }

  const baseMatches = candidates.some(
    (candidate) =>
      normalizeSearchText(candidate).replace(/\s+/g, "") ===
      normalizeSearchText(trimmed).replace(/\s+/g, "")
  );

  return {
    isCorrect: false,
    missingTone: baseMatches && !hasToneMarksOrNumbers(trimmed),
  };
}

export function checkHanziChoiceAnswer(
  question: HanziChoiceQuestion,
  userAnswer: string
): boolean {
  return userAnswer.trim().toUpperCase() === question.correctAnswer;
}

export function checkFillBlankExerciseAnswer(
  question: FillBlankExerciseQuestion,
  userAnswer: string
): boolean {
  return userAnswer.trim().toUpperCase() === question.correctAnswer;
}

export function normalizeChineseText(input: string): string {
  return input
    .trim()
    .replace(/[\s/／，,。.！？!?、；;：:"“”'‘’（）()「」『』]/g, "");
}

export function checkSentenceOrderAnswer(
  question: SentenceOrderQuestion,
  userAnswer: string
): boolean {
  const normalizedInput = normalizeChineseText(userAnswer);
  if (!normalizedInput) return false;
  const candidates = [
    question.correctSentence,
    ...(question.acceptedSentences ?? []),
  ];
  return candidates.some(
    (candidate) => normalizeChineseText(candidate) === normalizedInput
  );
}

export function checkViToZhAnswer(
  question: ViToZhTranslationQuestion,
  userAnswer: string
): boolean {
  const normalizedInput = normalizeChineseText(userAnswer);
  if (!normalizedInput) return false;
  const candidates = [
    question.correctChinese,
    ...(question.acceptedAnswers ?? []),
  ];
  return candidates.some(
    (candidate) => normalizeChineseText(candidate) === normalizedInput
  );
}

function normalizeVietnameseForCheck(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"“”'‘’（）()/\-—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkZhToViAnswer(
  question: ZhToViTranslationQuestion,
  userAnswer: string
): boolean {
  const normalizedUser = normalizeVietnameseForCheck(userAnswer);
  if (!normalizedUser) return false;

  const exactCandidates = [
    question.sampleVietnamese,
    ...(question.acceptedAnswers ?? []),
  ];
  if (
    exactCandidates.some(
      (candidate) => normalizeVietnameseForCheck(candidate) === normalizedUser
    )
  ) {
    return true;
  }

  const foldedUser = normalizeSearchText(normalizedUser);
  return question.keywordGroups.every((group) =>
    group.some((keyword) => {
      const normKey = normalizeVietnameseForCheck(keyword);
      const foldedKey = normalizeSearchText(normKey);
      return (
        normalizedUser.includes(normKey) ||
        (foldedKey.length >= 2 && foldedUser.includes(foldedKey))
      );
    })
  );
}

export function checkReadingQuestionAnswer(
  question: ReadingComprehensionQuestion,
  userAnswer: string
): boolean {
  return userAnswer.trim().toUpperCase() === question.correctAnswer;
}

export interface ExercisePartBreakdown {
  key: "part1" | "part2" | "part3" | "part4" | "part5";
  label: string;
  correct: number;
  total: number;
}

export interface GradedExerciseResult {
  totalCorrect: number;
  totalQuestions: number;
  percentage: number;
  score10: number;
  itemResults: Record<string, boolean>;
  missingToneIds: Record<string, boolean>;
  parts: ExercisePartBreakdown[];
}

export function countExerciseQuestions(set: LessonExerciseSet): number {
  return (
    set.part1WritePinyin.length +
    set.part1ChooseHanzi.length +
    set.part2FillBlank.length +
    set.part3SentenceOrder.length +
    set.part4ViToZh.length +
    set.part4ZhToVi.length +
    set.part5Questions.length
  );
}

export function gradeLessonExerciseSet(
  set: LessonExerciseSet,
  answers: Record<string, string>,
  manualOverrides: Record<string, boolean> = {}
): GradedExerciseResult {
  const itemResults: Record<string, boolean> = {};
  const missingToneIds: Record<string, boolean> = {};

  let p1Correct = 0;
  for (const q of set.part1WritePinyin) {
    const res = checkPinyinWriteAnswer(q, answers[q.id] ?? "");
    itemResults[q.id] = res.isCorrect;
    if (res.missingTone) missingToneIds[q.id] = true;
    if (res.isCorrect) p1Correct += 1;
  }
  for (const q of set.part1ChooseHanzi) {
    const ok = checkHanziChoiceAnswer(q, answers[q.id] ?? "");
    itemResults[q.id] = ok;
    if (ok) p1Correct += 1;
  }

  let p2Correct = 0;
  for (const q of set.part2FillBlank) {
    const ok = checkFillBlankExerciseAnswer(q, answers[q.id] ?? "");
    itemResults[q.id] = ok;
    if (ok) p2Correct += 1;
  }

  let p3Correct = 0;
  for (const q of set.part3SentenceOrder) {
    const ok = checkSentenceOrderAnswer(q, answers[q.id] ?? "");
    itemResults[q.id] = ok;
    if (ok) p3Correct += 1;
  }

  let p4Correct = 0;
  for (const q of set.part4ViToZh) {
    const autoOk = checkViToZhAnswer(q, answers[q.id] ?? "");
    const ok = q.id in manualOverrides ? manualOverrides[q.id] : autoOk;
    itemResults[q.id] = ok;
    if (ok) p4Correct += 1;
  }
  for (const q of set.part4ZhToVi) {
    const autoOk = checkZhToViAnswer(q, answers[q.id] ?? "");
    const ok = q.id in manualOverrides ? manualOverrides[q.id] : autoOk;
    itemResults[q.id] = ok;
    if (ok) p4Correct += 1;
  }

  let p5Correct = 0;
  for (const q of set.part5Questions) {
    const ok = checkReadingQuestionAnswer(q, answers[q.id] ?? "");
    itemResults[q.id] = ok;
    if (ok) p5Correct += 1;
  }

  const parts: ExercisePartBreakdown[] = [
    {
      key: "part1",
      label: "Dạng 1 · Từ vựng & Pinyin",
      correct: p1Correct,
      total: set.part1WritePinyin.length + set.part1ChooseHanzi.length,
    },
    {
      key: "part2",
      label: "Dạng 2 · Điền vào chỗ trống",
      correct: p2Correct,
      total: set.part2FillBlank.length,
    },
    {
      key: "part3",
      label: "Dạng 3 · Sắp xếp câu",
      correct: p3Correct,
      total: set.part3SentenceOrder.length,
    },
    {
      key: "part4",
      label: "Dạng 4 · Dịch thuật",
      correct: p4Correct,
      total: set.part4ViToZh.length + set.part4ZhToVi.length,
    },
    {
      key: "part5",
      label: "Dạng 5 · Đọc hiểu",
      correct: p5Correct,
      total: set.part5Questions.length,
    },
  ];

  const totalQuestions = countExerciseQuestions(set);
  const totalCorrect =
    p1Correct + p2Correct + p3Correct + p4Correct + p5Correct;
  const percentage =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const score10 =
    totalQuestions > 0
      ? Math.round((totalCorrect / totalQuestions) * 100) / 10
      : 0;

  return {
    totalCorrect,
    totalQuestions,
    percentage,
    score10,
    itemResults,
    missingToneIds,
    parts,
  };
}

export function recordExerciseResult(
  progress: UserProgress,
  lessonId: string,
  score: number,
  durationSeconds: number,
  reviewedCount: number,
  now = new Date()
): UserProgress {
  const prevExercises = progress.exercises ?? {};
  const prev = prevExercises[lessonId];
  const passed = score >= QUIZ_PASS_SCORE;
  const nowIso = now.toISOString();

  const updatedExercise = {
    lessonId,
    bestScore: prev ? Math.max(prev.bestScore, score) : score,
    lastScore: score,
    attempts: (prev?.attempts ?? 0) + 1,
    completed: Boolean(prev?.completed) || passed,
    lastAttemptAt: nowIso,
  };

  const safeDuration = Math.max(1, Math.round(durationSeconds));
  const session = {
    id: `session-exercises-${now.getTime()}`,
    date: toLocalDateKey(now),
    durationSeconds: safeDuration,
    learnedCount: 0,
    reviewedCount,
    activityType: "exercises" as const,
  };

  return {
    ...progress,
    exercises: {
      ...prevExercises,
      [lessonId]: updatedExercise,
    },
    sessions: [session, ...progress.sessions].slice(0, 100),
    totalStudySeconds: progress.totalStudySeconds + safeDuration,
    updatedAt: nowIso,
  };
}
