export type RecallRating = "again" | "known";

export type SrsRating = "again" | "hard" | "good" | "easy";

export type VocabularyStatus = "new" | "learning" | "known";

export interface VocabularyProgress {
  vocabularyId: string;
  status: VocabularyStatus;
  correctCount: number;
  incorrectCount: number;
  knownStreak: number;
  bookmarked?: boolean;
  mastered?: boolean;
  lastReviewedAt?: string;
  nextReviewAt?: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestScore?: number;
  attempts: number;
  completedAt?: string;
  lastAttemptAt?: string;
}

export interface ExerciseProgress {
  lessonId: string;
  bestScore: number;
  lastScore: number;
  attempts: number;
  completed: boolean;
  lastAttemptAt: string;
}

export interface StudySession {
  id: string;
  date: string;
  durationSeconds: number;
  learnedCount: number;
  reviewedCount: number;
  activityType?: "flashcards" | "quiz" | "review" | "vocabulary" | "exercises" | "speaking";
}

export type GameModeKey =
  | "speed_sprint"
  | "audio_dash"
  | "pair_match"
  | "hanzi_meaning";

export interface GameBestRecord {
  bestScore: number;
  maxCombo: number;
  bestTimeSeconds?: number;
  gamesPlayed: number;
  lastPlayedAt: string;
}

export interface UserProgress {
  vocabulary: Record<string, VocabularyProgress>;
  lessons: Record<string, LessonProgress>;
  exercises?: Record<string, ExerciseProgress>;
  gameStats?: Partial<Record<GameModeKey, GameBestRecord>>;
  sessions: StudySession[];
  totalStudySeconds: number;
  updatedAt: string;
}
