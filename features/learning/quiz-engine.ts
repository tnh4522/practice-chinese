import { QUIZ_PASS_SCORE } from "@/lib/constants";
import { toLocalDateKey } from "@/lib/date";
import { normalizeSearchText } from "@/lib/utils";
import type {
  AudioTrackContent,
  LessonDialogue,
  QuizOption,
  QuizQuestion,
  UserProgress,
  VocabularyItem,
} from "@/types";

const TARGET_QUIZ_QUESTION_COUNT = 10;

export function checkQuizAnswer(
  question: QuizQuestion,
  userAnswer: string
): boolean {
  const trimmed = userAnswer.trim();
  if (!trimmed) return false;

  if (question.type === "fill_blank") {
    const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
    const normalizedInput = normalizeSearchText(trimmed);
    return candidates.some(
      (candidate) =>
        candidate === trimmed ||
        normalizeSearchText(candidate) === normalizedInput
    );
  }

  return trimmed === question.correctAnswer;
}

export function calculateQuizScore(
  correctCount: number,
  totalQuestions: number
): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((correctCount / totalQuestions) * 100);
}

export function recordQuizResult(
  progress: UserProgress,
  lessonId: string,
  score: number,
  durationSeconds: number,
  reviewedCount: number,
  now = new Date()
): UserProgress {
  const prevLesson = progress.lessons[lessonId];
  const passed = score >= QUIZ_PASS_SCORE;
  const nowIso = now.toISOString();

  const updatedLesson = {
    lessonId,
    completed: Boolean(prevLesson?.completed) || passed,
    bestScore:
      prevLesson?.bestScore !== undefined
        ? Math.max(prevLesson.bestScore, score)
        : score,
    attempts: (prevLesson?.attempts ?? 0) + 1,
    completedAt:
      prevLesson?.completedAt ?? (passed ? nowIso : undefined),
    lastAttemptAt: nowIso,
  };

  const safeDuration = Math.max(1, Math.round(durationSeconds));
  const session = {
    id: `session-quiz-${now.getTime()}`,
    date: toLocalDateKey(now),
    durationSeconds: safeDuration,
    learnedCount: 0,
    reviewedCount,
    activityType: "quiz" as const,
  };

  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: updatedLesson,
    },
    sessions: [session, ...progress.sessions].slice(0, 100),
    totalStudySeconds: progress.totalStudySeconds + safeDuration,
    updatedAt: nowIso,
  };
}

interface TrackItem {
  id?: string;
  traditional: string;
  simplified?: string;
  pinyin?: string;
  vietnamese: string;
  speaker?: string;
}

function pickTrackOptions(
  items: TrackItem[],
  targetIdx: number,
  mode: "meaning" | "hanzi"
): { options: QuizOption[]; correctAnswer: string } {
  const target = items[targetIdx];
  const others: TrackItem[] = [];
  for (let offset = 1; offset < items.length && others.length < 3; offset += 1) {
    const candidate = items[(targetIdx + offset) % items.length];
    if (
      candidate.traditional !== target.traditional &&
      candidate.vietnamese !== target.vietnamese &&
      !others.some((o) =>
        mode === "meaning"
          ? o.vietnamese === candidate.vietnamese
          : o.traditional === candidate.traditional
      )
    ) {
      others.push(candidate);
    }
  }

  const combined = [target, ...others];
  const shift = targetIdx % combined.length;
  const rotated = [...combined.slice(shift), ...combined.slice(0, shift)];
  const ids = ["a", "b", "c", "d"];

  const options: QuizOption[] = rotated.map((item, idx) => ({
    id: ids[idx] ?? `opt-${idx}`,
    label: mode === "meaning" ? item.vietnamese : item.traditional,
    pinyin: mode === "hanzi" ? item.pinyin : undefined,
  }));

  const correctIndex = rotated.indexOf(target);
  return {
    options,
    correctAnswer: ids[correctIndex] ?? "a",
  };
}

