"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CHINESE_FONT_OPTIONS,
  DEFAULT_USER_SETTINGS,
  createDefaultUserProgress,
} from "@/lib/constants";
import { toLocalDateKey } from "@/lib/date";
import {
  clearUserProgress,
  isStorageAvailable,
  loadUserProgress,
  loadUserSettings,
  saveUserProgress,
  saveUserSettings,
} from "@/features/storage/storage-service";
import {
  applyRecallRating,
  applySrsRating,
  markVocabularyMastered,
  setManualVocabularyStatus,
  toggleVocabularyBookmark,
} from "@/features/learning/review-engine";
import { recordQuizResult } from "@/features/learning/quiz-engine";
import { recordExerciseResult } from "@/features/learning/exercise-engine";
import { recordGameResult } from "@/features/learning/game-engine";
import {
  aggregateProgress,
  type ProgressSummary,
} from "@/features/progress/progress-service";
import {
  mergeUserProgress,
  type ImportMode,
} from "@/features/backup/import-data";
import type {
  ChineseFontId,
  GameModeKey,
  HanziPathBackup,
  RecallRating,
  SrsRating,
  StudySession,
  ThemeMode,
  UserProgress,
  UserSettings,
  VocabularyStatus,
} from "@/types";

interface ProgressContextValue {
  progress: UserProgress;
  settings: UserSettings;
  summary: ProgressSummary;
  now: Date;
  isHydrated: boolean;
  storageAvailable: boolean;
  storageError: string | null;
  rateVocabulary: (vocabularyId: string, rating: RecallRating) => void;
  rateVocabularySrs: (vocabularyId: string, rating: SrsRating) => void;
  masterVocabulary: (vocabularyId: string) => void;
  toggleBookmarkVocabulary: (vocabularyId: string) => void;
  setVocabularyStatus: (vocabularyId: string, status: VocabularyStatus) => void;
  recordStudySession: (
    params: Omit<StudySession, "id" | "date"> & { date?: string }
  ) => void;
  completeQuiz: (
    lessonId: string,
    score: number,
    durationSeconds: number,
    reviewedCount: number
  ) => void;
  completeExercise: (
    lessonId: string,
    score: number,
    durationSeconds: number,
    reviewedCount: number
  ) => void;
  completeGame: (
    mode: GameModeKey,
    params: {
      score: number;
      maxCombo: number;
      durationSeconds: number;
      reviewedCount: number;
      completedRound?: boolean;
    }
  ) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  restoreBackup: (backup: HanziPathBackup, mode: ImportMode) => boolean;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const root = document.documentElement;
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolvedDark = theme === "dark" || (theme === "system" && prefersDark);
  root.classList.toggle("dark", resolvedDark);
  root.dataset.theme = resolvedDark ? "dark" : "light";
}

