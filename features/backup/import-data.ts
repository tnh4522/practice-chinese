import { MAX_BACKUP_FILE_BYTES } from "@/lib/constants";
import { BackupValidationError, migrateBackup } from "@/features/storage/migrations";
import type {
  ExerciseProgress,
  GameBestRecord,
  GameModeKey,
  HanziPathBackup,
  LessonProgress,
  UserProgress,
  VocabularyProgress,
} from "@/types";

export type ImportMode = "replace" | "merge";

export interface BackupPreview {
  backup: HanziPathBackup;
  vocabularyCount: number;
  knownCount: number;
  completedLessonsCount: number;
  sessionsCount: number;
  totalStudySeconds: number;
}

export function parseAndValidateBackup(
  rawText: string,
  fileSizeBytes = rawText.length
): BackupPreview {
  if (fileSizeBytes > MAX_BACKUP_FILE_BYTES) {
    throw new BackupValidationError(
      "Tệp sao lưu vượt quá kích thước tối đa 2 MB."
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new BackupValidationError(
      "Không thể đọc tệp JSON. Vui lòng kiểm tra tệp có đúng cú pháp JSON hay không."
    );
  }

  const backup = migrateBackup(parsedJson);
  const vocabEntries = Object.values(backup.progress.vocabulary);
  const lessonEntries = Object.values(backup.progress.lessons);

  return {
    backup,
    vocabularyCount: vocabEntries.length,
    knownCount: vocabEntries.filter((v) => v.status === "known").length,
    completedLessonsCount: lessonEntries.filter((l) => l.completed).length,
    sessionsCount: backup.progress.sessions.length,
    totalStudySeconds: backup.progress.totalStudySeconds,
  };
}

const STATUS_RANK: Record<VocabularyProgress["status"], number> = {
  new: 0,
  learning: 1,
  known: 2,
};

function mergeVocabEntry(
  a: VocabularyProgress,
  b: VocabularyProgress
): VocabularyProgress {
  const primary = STATUS_RANK[b.status] > STATUS_RANK[a.status] ? b : a;
  const secondary = primary === b ? a : b;

  return {
    vocabularyId: a.vocabularyId,
    status: primary.status,
    correctCount: Math.max(a.correctCount, b.correctCount),
    incorrectCount: Math.max(a.incorrectCount, b.incorrectCount),
    knownStreak: Math.max(a.knownStreak ?? 0, b.knownStreak ?? 0),
    bookmarked: Boolean(a.bookmarked || b.bookmarked) || undefined,
    mastered: Boolean(a.mastered || b.mastered) || undefined,
    lastReviewedAt:
      (primary.lastReviewedAt ?? "") >= (secondary.lastReviewedAt ?? "")
        ? primary.lastReviewedAt
        : secondary.lastReviewedAt,
    nextReviewAt: primary.nextReviewAt ?? secondary.nextReviewAt,
  };
}

function mergeLessonEntry(
  a: LessonProgress,
  b: LessonProgress
): LessonProgress {
  const bestScore =
    a.bestScore !== undefined && b.bestScore !== undefined
      ? Math.max(a.bestScore, b.bestScore)
      : a.bestScore ?? b.bestScore;

  return {
    lessonId: a.lessonId,
    completed: a.completed || b.completed,
    bestScore,
    attempts: Math.max(a.attempts, b.attempts),
    completedAt: a.completedAt ?? b.completedAt,
    lastAttemptAt:
      (a.lastAttemptAt ?? "") >= (b.lastAttemptAt ?? "")
        ? a.lastAttemptAt
        : b.lastAttemptAt,
  };
}

export function mergeUserProgress(
  current: UserProgress,
  incoming: UserProgress
): UserProgress {
  const mergedVocab: Record<string, VocabularyProgress> = { ...current.vocabulary };
  for (const [id, entry] of Object.entries(incoming.vocabulary)) {
    mergedVocab[id] = mergedVocab[id]
      ? mergeVocabEntry(mergedVocab[id], entry)
      : entry;
  }

  const mergedLessons: Record<string, LessonProgress> = { ...current.lessons };
  for (const [id, entry] of Object.entries(incoming.lessons)) {
    mergedLessons[id] = mergedLessons[id]
      ? mergeLessonEntry(mergedLessons[id], entry)
      : entry;
  }

  const mergedExercises: Record<string, ExerciseProgress> = {
    ...(current.exercises ?? {}),
  };
  for (const [id, entry] of Object.entries(incoming.exercises ?? {})) {
    const existing = mergedExercises[id];
    if (!existing) {
      mergedExercises[id] = entry;
    } else {
      mergedExercises[id] = {
        lessonId: id,
        bestScore: Math.max(existing.bestScore, entry.bestScore),
        lastScore:
          entry.lastAttemptAt >= existing.lastAttemptAt
            ? entry.lastScore
            : existing.lastScore,
        attempts: Math.max(existing.attempts, entry.attempts),
        completed: existing.completed || entry.completed,
        lastAttemptAt:
          entry.lastAttemptAt >= existing.lastAttemptAt
            ? entry.lastAttemptAt
            : existing.lastAttemptAt,
      };
    }
  }

  const sessionMap = new Map(current.sessions.map((s) => [s.id, s]));
  for (const session of incoming.sessions) {
    if (!sessionMap.has(session.id)) {
      sessionMap.set(session.id, session);
    }
  }

  const mergedSessions = Array.from(sessionMap.values())
    .sort((a, b) => (b.date > a.date ? 1 : -1))
    .slice(0, 100);

  const mergedGameStats: Partial<Record<GameModeKey, GameBestRecord>> = {
    ...(current.gameStats ?? {}),
  };
  for (const [key, entry] of Object.entries(incoming.gameStats ?? {})) {
    if (!entry) continue;
    const modeKey = key as GameModeKey;
    const existing = mergedGameStats[modeKey];
    if (!existing) {
      mergedGameStats[modeKey] = entry;
    } else {
      const bestTimeSeconds =
        existing.bestTimeSeconds !== undefined && entry.bestTimeSeconds !== undefined
          ? Math.min(existing.bestTimeSeconds, entry.bestTimeSeconds)
          : existing.bestTimeSeconds ?? entry.bestTimeSeconds;
      mergedGameStats[modeKey] = {
        bestScore: Math.max(existing.bestScore, entry.bestScore),
        maxCombo: Math.max(existing.maxCombo, entry.maxCombo),
        ...(bestTimeSeconds !== undefined ? { bestTimeSeconds } : {}),
        gamesPlayed: Math.max(existing.gamesPlayed, entry.gamesPlayed),
        lastPlayedAt:
          entry.lastPlayedAt >= existing.lastPlayedAt
            ? entry.lastPlayedAt
            : existing.lastPlayedAt,
      };
    }
  }

  return {
    vocabulary: mergedVocab,
    lessons: mergedLessons,
    ...(Object.keys(mergedExercises).length > 0
      ? { exercises: mergedExercises }
      : {}),
    ...(Object.keys(mergedGameStats).length > 0
      ? { gameStats: mergedGameStats }
      : {}),
    sessions: mergedSessions,
    totalStudySeconds: Math.max(
      current.totalStudySeconds,
      incoming.totalStudySeconds
    ),
    updatedAt: new Date().toISOString(),
  };
}
