"use client";

import React, { useSyncExternalStore } from "react";
import { CheckCircle2, Info, Volume2 } from "lucide-react";
import {
  getAvailableVoices,
  isSpeechSupported,
  selectTaiwanVoice,
} from "@/features/audio/audio-service";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "./AudioButton";
import type { AudioMode, TaiwanNeuralVoiceId } from "@/types";

function subscribeVoices(callback: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return () => {};
  }
  window.speechSynthesis.addEventListener("voiceschanged", callback);
  return () =>
    window.speechSynthesis.removeEventListener("voiceschanged", callback);
}

let cachedVoiceKey = "";
let cachedVoiceSnapshot: {
  supported: boolean;
  hasExactTw: boolean;
  twVoiceName: string | null;
} = {
  supported: true,
  hasExactTw: false,
  twVoiceName: null,
};

const SERVER_VOICE_SNAPSHOT = {
  supported: true,
  hasExactTw: false,
  twVoiceName: null,
};

function getVoiceSnapshot() {
  const supported = isSpeechSupported();
  if (!supported) {
    if (cachedVoiceKey !== "unsupported") {
      cachedVoiceKey = "unsupported";
      cachedVoiceSnapshot = {
        supported: false,
        hasExactTw: false,
        twVoiceName: null,
      };
    }
    return cachedVoiceSnapshot;
  }

  const voices = getAvailableVoices();
  const { voice, isExactTw } = selectTaiwanVoice(voices);
  const twVoiceName = voice ? `${voice.name} (${voice.lang})` : null;
  const key = `1|${isExactTw}|${twVoiceName ?? ""}`;
  if (key !== cachedVoiceKey) {
    cachedVoiceKey = key;
    cachedVoiceSnapshot = {
      supported: true,
      hasExactTw: isExactTw,
      twVoiceName,
    };
  }
  return cachedVoiceSnapshot;
}

export function AudioSettings() {
  const { settings, updateSettings } = useProgress();
  const {
    supported: speechSupported,
    hasExactTw,
    twVoiceName,
  } = useSyncExternalStore(
    subscribeVoices,
    getVoiceSnapshot,
    () => SERVER_VOICE_SNAPSHOT
  );

  const modeOptions: Array<{ value: AudioMode; label: string; desc: string }> = [
    {
      value: "auto",
      label: "Tự động (MP3 → AI Neural)",
      desc: "Ưu tiên MP3 giáo trình nếu có, tự động đọc bằng giọng AI Neural Đài Loan (zh-TW) trên cả điện thoại và máy tính.",
    },
    {
      value: "mp3",
      label: "Chỉ MP3 cục bộ",
      desc: "Chỉ phát tệp MP3 thu âm sẵn (phù hợp khi thiết bị ngoại tuyến hoàn toàn).",
    },
    {
      value: "tts",
      label: "Web Speech API",
      desc: "Dùng trình đọc giọng nói của trình duyệt (chuyển sang AI Neural nếu máy không hỗ trợ).",
    },
  ];

  const neuralVoiceOptions: Array<{
    value: TaiwanNeuralVoiceId;
    label: string;
    desc: string;
  }> = [
    {
      value: "zh-TW-HsiaoChenNeural",
      label: "HsiaoChen (Nữ · Chuẩn)",
      desc: "Giọng nữ Đài Loan tự nhiên, phát âm rõ ràng (Mặc định).",
    },
    {
      value: "zh-TW-HsiaoYuNeural",
      label: "HsiaoYu (Nữ · Êm dịu)",
      desc: "Giọng nữ nhẹ nhàng, dễ nghe cho người mới bắt đầu.",
    },
    {
      value: "zh-TW-YunJheNeural",
      label: "YunJhe (Nam · Trầm ấm)",
      desc: "Giọng nam chuẩn phổ thông Đài Loan, rõ thanh điệu.",
    },
  ];

  const activeNeuralVoice: TaiwanNeuralVoiceId =
    settings.neuralVoice ?? "zh-TW-HsiaoChenNeural";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-[var(--color-ink)]">Bật âm thanh phát âm</p>
          <p className="text-sm text-[var(--color-muted)]">
            Cho phép phát MP3 và giọng đọc tiếng Trung phồn thể.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.audioEnabled}
          onClick={() => updateSettings({ audioEnabled: !settings.audioEnabled })}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
            settings.audioEnabled
              ? "bg-[var(--color-jade)]"
              : "bg-[var(--color-border-strong)]"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              settings.audioEnabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-[var(--color-ink)]">
          Nguồn phát âm ưu tiên
        </p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {modeOptions.map((option) => {
            const active = settings.preferredAudioMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => updateSettings({ preferredAudioMode: option.value })}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-paper-alt)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--color-ink)]">
                  {option.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                  {option.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-[var(--color-ink)]">
          Giọng đọc AI Neural Đài Loan (zh-TW)
        </p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {neuralVoiceOptions.map((voice) => {
            const active = activeNeuralVoice === voice.value;
            return (
              <button
                key={voice.value}
                type="button"
                onClick={() => updateSettings({ neuralVoice: voice.value })}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-paper-alt)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--color-ink)]">
                  {voice.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                  {voice.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="speech-rate-range"
            className="text-sm font-medium text-[var(--color-ink)]"
          >
            Tốc độ đọc
          </label>
          <span className="tabular-nums text-sm font-semibold text-[var(--color-primary)]">
            {settings.speechRate.toFixed(1)}x
          </span>
        </div>
        <input
          id="speech-rate-range"
          type="range"
          min={0.6}
          max={1.4}
          step={0.1}
          value={settings.speechRate}
          onChange={(e) =>
            updateSettings({ speechRate: Number.parseFloat(e.target.value) })
          }
          className="w-full accent-[var(--color-primary)]"
        />
        <div className="mt-1 flex justify-between text-xs text-[var(--color-muted)]">
          <span>Chậm (0.6x)</span>
          <span>Chuẩn (0.9x)</span>
          <span>Nhanh (1.4x)</span>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-paper-alt)]/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
              {hasExactTw ? (
                <CheckCircle2 className="h-4 w-4 text-[var(--color-jade)]" />
              ) : (
                <Info className="h-4 w-4 text-[var(--color-gold)]" />
              )}
              <span>
                {!speechSupported
                  ? "Trình duyệt không hỗ trợ Web Speech API"
                  : hasExactTw
                    ? `Đã nhận diện giọng Đài Loan: ${twVoiceName}`
                    : twVoiceName
                      ? `Chưa thấy giọng zh-TW riêng, sẽ dùng tạm: ${twVoiceName}`
                      : "Chưa phát hiện giọng zh-TW trên thiết bị (chất lượng TTS phụ thuộc hệ điều hành)"}
              </span>
            </div>
            <p className="text-xs text-[var(--color-muted)]">
              Thử phát âm mẫu: <span className="hanzi font-medium">你好，我在台灣學中文。</span>
            </p>
          </div>
          <AudioButton
            text="你好，我在台灣學中文。"
            label="Nghe thử"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Lưu ý: Các bài luyện nghe từ giáo trình sử dụng trực tiếp tệp MP3 cục bộ trong thư mục tài nguyên.
        </span>
      </div>
    </div>
  );
}
