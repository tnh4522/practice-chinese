export type SpeechRecognitionLang = "zh-TW" | "zh-CN";

export const SPEECH_LANG_OPTIONS: Array<{
  id: SpeechRecognitionLang;
  label: string;
  description: string;
}> = [
  {
    id: "zh-TW",
    label: "Phồn thể",
    description: "Khuyên dùng cho Giáo trình Đương Đại 1 và chữ Phồn thể.",
  },
  {
    id: "zh-CN",
    label: "Giản thể",
    description: "Tự động quy đổi kết quả sang Phồn thể để đối chiếu.",
  },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

export interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => unknown) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => unknown) | null;
  onerror:
    | ((
        this: SpeechRecognitionInstance,
        ev: SpeechRecognitionErrorEventLike
      ) => unknown)
    | null;
  onresult:
    | ((
        this: SpeechRecognitionInstance,
        ev: SpeechRecognitionEventLike
      ) => unknown)
    | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionConstructor():
  | SpeechRecognitionConstructor
  | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isWebSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function mapSpeechErrorToVietnamese(errorCode: string): string {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return "Trình duyệt chưa được cấp quyền Micro. Hãy bật quyền Micro trên thanh địa chỉ rồi thử lại.";
    case "audio-capture":
      return "Không tìm thấy thiết bị micro hoặc micro đang được ứng dụng khác sử dụng.";
    case "no-speech":
      return "Chưa nghe thấy giọng nói. Hãy thử nói to và rõ hơn vào micro.";
    case "network":
      return "Web Speech API cần kết nối mạng để nhận diện giọng nói. Hãy kiểm tra mạng và thử lại.";
    case "language-not-supported":
      return "Trình duyệt không hỗ trợ gói nhận diện tiếng Trung này. Hãy thử chuyển giữa zh-TW và zh-CN.";
    case "aborted":
      return "Phiên thu âm đã được dừng.";
    default:
      return "Không thể nhận diện giọng nói. Hãy thử lại trên Chrome hoặc Edge.";
  }
}