function buildQuestionsFromItems(
  trackId: string,
  trackTitle: string,
  items: TrackItem[],
  kindLabel: string
): QuizQuestion[] {
  if (items.length === 0) return [];
  const result: QuizQuestion[] = [];

  for (let i = 0; i < TARGET_QUIZ_QUESTION_COUNT; i += 1) {
    const itemIndex = i % items.length;
    const item = items[itemIndex];
    const variant = i % 3;

    if (variant === 0) {
      const { options, correctAnswer } = pickTrackOptions(
        items,
        itemIndex,
        "meaning"
      );
      result.push({
        id: `${trackId}-q-${i + 1}`,
        type: "listening",
        prompt: item.speaker
          ? `Nghe câu thoại của ${item.speaker} (${trackTitle}) và chọn nghĩa đúng:`
          : `Nghe phát âm trong ${kindLabel} (${trackTitle}) và chọn nghĩa đúng:`,
        promptSpeechText: item.traditional,
        options,
        correctAnswer,
        explanation: `${item.traditional}${item.pinyin ? ` (${item.pinyin})` : ""} — ${item.vietnamese}`,
        vocabularyId: item.id,
      });
    } else if (variant === 1) {
      const { options } = pickTrackOptions(items, itemIndex, "hanzi");
      const acceptedAnswers = [item.pinyin, item.simplified].filter(
        (v): v is string => Boolean(v && v.trim())
      );
      result.push({
        id: `${trackId}-q-${i + 1}`,
        type: "fill_blank",
        prompt: `Nghe phát âm (${trackTitle}) và gõ lại chữ Hán hoặc Pinyin (${item.vietnamese}):`,
        promptSpeechText: item.traditional,
        options,
        correctAnswer: item.traditional,
        acceptedAnswers,
        explanation: `Đáp án đúng: ${item.traditional}${item.pinyin ? ` (${item.pinyin})` : ""} — ${item.vietnamese}`,
        vocabularyId: item.id,
      });
    } else {
      const { options, correctAnswer } = pickTrackOptions(
        items,
        itemIndex,
        "hanzi"
      );
      result.push({
        id: `${trackId}-q-${i + 1}`,
        type: "listening",
        prompt: `Nghe phát âm (${trackTitle}) và chọn chữ Hán đúng:`,
        promptSpeechText: item.traditional,
        options,
        correctAnswer,
        explanation: `${item.traditional}${item.pinyin ? ` (${item.pinyin})` : ""} có nghĩa là «${item.vietnamese}».`,
        vocabularyId: item.id,
      });
    }
  }

  return result;
}

export function buildComprehensiveQuestions(params: {
  lessonId?: string;
  fallbackQuestions: QuizQuestion[];
  lessonVocab?: VocabularyItem[];
  dialogues?: LessonDialogue[];
  targetCount?: number;
}): QuizQuestion[] {
  const {
    lessonId = "lesson",
    fallbackQuestions,
    lessonVocab = [],
    dialogues = [],
    targetCount = TARGET_QUIZ_QUESTION_COUNT,
  } = params;

  if (fallbackQuestions.length >= targetCount) {
    return fallbackQuestions;
  }

  const pool: TrackItem[] = [
    ...lessonVocab.map((v) => ({
      id: v.id,
      traditional: v.traditional,
      pinyin: v.pinyin,
      vietnamese: v.vietnamese,
    })),
    ...dialogues.flatMap((d) =>
      d.lines.map((line) => ({
        speaker: line.speaker,
        traditional: line.traditional,
        pinyin: line.pinyin,
        vietnamese: line.vietnamese,
      }))
    ),
  ];

  if (pool.length < 2) {
    return fallbackQuestions;
  }

  const existingPrompts = new Set(fallbackQuestions.map((q) => q.prompt));
  const existingSpeech = new Set(
    fallbackQuestions
      .map((q) => q.promptSpeechText)
      .filter((v): v is string => Boolean(v))
  );

  // Prioritize items not already tested by speech in fallbackQuestions
  const orderedPool = [
    ...pool.filter((item) => !existingSpeech.has(item.traditional)),
    ...pool.filter((item) => existingSpeech.has(item.traditional)),
  ];

  const extraQuestions: QuizQuestion[] = [];
  const needed = targetCount - fallbackQuestions.length;

  for (let i = 0; i < needed; i += 1) {
    const itemIndex = i % orderedPool.length;
    const item = orderedPool[itemIndex];
    const isTyping = i % 2 === 1;

    if (isTyping) {
      const { options } = pickTrackOptions(orderedPool, itemIndex, "hanzi");
      const acceptedAnswers = [item.pinyin, item.simplified].filter(
        (v): v is string => Boolean(v && v.trim())
      );
      extraQuestions.push({
        id: `${lessonId}-extra-q-${i + 1}`,
        type: "fill_blank",
        prompt: `Nghe và gõ lại đáp án tiếng Trung hoặc Pinyin («${item.vietnamese}»):`,
        promptSpeechText: item.traditional,
        options,
        correctAnswer: item.traditional,
        acceptedAnswers,
        explanation: `Đáp án đúng: ${item.traditional}${item.pinyin ? ` (${item.pinyin})` : ""} — ${item.vietnamese}`,
        vocabularyId: item.id,
      });
    } else {
      const { options, correctAnswer } = pickTrackOptions(
        orderedPool,
        itemIndex,
        i % 4 === 0 ? "meaning" : "hanzi"
      );
      const prompt =
        i % 4 === 0
          ? `Nghe phát âm và chọn nghĩa tiếng Việt đúng:`
          : `Nghe phát âm và chọn chữ Hán đúng («${item.vietnamese}»):`;

      extraQuestions.push({
        id: `${lessonId}-extra-q-${i + 1}`,
        type: "listening",
        prompt: existingPrompts.has(prompt)
          ? `${prompt} (#${i + 1})`
          : prompt,
        promptSpeechText: item.traditional,
        options,
        correctAnswer,
        explanation: `${item.traditional}${item.pinyin ? ` (${item.pinyin})` : ""} — ${item.vietnamese}`,
        vocabularyId: item.id,
      });
    }
  }

  return [...fallbackQuestions, ...extraQuestions];
}

