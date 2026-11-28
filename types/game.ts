export type QuizGameMode =
  | "speed_sprint"
  | "audio_dash"
  | "pair_match"
  | "hanzi_meaning";

export type GameScope = "ALL" | "A1" | "A2" | string;

export type SprintDirection = "mixed" | "zh-to-vi" | "vi-to-zh" | "zh-to-pinyin";

export interface GameOption {
  id: string;
  label: string;
  subLabel?: string;
  isHanzi?: boolean;
}

export interface GameQuestion {
  id: string;
  vocabularyId: string;
  prompt: string;
  promptSubLabel?: string;
  promptIsHanzi: boolean;
  speechText: string;
  promptAudioSrc?: string;
  meaningVi: string;
  pinyin: string;
  traditional: string;
  options: GameOption[];
  correctOptionId: string;
}

export interface PairMatchCard {
  id: string;
  pairId: string;
  vocabularyId: string;
  text: string;
  subText?: string;
  kind: "hanzi" | "meaning";
  speechText: string;
  audioSrc?: string;
}
