import { encodeAssetPath } from "@/lib/utils";
import type { AudioMode } from "@/types";

export interface SpeakOptions {
  text: string;
  lang?: string;
  rate?: number;
}

export interface PlayPronunciationOptions {
  text: string;
  audioSrc?: string;
  mode?: AudioMode;
  rate?: number;
  enabled?: boolean;
}

export interface AudioPlaybackResult {
  ok: boolean;
  channel: "mp3" | "tts" | "none";
  fallbackUsed?: boolean;
  warning?: string;
  error?: string;
}

let sharedAudioElement: HTMLAudioElement | null = null;

export function stopAllAudio(): void {
  if (typeof window === "undefined") return;

  if (sharedAudioElement) {
    try {
      sharedAudioElement.pause();
      sharedAudioElement.currentTime = 0;
    } catch {
      // Ignore cleanup failures on detached audio elements
    }
  }

  if ("speechSynthesis" in window && typeof window.speechSynthesis?.cancel === "function") {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speechSynthesis errors
    }
  }
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined") return [];
  if (!("speechSynthesis" in window) || typeof window.speechSynthesis.getVoices !== "function") {
    return [];
  }
  return window.speechSynthesis.getVoices();
}

export function selectTaiwanVoice(
  voices: SpeechSynthesisVoice[]
): { voice?: SpeechSynthesisVoice; isExactTw: boolean } {
  if (voices.length === 0) return { isExactTw: false };

  const exactTw = voices.find((v) => v.lang.toLowerCase() === "zh-tw");
  if (exactTw) return { voice: exactTw, isExactTw: true };

  const hantTw = voices.find(
    (v) =>
      v.lang.toLowerCase().startsWith("zh-hant") ||
      v.name.toLowerCase().includes("taiwan") ||
      v.name.includes("國語")
  );
  if (hantTw) return { voice: hantTw, isExactTw: true };

  const anyZh = voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
  if (anyZh) return { voice: anyZh, isExactTw: false };

  return { isExactTw: false };
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function speakText({
  text,
  lang = "zh-TW",
  rate = 0.9,
}: SpeakOptions): { ok: boolean; warning?: string; error?: string } {
  if (!isSpeechSupported()) {
    return {
      ok: false,
      error: "Trình duyệt hiện tại không hỗ trợ Web Speech API để đọc giọng nói.",
    };
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: "Không có nội dung văn bản để phát âm." };
  }

  stopAllAudio();

  const voices = getAvailableVoices();
  const { voice, isExactTw } = selectTaiwanVoice(voices);

  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.lang = lang;
  utterance.rate = Math.min(1.8, Math.max(0.5, rate));
  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);

  if (voices.length > 0 && !isExactTw) {
    return {
      ok: true,
      warning: voice
        ? `Thiết bị chưa có giọng zh-TW, đang tạm đọc bằng ${voice.lang}.`
        : "Thiết bị chưa cài giọng tiếng Trung (zh-TW). Âm thanh có thể không chuẩn giọng Đài Loan.",
    };
  }

  return { ok: true };
}

export async function playAudioFile(src: string, rate = 1): Promise<void> {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    throw new Error("Trình duyệt không hỗ trợ phát tệp MP3.");
  }

  stopAllAudio();

  const audio = new Audio(encodeAssetPath(src));
  audio.playbackRate = Math.min(1.8, Math.max(0.5, rate));
  sharedAudioElement = audio;
  await audio.play();
}

export async function playPronunciation({
  text,
  audioSrc,
  mode = "auto",
  rate = 0.9,
  enabled = true,
}: PlayPronunciationOptions): Promise<AudioPlaybackResult> {
  if (!enabled) {
    return {
      ok: false,
      channel: "none",
      error: "Âm thanh đang được tắt trong Cài đặt.",
    };
  }

  if ((mode === "mp3" || mode === "auto") && audioSrc) {
    try {
      await playAudioFile(audioSrc, rate);
      return { ok: true, channel: "mp3" };
    } catch {
      if (mode === "mp3") {
        return {
          ok: false,
          channel: "none",
          error: "Không thể phát tệp MP3 cục bộ. Hãy thử chuyển sang chế độ Tự động hoặc TTS.",
        };
      }
      const ttsResult = speakText({ text, lang: "zh-TW", rate });
      return ttsResult.ok
        ? {
            ok: true,
            channel: "tts",
            fallbackUsed: true,
            warning: ttsResult.warning ?? "MP3 không khả dụng, đã chuyển sang đọc bằng TTS.",
          }
        : {
            ok: false,
            channel: "none",
            error: ttsResult.error ?? "Không thể phát âm thanh trên trình duyệt này.",
          };
    }
  }

  if (mode === "mp3" && !audioSrc) {
    return {
      ok: false,
      channel: "none",
      error: "Mục này chưa có tệp MP3 riêng. Hãy chọn chế độ Tự động hoặc TTS (zh-TW).",
    };
  }

  const ttsResult = speakText({ text, lang: "zh-TW", rate });
  return ttsResult.ok
    ? { ok: true, channel: "tts", warning: ttsResult.warning }
    : { ok: false, channel: "none", error: ttsResult.error };
}
