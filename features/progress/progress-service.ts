import { ALL_LESSONS, ALL_VOCABULARY } from "@/data";
import { toLocalDateKey } from "@/lib/date";
import type { Lesson, StudySession, TocflLevel, UserProgress } from "@/types";
import { getDueVocabularyIds } from "@/features/learning/review-engine";

export interface LevelProgressStats {
  level: TocflLevel;
  totalVocabulary: number;
  learnedVocabulary: number;
  knownVocabulary: number;
  learningVocabulary: number;
  totalLessons: number;
  completedLessons: number;
  percent: number;
}

export interface ProgressSummary {
  totalVocabulary: number;
  learnedVocabulary: number;
  knownVocabulary: number;
  learningVocabulary: number;
  dueVocabularyCount: number;
  dueVocabularyIds: string[];
  totalLessons: number;
  completedLessons: number;
  totalStudySeconds: number;
  todayStudySeconds: number;
  recentSessions: StudySession[];
  levelStats: Record<TocflLevel, LevelProgressStats>;
  recommendedLesson: Lesson;
}

function buildLevelStats(
  level: TocflLevel,
  progress: UserProgress
): LevelProgressStats {
  const vocabItems = ALL_VOCABULARY.filter((v) => v.level === level);
  const lessonItems = ALL_LESSONS.filter((l) => l.level === level);

  let knownVocabulary = 0;
  let learningVocabulary = 0;
  for (const item of vocabItems) {
    const status = progress.vocabulary[item.id]?.status;
    if (status === "known") knownVocabulary += 1;
    else if (status === "learning") learningVocabulary += 1;
  }

  const learnedVocabulary = knownVocabulary + learningVocabulary;
  const completedLessons = lessonItems.filter(
    (lesson) => progress.lessons[lesson.id]?.completed
  ).length;

  const percent =
    vocabItems.length > 0
      ? Math.round((knownVocabulary / vocabItems.length) * 100)
      : 0;

  return {
    level,
    totalVocabulary: vocabItems.length,
    learnedVocabulary,
    knownVocabulary,
    learningVocabulary,
    totalLessons: lessonItems.length,
    completedLessons,
    percent,
  };
}

export function aggregateProgress(
  progress: UserProgress,
  now = new Date()
): ProgressSummary {
  const a1 = buildLevelStats("A1", progress);
  const a2 = buildLevelStats("A2", progress);

  const allVocabIds = ALL_VOCABULARY.map((v) => v.id);
  const dueVocabularyIds = getDueVocabularyIds(progress, allVocabIds, now);

  const todayKey = toLocalDateKey(now);
  const todayStudySeconds = progress.sessions
    .filter((session) => session.date === todayKey)
    .reduce((sum, session) => sum + session.durationSeconds, 0);

  const orderedLessons = [...ALL_LESSONS].sort((a, b) => a.order - b.order);
  const recommendedLesson =
    orderedLessons.find((lesson) => !progress.lessons[lesson.id]?.completed) ??
    orderedLessons[0];

  const recentSessions = [...progress.sessions].slice(0, 10);

  return {
    totalVocabulary: a1.totalVocabulary + a2.totalVocabulary,
    learnedVocabulary: a1.learnedVocabulary + a2.learnedVocabulary,
    knownVocabulary: a1.knownVocabulary + a2.knownVocabulary,
    learningVocabulary: a1.learningVocabulary + a2.learningVocabulary,
    dueVocabularyCount: dueVocabularyIds.length,
    dueVocabularyIds,
    totalLessons: a1.totalLessons + a2.totalLessons,
    completedLessons: a1.completedLessons + a2.completedLessons,
    totalStudySeconds: progress.totalStudySeconds,
    todayStudySeconds,
    recentSessions,
    levelStats: { A1: a1, A2: a2 },
    recommendedLesson,
  };
}
