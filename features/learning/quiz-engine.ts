import { QUIZ_PASS_SCORE } from "@/lib/constants";
import { toLocalDateKey } from "@/lib/date";
import { normalizeSearchText } from "@/lib/utils";
import type { QuizQuestion, UserProgress } from "@/types";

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
