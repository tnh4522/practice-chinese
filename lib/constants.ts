import type { PartOfSpeech, TocflLevel } from "@/types/vocabulary";
import type {
  ChineseFontOption,
  UserProgress,
  UserSettings,
} from "@/types";

export const APP_NAME = "HanziPath";
export const APP_SUBTITLE = "Lộ trình chữ Phồn thể · TOCFL A1–A2";
export const CURRENT_SCHEMA_VERSION = 1;
export const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const QUIZ_PASS_SCORE = 70;

export const PART_OF_SPEECH_LABELS: Record<PartOfSpeech, string> = {
  noun: "Danh từ",
  verb: "Động từ",
  adjective: "Tính từ",
  adverb: "Phó từ",
  pronoun: "Đại từ",
  measure_word: "Lượng từ",
  particle: "Trợ từ",
  other: "Khác / Cụm từ",
};

export const LEVEL_DESCRIPTIONS: Record<
  TocflLevel,
  { title: string; subtitle: string; badge: string }
> = {
  A1: {
    title: "TOCFL Band A · Cấp độ A1 (Nhập môn)",
    subtitle: "Giao tiếp cơ bản hằng ngày theo ngữ cảnh Đài Loan",
    badge: "Nhập môn A1",
  },
  A2: {
    title: "TOCFL Band A · Cấp độ A2 (Cơ bản)",
    subtitle: "Mở rộng sinh hoạt, di chuyển, sức khỏe và câu ghép",
    badge: "Cơ bản A2",
  },
};

export const CHINESE_FONT_OPTIONS: ChineseFontOption[] = [
  {
    id: "noto-sans",
    name: "Noto Sans TC",
    shortLabel: "Hắc thể (Noto Sans)",
    styleTag: "Hắc thể · Hiện đại",
    description: "Nét chữ đều, rõ nét ở mọi kích thước, tối ưu đọc trên màn hình.",
    sample: "歡迎來臺灣學中文",
    fontFamily:
      'var(--font-noto-tc), "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
  },
  {
    id: "noto-serif",
    name: "Noto Serif TC",
    shortLabel: "Minh thể (Noto Serif)",
    styleTag: "Minh thể · Sách giáo khoa",
    description: "Nét thanh nét đậm có chân, chuẩn sách in và bài kiểm tra Đài Loan.",
    sample: "歡迎來臺灣學中文",
    fontFamily: 'var(--font-noto-serif-tc), "Noto Serif TC", "PMingLiU", serif',
  },
  {
    id: "wenkai",
    name: "LXGW WenKai TC",
    shortLabel: "Khải thể Văn Khải",
    styleTag: "Khải thể · Bút viết tay",
    description: "Đường nét mềm mại tự nhiên, dễ phân biệt nét bút và bộ thủ Phồn thể.",
    sample: "歡迎來臺灣學中文",
    fontFamily:
      'var(--font-wenkai-tc), "LXGW WenKai TC", "DFKai-SB", "KaiTi", serif',
  },
  {
    id: "cactus-serif",
    name: "Cactus Classical Serif",
    shortLabel: "Tống cổ điển Đài Loan",
    styleTag: "Tống thể · Cổ điển",
    description: "Phong vị thư tịch Phồn thể Đài Loan truyền thống, nét khắc thanh nhã.",
    sample: "歡迎來臺灣學中文",
    fontFamily:
      'var(--font-cactus-serif), "Cactus Classical Serif", "Noto Serif TC", "PMingLiU", serif',
  },
  {
    id: "chocolate-sans",
    name: "Chocolate Classical Sans",
    shortLabel: "Hắc thể cổ điển",
    styleTag: "Hắc thể · Thoáng nét",
    description: "Không gian chữ rộng rãi kiểu Trung văn cổ điển, dễ nhìn khi ôn thẻ.",
    sample: "歡迎來臺灣學中文",
    fontFamily:
      'var(--font-chocolate-sans), "Chocolate Classical Sans", "Noto Sans TC", sans-serif',
  },
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  audioEnabled: true,
  preferredAudioMode: "auto",
  speechRate: 0.9,
  showPinyin: true,
  dailyGoalMinutes: 15,
  theme: "light",
  chineseFont: "noto-sans",
};

export function createDefaultUserProgress(now = new Date().toISOString()): UserProgress {
  return {
    vocabulary: {},
    lessons: {},
    sessions: [],
    totalStudySeconds: 0,
    updatedAt: now,
  };
}
