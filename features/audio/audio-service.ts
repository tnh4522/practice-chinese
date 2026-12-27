import { encodeAssetPath } from "@/lib/utils";
import type { AudioMode, TaiwanNeuralVoiceId } from "@/types";

export const DEFAULT_TAIWAN_NEURAL_VOICE: TaiwanNeuralVoiceId =
  "zh-TW-HsiaoChenNeural";

export interface SpeakOptions {
  text: string;
  lang?: string;
  rate?: number;
}

export interface PlayPronunciationOptions {
  text: string;
  audioSrc?: string;
  mode?: AudioMode;
  voice?: TaiwanNeuralVoiceId;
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

const MAX_TTS_CACHE_SIZE = 150;
const ttsBlobCache = new Map<string, string>();
const inflightPrefetches = new Map<string, Promise<string | null>>();

let sharedAudioElement: HTMLAudioElement | null = null;

function getSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return null;
  }
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = "auto";
  }
  return sharedAudioElement;
}

function buildTtsUrl(
  text: string,
  voice: TaiwanNeuralVoiceId = DEFAULT_TAIWAN_NEURAL_VOICE
): string {
  return `/api/tts?text=${encodeURIComponent(text.trim())}&voice=${encodeURIComponent(voice)}`;
}

function rememberCachedAudioUrl(key: string, objectUrl: string): void {
  if (ttsBlobCache.size >= MAX_TTS_CACHE_SIZE) {
    const oldestKey = ttsBlobCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestUrl = ttsBlobCache.get(oldestKey);
      ttsBlobCache.delete(oldestKey);
      if (oldestUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        try {
          URL.revokeObjectURL(oldestUrl);
        } catch {
          // Ignore revoke errors
        }
      }
    }
  }
  ttsBlobCache.set(key, objectUrl);
}

export async function prefetchPronunciation(
  text: string,
  audioSrc?: string,
  voice: TaiwanNeuralVoiceId = DEFAULT_TAIWAN_NEURAL_VOICE
): Promise<string | null> {
  if (
    typeof window === "undefined" ||
    typeof fetch !== "function" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return null;
  }

  const trimmed = text.trim();
  if (!trimmed && !audioSrc) return null;

  const cacheKey = audioSrc ? `mp3:${audioSrc}` : `tts:${voice}:${trimmed}`;
  const cached = ttsBlobCache.get(cacheKey);
  if (cached) return cached;

  const inflight = inflightPrefetches.get(cacheKey);
  if (inflight) return inflight;

  const targetUrl = audioSrc ? encodeAssetPath(audioSrc) : buildTtsUrl(trimmed, voice);

  const promise = fetch(targetUrl)
    .then(async (res) => {
      if (!res.ok) return null;
      const blob = await res.blob();
      if (blob.size === 0) return null;
      const objectUrl = URL.createObjectURL(blob);
      rememberCachedAudioUrl(cacheKey, objectUrl);
      return objectUrl;
    })
    .catch(() => null)
    .finally(() => {
      inflightPrefetches.delete(cacheKey);
    });

  inflightPrefetches.set(cacheKey, promise);
  return promise;
}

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
      const synth = window.speechSynthesis;
      // Only cancel when actually speaking/pending (or in mock environments where speaking is undefined).
      // Calling cancel() unconditionally when idle stalls Desktop Chrome and silently drops speak() on mobile.
      if (synth.speaking === undefined || synth.speaking || synth.pending) {
        synth.cancel();
      }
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

  const synth = window.speechSynthesis;
  if (synth.paused && typeof synth.resume === "function") {
    try {
      synth.resume();
    } catch {
      // Ignore resume failures
    }
  }

  const voices = getAvailableVoices();
  const { voice, isExactTw } = selectTaiwanVoice(voices);

  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.lang = lang;
  utterance.rate = Math.min(1.8, Math.max(0.5, rate));
  if (voice) {
    utterance.voice = voice;
  }

  synth.speak(utterance);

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
  const audio = getSharedAudioElement();
  if (!audio) {
    throw new Error("Trình duyệt không hỗ trợ phát tệp âm thanh.");
  }

  stopAllAudio();

  const clampedRate = Math.min(1.8, Math.max(0.5, rate));
  const resolvedSrc = src.startsWith("blob:") || src.startsWith("/api/")
    ? src
    : encodeAssetPath(src);

  audio.src = resolvedSrc;
  audio.playbackRate = clampedRate;
  audio.defaultPlaybackRate = clampedRate;
  const playPromise = audio.play();
  if (!playPromise || typeof playPromise.then !== "function") {
    throw new Error("Trình duyệt không hỗ trợ phát tệp âm thanh.");
  }
  await playPromise;
}

export async function playPronunciation({
  text,
  audioSrc,
  mode = "auto",
  voice = DEFAULT_TAIWAN_NEURAL_VOICE,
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
      const cachedMp3 = ttsBlobCache.get(`mp3:${audioSrc}`);
      await playAudioFile(cachedMp3 ?? audioSrc, rate);
      return { ok: true, channel: "mp3" };
    } catch {
      if (mode === "mp3") {
        return {
          ok: false,
          channel: "none",
          error: "Không thể phát tệp MP3 cục bộ. Hãy thử chuyển sang chế độ Tự động hoặc TTS.",
        };
      }
    }
  }

  if (mode === "mp3" && !audioSrc) {
    return {
      ok: false,
      channel: "none",
      error: "Mục này chưa có tệp MP3 riêng. Hãy chọn chế độ Tự động hoặc TTS (zh-TW).",
    };
  }

  // In "auto" mode without local MP3, prefer cached/API zh-TW Neural AI audio for instant, reliable mobile & desktop playback,
  // with Web Speech API as offline fallback.
  const trimmed = text.trim();
  if (mode === "auto" && trimmed && typeof Audio !== "undefined") {
    try {
      const cachedTts = ttsBlobCache.get(`tts:${voice}:${trimmed}`);
      if (!cachedTts) {
        void prefetchPronunciation(trimmed, undefined, voice);
      }
      await playAudioFile(cachedTts ?? buildTtsUrl(trimmed, voice), rate);
      return { ok: true, channel: "mp3" };
    } catch {
      // Fall through to Web Speech API
    }
  }

  const ttsResult = speakText({ text, lang: "zh-TW", rate });
  if (ttsResult.ok) {
    return { ok: true, channel: "tts", warning: ttsResult.warning };
  }

  // Last-resort fallback if user selected "tts" mode on a mobile browser without Web Speech API
  if (trimmed && typeof Audio !== "undefined") {
    try {
      const cachedTts = ttsBlobCache.get(`tts:${voice}:${trimmed}`);
      await playAudioFile(cachedTts ?? buildTtsUrl(trimmed, voice), rate);
      return { ok: true, channel: "mp3", fallbackUsed: true };
    } catch {
      // Ignore
    }
  }

  return {
    ok: false,
    channel: "none",
    error: ttsResult.error ?? "Không thể phát âm thanh trên trình duyệt này.",
  };
}
