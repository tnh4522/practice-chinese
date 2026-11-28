import type { TocflLevel } from "./vocabulary";

export type AudioTrackCategory =
  | "dialogue"
  | "vocabulary"
  | "grammar"
  | "exercise";

export interface AudioTrackVocabularyEntry {
  number: number;
  traditional: string;
  pinyin: string;
  partOfSpeech?: string;
  vietnamese: string;
}

export interface AudioTrackGrammarExample {
  traditional: string;
  pinyin: string;
  vietnamese: string;
}

export interface AudioTrackGrammarGroup {
  heading?: string;
  examples: AudioTrackGrammarExample[];
}

export interface AudioTrackContent {
  trackId: string;
  lessonId: string;
  category: Exclude<AudioTrackCategory, "dialogue">;
  title: string;
  summary?: string;
  vocabulary?: AudioTrackVocabularyEntry[];
  grammarGroups?: AudioTrackGrammarGroup[];
}

export interface AudioTrack {
  id: string;
  title: string;
  description: string;
  src: string;
  category?: AudioTrackCategory;
  durationHint?: string;
}

export interface DialogueLine {
  speaker: string;
  traditional: string;
  pinyin: string;
  vietnamese: string;
}

export interface LessonDialogue {
  id: string;
  title: string;
  audioSrc?: string;
  lines: DialogueLine[];
}

export interface Lesson {
  id: string;
  title: string;
  traditionalTitle: string;
  description: string;
  level: TocflLevel;
  topicId: string;
  objectives: string[];
  vocabularyIds: string[];
  grammarIds: string[];
  quizIds: string[];
  dialogues?: LessonDialogue[];
  audioTracks?: AudioTrack[];
  estimatedMinutes: number;
  order: number;
}
