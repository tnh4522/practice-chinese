import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressProvider } from "@/hooks/useProgress";
import { SpeakingStudio } from "@/components/speaking/SpeakingStudio";

describe("SpeakingStudio (Web Speech API)", () => {
  afterEach(() => {
    delete (window as Window & { SpeechRecognition?: unknown }).SpeechRecognition;
    delete (window as Window & { webkitSpeechRecognition?: unknown })
      .webkitSpeechRecognition;
  });

  it("shows a helpful error when browser does not support SpeechRecognition", () => {
    render(
      <ProgressProvider>
        <SpeakingStudio />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Luyện tất cả/i }));
    fireEvent.click(screen.getByRole("button", { name: /Bấm để đọc/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /chưa hỗ trợ Web Speech API/i
    );
  });

  it("recognizes speech via SpeechRecognition and grades Traditional Chinese output", () => {
    const instances: MockSpeechRecognition[] = [];

    class MockSpeechRecognition {
      lang = "zh-TW";
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onstart = null;
      onend: (() => void) | null = null;
      onerror = null;
      onresult: ((ev: unknown) => void) | null = null;

      constructor() {
        instances.push(this);
      }

      start = vi.fn();
      stop = vi.fn(() => {
        this.onend?.();
      });
      abort = vi.fn();
    }

    (
      window as Window & { SpeechRecognition?: unknown }
    ).SpeechRecognition = MockSpeechRecognition;

    render(
      <ProgressProvider>
        <SpeakingStudio />
      </ProgressProvider>
    );

    expect(screen.queryByText(/Ngôn ngữ nhận diện/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Luyện tất cả/i }));
    fireEvent.click(screen.getByRole("button", { name: "Hội thoại" }));
    expect(screen.getByText("請問你是陳月美小姐嗎？")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Bấm để đọc/i }));
    const instance = instances[0];
    expect(instance).toBeDefined();
    expect(instance.lang).toBe("zh-TW");
    expect(instance.start).toHaveBeenCalledTimes(1);

    act(() => {
      instance.onresult?.({
        resultIndex: 0,
        results: [
          {
            isFinal: true,
            length: 1,
            0: { transcript: "請問你是陳月美小姐嗎" },
          },
        ],
      });
    });

    fireEvent.click(screen.getByRole("button", { name: /Dừng & Chấm điểm/i }));

    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText(/Phát âm rất chuẩn!/i)).toBeInTheDocument();
  });

  it("uses continuous=false on iOS Chrome, explains network block, and supports keyboard dictation fallback", () => {
    const originalUA = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1",
      configurable: true,
    });

    const instances: MockIOSSpeechRecognition[] = [];
    class MockIOSSpeechRecognition {
      lang = "zh-TW";
      continuous = true;
      interimResults = false;
      maxAlternatives = 1;
      onstart = null;
      onend: (() => void) | null = null;
      onerror: ((ev: { error: string }) => void) | null = null;
      onresult = null;

      constructor() {
        instances.push(this);
      }

      start = vi.fn();
      stop = vi.fn();
      abort = vi.fn();
    }

    (
      window as Window & { webkitSpeechRecognition?: unknown }
    ).webkitSpeechRecognition = MockIOSSpeechRecognition;

    try {
      render(
        <ProgressProvider>
          <SpeakingStudio />
        </ProgressProvider>
      );

      fireEvent.click(screen.getByRole("button", { name: /Luyện tất cả/i }));
    fireEvent.click(screen.getByRole("button", { name: /Bấm để đọc/i }));
      const instance = instances[0];
      expect(instance).toBeDefined();
      expect(instance.continuous).toBe(false);

      act(() => {
        instance.onerror?.({ error: "network" });
      });

      expect(screen.getByRole("alert")).toHaveTextContent(
        /Chrome\/trình duyệt nhúng trên iPhone/i
      );

      const fallbackInput = screen.getByLabelText(/Đọc bằng micro bàn phím/i);
      fireEvent.change(fallbackInput, { target: { value: "請問" } });
      fireEvent.click(screen.getByRole("button", { name: "Chấm điểm" }));

      expect(screen.getByText("100%")).toBeInTheDocument();
    } finally {
      Object.defineProperty(navigator, "userAgent", {
        value: originalUA,
        configurable: true,
      });
    }
  });
});
