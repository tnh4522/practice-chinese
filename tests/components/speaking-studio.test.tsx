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

    expect(screen.getByText(/Web Speech API/i)).toBeInTheDocument();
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
});
