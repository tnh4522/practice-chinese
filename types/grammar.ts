import type { TocflLevel } from "./vocabulary";

export interface GrammarExample {
  traditional: string;
  pinyin: string;
  vietnamese: string;
  audioSrc?: string;
}

export interface GrammarItem {
  id: string;
  title: string;
  level: TocflLevel;
  explanation: string;
  pattern: string;
  examples: GrammarExample[];
  notes?: string[];
  lessonIds?: string[];
}
