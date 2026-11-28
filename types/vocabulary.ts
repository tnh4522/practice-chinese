export type TocflLevel = "A1" | "A2";

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "pronoun"
  | "measure_word"
  | "particle"
  | "other";

export interface Topic {
  id: string;
  name: string;
  traditionalName: string;
  level: TocflLevel;
  description: string;
  order: number;
}

export interface VocabularyExample {
  traditional: string;
  pinyin: string;
  vietnamese: string;
  audioSrc?: string;
}

export interface VocabularyItem {
  id: string;
  traditional: string;
  pinyin: string;
  vietnamese: string;
  partOfSpeech: PartOfSpeech;
  level: TocflLevel;
  topicId: string;
  examples: VocabularyExample[];
  audioSrc?: string;
  taiwanNote?: string;
  tags: string[];
}
