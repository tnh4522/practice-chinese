export type RecallRating = "again" | "known";

export type VocabularyStatus = "new" | "learning" | "known";

export interface VocabularyProgress {
  vocabularyId: string;
  status: VocabularyStatus;
  correctCount: number;
  incorrectCount: number;
  knownStreak: number;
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
  activityType?: "flashcards" | "quiz" | "review" | "vocabulary" | "exercises";
}

export interface UserProgress {
  vocabulary: Record<string, VocabularyProgress>;
  lessons: Record<string, LessonProgress>;
  exercises?: Record<string, ExerciseProgress>;
  sessions: StudySession[];
  totalStudySeconds: number;
  updatedAt: string;
}
