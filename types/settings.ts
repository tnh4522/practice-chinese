import type { UserProgress } from "./progress";

export type AudioMode = "mp3" | "tts" | "auto";
export type TaiwanNeuralVoiceId =
  | "zh-TW-HsiaoChenNeural"
  | "zh-TW-HsiaoYuNeural"
  | "zh-TW-YunJheNeural";
export type ThemeMode = "light" | "dark" | "system";
export type ChineseFontId =
  | "noto-sans"
  | "noto-serif"
  | "wenkai"
  | "cactus-serif"
  | "chocolate-sans";

export interface ChineseFontOption {
  id: ChineseFontId;
  name: string;
  shortLabel: string;
  styleTag: string;
  description: string;
  sample: string;
  fontFamily: string;
}

export interface UserSettings {
  audioEnabled: boolean;
  preferredAudioMode: AudioMode;
  neuralVoice?: TaiwanNeuralVoiceId;
  speechRate: number;
  showPinyin: boolean;
  dailyGoalMinutes: number;
  theme: ThemeMode;
  chineseFont: ChineseFontId;
}

export interface HanziPathBackup {
  app: "HanziPath";
  schemaVersion: number;
  exportedAt: string;
  progress: UserProgress;
  settings: UserSettings;
}