export function buildQuestionsForTrack(params: {
  trackId: string;
  trackTitle: string;
  isDefaultTrack: boolean;
  matchingDialogue?: LessonDialogue;
  trackContent?: AudioTrackContent;
  fallbackQuestions: QuizQuestion[];
  lessonId?: string;
  lessonVocab?: VocabularyItem[];
  dialogues?: LessonDialogue[];
}): { questions: QuizQuestion[]; isTrackSpecific: boolean } {
  const {
    trackId,
    trackTitle,
    isDefaultTrack,
    matchingDialogue,
    trackContent,
    fallbackQuestions,
    lessonId,
    lessonVocab,
    dialogues,
  } = params;

  const comprehensive = buildComprehensiveQuestions({
    lessonId,
    fallbackQuestions,
    lessonVocab,
    dialogues,
  });

  if (isDefaultTrack) {
    return { questions: comprehensive, isTrackSpecific: false };
  }

  if (matchingDialogue && matchingDialogue.lines.length >= 2) {
    const items: TrackItem[] = matchingDialogue.lines.map((line) => ({
      speaker: line.speaker,
      traditional: line.traditional,
      pinyin: line.pinyin,
      vietnamese: line.vietnamese,
    }));
    return {
      questions: buildQuestionsFromItems(trackId, trackTitle, items, "hội thoại"),
      isTrackSpecific: true,
    };
  }

  if (trackContent?.vocabulary && trackContent.vocabulary.length >= 2) {
    const items: TrackItem[] = trackContent.vocabulary.map((entry) => ({
      traditional: entry.traditional,
      pinyin: entry.pinyin,
      vietnamese: entry.vietnamese,
    }));
    return {
      questions: buildQuestionsFromItems(trackId, trackTitle, items, "từ vựng"),
      isTrackSpecific: true,
    };
  }

  if (trackContent?.grammarGroups) {
    const examples = trackContent.grammarGroups.flatMap((g) => g.examples);
    if (examples.length >= 2) {
      const items: TrackItem[] = examples.map((ex) => ({
        traditional: ex.traditional,
        pinyin: ex.pinyin,
        vietnamese: ex.vietnamese,
      }));
      return {
        questions: buildQuestionsFromItems(trackId, trackTitle, items, "ngữ pháp"),
        isTrackSpecific: true,
      };
    }
  }

  return { questions: comprehensive, isTrackSpecific: false };
}
