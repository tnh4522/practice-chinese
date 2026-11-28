import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  playPronunciation,
  selectTaiwanVoice,
  speakText,
} from "@/features/audio/audio-service";

describe("Audio Service (MP3 & Web Speech zh-TW)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("prioritizes zh-TW voice over other Chinese or fallback voices", () => {
    const voices = [
      { lang: "en-US", name: "English" },
      { lang: "zh-CN", name: "Mandarin Mainland" },
      { lang: "zh-TW", name: "Taiwan Mandarin" },
    ] as unknown as SpeechSynthesisVoice[];

    const selected = selectTaiwanVoice(voices);
    expect(selected.isExactTw).toBe(true);
    expect(selected.voice?.lang).toBe("zh-TW");
  });

  it("cancels previous speech and speaks with zh-TW language", () => {
    const cancel = vi.fn();
    const speak = vi.fn();
    const getVoices = vi.fn(() => [
      { lang: "zh-TW", name: "Taiwan" },
    ] as unknown as SpeechSynthesisVoice[]);

    class MockUtterance {
      text: string;
      lang = "";
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { cancel, speak, getVoices },
    });

    const result = speakText({ text: "你好", rate: 0.9 });
    expect(result.ok).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it("returns clear error when audio is disabled or mp3 missing", async () => {
    const disabled = await playPronunciation({
      text: "你好",
      enabled: false,
    });
    expect(disabled.ok).toBe(false);
    expect(disabled.error).toContain("tắt");

    const mp3OnlyMissing = await playPronunciation({
      text: "你好",
      mode: "mp3",
      enabled: true,
    });
    expect(mp3OnlyMissing.ok).toBe(false);
    expect(mp3OnlyMissing.error).toContain("MP3");
  });
});
