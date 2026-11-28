import type { TocflLevel } from "./vocabulary";

export interface RubySegment {
  text: string;
  pinyin?: string;
}

export interface ExerciseOption {
  id: "A" | "B" | "C" | "D";
  label: string;
  pinyin?: string;
}

export interface PinyinWriteQuestion {
  id: string;
  traditional: string;
  correctPinyin: string;
  acceptedPinyins?: string[];
  meaning: string;
  explanation: string;
}

export interface HanziChoiceQuestion {
  id: string;
  meaningPrompt: string;
  options: [ExerciseOption, ExerciseOption, ExerciseOption];
  correctAnswer: "A" | "B" | "C";
  explanation: string;
}

export interface FillBlankExerciseQuestion {
  id: string;
  segmentsBefore: RubySegment[];
  segmentsAfter: RubySegment[];
  options: [ExerciseOption, ExerciseOption, ExerciseOption, ExerciseOption];
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
}

export interface SentenceOrderQuestion {
  id: string;
  tokens: RubySegment[];
  correctSentence: string;
  acceptedSentences?: string[];
  pinyin: string;
  vietnamese: string;
  explanation: string;
}

export interface ViToZhTranslationQuestion {
  id: string;
  vietnamese: string;
  correctChinese: string;
  acceptedAnswers?: string[];
  pinyin: string;
  explanation: string;
}

export interface ZhToViTranslationQuestion {
  id: string;
  segments: RubySegment[];
  traditional: string;
  pinyin: string;
  sampleVietnamese: string;
  acceptedAnswers?: string[];
  keywordGroups: string[][];
  explanation: string;
}

export interface ReadingComprehensionQuestion {
  id: string;
  promptSegments: RubySegment[];
  promptTraditional: string;
  promptPinyin: string;
  options: [ExerciseOption, ExerciseOption, ExerciseOption, ExerciseOption];
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
}

export interface LessonExerciseSet {
  id: string;
  lessonId: string;
  lessonNumber: number;
  title: string;
  traditionalTitle: string;
  level: TocflLevel;
  part1WritePinyin: PinyinWriteQuestion[];
  part1ChooseHanzi: HanziChoiceQuestion[];
  part2FillBlank: FillBlankExerciseQuestion[];
  part3SentenceOrder: SentenceOrderQuestion[];
  part4ViToZh: ViToZhTranslationQuestion[];
  part4ZhToVi: ZhToViTranslationQuestion[];
  part5Passage: {
    segments: RubySegment[];
    plainTraditional: string;
    plainPinyin: string;
    vietnameseTranslation: string;
  };
  part5Questions: ReadingComprehensionQuestion[];
}
