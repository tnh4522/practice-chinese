import type { TocflLevel } from "./vocabulary";

export type QuestionType =
  | "multiple_choice"
  | "translation"
  | "fill_blank"
  | "listening";

export interface QuizOption {
  id: string;
  label: string;
  pinyin?: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  promptTraditional?: string;
  promptPinyin?: string;
  promptAudioSrc?: string;
  promptSpeechText?: string;
  options?: QuizOption[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  vocabularyId?: string;
}

export interface Quiz {
  id: string;
  title: string;
  level: TocflLevel;
  lessonId: string;
  questions: QuizQuestion[];
}