function applyChineseFontToDocument(font: ChineseFontId): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.zhFont = font;
  const matched =
    CHINESE_FONT_OPTIONS.find((item) => item.id === font) ??
    CHINESE_FONT_OPTIONS[0];
  root.style.setProperty("--font-cjk-active", matched.fontFamily);
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() =>
    createDefaultUserProgress("1970-01-01T00:00:00.000Z")
  );
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [nowIso, setNowIso] = useState("1970-01-01T00:00:00.000Z");
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const available = isStorageAvailable();
      setStorageAvailable(available);
      const loadedProgress = loadUserProgress();
      const loadedSettings = loadUserSettings();
      setProgress(loadedProgress);
      setSettings(loadedSettings);
      setNowIso(new Date().toISOString());
      applyThemeToDocument(loadedSettings.theme);
      applyChineseFontToDocument(loadedSettings.chineseFont);
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    applyThemeToDocument(settings.theme);

    if (settings.theme !== "system" || typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeToDocument("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [settings.theme, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    applyChineseFontToDocument(settings.chineseFont);
  }, [settings.chineseFont, isHydrated]);

  const persistProgress = useCallback((next: UserProgress) => {
    const res = saveUserProgress(next);
    setStorageError(res.ok ? null : (res.error ?? "Không thể lưu tiến độ."));
    return res.ok;
  }, []);

  const rateVocabulary = useCallback(
    (vocabularyId: string, rating: RecallRating) => {
      setProgress((prev) => {
        const now = new Date();
        const updatedVocab = applyRecallRating(
          prev.vocabulary[vocabularyId],
          vocabularyId,
          rating,
          now
        );
        const next: UserProgress = {
          ...prev,
          vocabulary: {
            ...prev.vocabulary,
            [vocabularyId]: updatedVocab,
          },
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const rateVocabularySrs = useCallback(
    (vocabularyId: string, rating: SrsRating) => {
      setProgress((prev) => {
        const now = new Date();
        const updatedVocab = applySrsRating(
          prev.vocabulary[vocabularyId],
          vocabularyId,
          rating,
          now
        );
        const next: UserProgress = {
          ...prev,
          vocabulary: {
            ...prev.vocabulary,
            [vocabularyId]: updatedVocab,
          },
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const masterVocabulary = useCallback(
    (vocabularyId: string) => {
      setProgress((prev) => {
        const now = new Date();
        const updatedVocab = markVocabularyMastered(
          prev.vocabulary[vocabularyId],
          vocabularyId,
          now
        );
        const next: UserProgress = {
          ...prev,
          vocabulary: {
            ...prev.vocabulary,
            [vocabularyId]: updatedVocab,
          },
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const toggleBookmarkVocabulary = useCallback(
    (vocabularyId: string) => {
      setProgress((prev) => {
        const now = new Date();
        const updatedVocab = toggleVocabularyBookmark(
          prev.vocabulary[vocabularyId],
          vocabularyId
        );
        const next: UserProgress = {
          ...prev,
          vocabulary: {
            ...prev.vocabulary,
            [vocabularyId]: updatedVocab,
          },
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const setVocabularyStatus = useCallback(
    (vocabularyId: string, status: VocabularyStatus) => {
      setProgress((prev) => {
        const now = new Date();
        const updatedEntry = setManualVocabularyStatus(
          prev.vocabulary[vocabularyId],
          vocabularyId,
          status,
          now
        );
        const next: UserProgress = {
          ...prev,
          vocabulary: {
            ...prev.vocabulary,
            [vocabularyId]: updatedEntry,
          },
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const recordStudySession = useCallback(
    (params: Omit<StudySession, "id" | "date"> & { date?: string }) => {
      setProgress((prev) => {
        const now = new Date();
        const safeDuration = Math.max(1, Math.round(params.durationSeconds));
        const session: StudySession = {
          id: `session-${now.getTime()}`,
          date: params.date ?? toLocalDateKey(now),
          durationSeconds: safeDuration,
          learnedCount: params.learnedCount,
          reviewedCount: params.reviewedCount,
          activityType: params.activityType,
        };
        const next: UserProgress = {
          ...prev,
          sessions: [session, ...prev.sessions].slice(0, 100),
          totalStudySeconds: prev.totalStudySeconds + safeDuration,
          updatedAt: now.toISOString(),
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const completeQuiz = useCallback(
    (
      lessonId: string,
      score: number,
      durationSeconds: number,
      reviewedCount: number
    ) => {
      setProgress((prev) => {
        const next = recordQuizResult(
          prev,
          lessonId,
          score,
          durationSeconds,
          reviewedCount,
          new Date()
        );
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const completeExercise = useCallback(
    (
      lessonId: string,
      score: number,
      durationSeconds: number,
      reviewedCount: number
    ) => {
      setProgress((prev) => {
        const next = recordExerciseResult(
          prev,
          lessonId,
          score,
          durationSeconds,
          reviewedCount,
          new Date()
        );
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const completeGame = useCallback(
    (
      mode: GameModeKey,
      params: {
        score: number;
        maxCombo: number;
        durationSeconds: number;
        reviewedCount: number;
        completedRound?: boolean;
      }
    ) => {
      setProgress((prev) => {
        const next = recordGameResult(prev, mode, params, new Date());
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next: UserSettings = { ...prev, ...partial };
      const res = saveUserSettings(next);
      setStorageError(res.ok ? null : (res.error ?? "Không thể lưu cài đặt."));
      return next;
    });
  }, []);

  const restoreBackup = useCallback(
    (backup: HanziPathBackup, mode: ImportMode): boolean => {
      let success = true;
      setProgress((current) => {
        const nextProgress =
          mode === "merge"
            ? mergeUserProgress(current, backup.progress)
            : backup.progress;
        const pRes = saveUserProgress(nextProgress);
        if (!pRes.ok) {
          success = false;
          setStorageError(pRes.error ?? "Không thể ghi tiến độ sao lưu.");
          return current;
        }
        setStorageError(null);
        return nextProgress;
      });

      if (mode === "replace") {
        setSettings(() => {
          const sRes = saveUserSettings(backup.settings);
          if (!sRes.ok) {
            success = false;
            setStorageError(sRes.error ?? "Không thể ghi cài đặt sao lưu.");
          }
          return backup.settings;
        });
      }

      return success;
    },
    []
  );

  const resetProgress = useCallback(() => {
    const fresh = createDefaultUserProgress();
    const res = clearUserProgress();
    setStorageError(res.ok ? null : (res.error ?? "Không thể đặt lại tiến độ."));
    setProgress(fresh);
  }, []);

  const nowDate = useMemo(() => new Date(nowIso), [nowIso]);
  const summary = useMemo(
    () => aggregateProgress(progress, nowDate),
    [progress, nowDate]
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      settings,
      summary,
      now: nowDate,
      isHydrated,
      storageAvailable,
      storageError,
      rateVocabulary,
      rateVocabularySrs,
      masterVocabulary,
      toggleBookmarkVocabulary,
      setVocabularyStatus,
      recordStudySession,
      completeQuiz,
      completeExercise,
      completeGame,
      updateSettings,
      restoreBackup,
      resetProgress,
    }),
    [
      progress,
      settings,
      summary,
      nowDate,
      isHydrated,
      storageAvailable,
      storageError,
      rateVocabulary,
      rateVocabularySrs,
      masterVocabulary,
      toggleBookmarkVocabulary,
      setVocabularyStatus,
      recordStudySession,
      completeQuiz,
      completeExercise,
      completeGame,
      updateSettings,
      restoreBackup,
      resetProgress,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress phải được sử dụng bên trong ProgressProvider.");
  }
  return ctx;
}
