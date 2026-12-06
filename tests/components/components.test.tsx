import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ALL_LESSONS,
  ALL_VOCABULARY,
  getExerciseSetByLessonId,
  getQuizByLessonId,
} from "@/data";
import { ProgressProvider } from "@/hooks/useProgress";
import { ProgressBar } from "@/components/common/ProgressBar";
import { VocabularyCard } from "@/components/vocabulary/VocabularyCard";
import { Flashcard } from "@/components/flashcards/Flashcard";
import { FlashcardControls } from "@/components/flashcards/FlashcardControls";
import { AudioButton } from "@/components/audio/AudioButton";
import { BackupPanel } from "@/components/settings/BackupPanel";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { QuizSession } from "@/components/practice/QuizSession";
import { LessonExerciseWorksheet } from "@/components/exercises/LessonExerciseWorksheet";
import { VocabularyReviewSession } from "@/components/review/VocabularyReviewSession";
import { DEFAULT_USER_SETTINGS, createDefaultUserProgress } from "@/lib/constants";
import { createBackupPayload, serializeBackup } from "@/features/backup/export-data";

describe("HanziPath UI Components", () => {
  it("renders ProgressBar with accurate aria values", () => {
    render(<ProgressBar value={3} max={10} label="Tiến độ" showValue />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByText("30%")).toBeInTheDocument();
  });

  it("renders VocabularyCard and toggles known status", async () => {
    const item = ALL_VOCABULARY[0];
    render(
      <ProgressProvider>
        <VocabularyCard item={item} />
      </ProgressProvider>
    );

    expect(screen.getByText(item.traditional)).toBeInTheDocument();
    expect(screen.getByText(item.vietnamese)).toBeInTheDocument();

    const toggleBtn = await screen.findByRole("button", {
      name: /Đánh dấu đã nhớ/i,
    });
    fireEvent.click(toggleBtn);
    expect(
      await screen.findByRole("button", { name: /^Đã nhớ$/i })
    ).toBeInTheDocument();
  });

  it("flips Flashcard and triggers rate callbacks", () => {
    const item = ALL_VOCABULARY[0];
    const onReveal = vi.fn();
    const onRate = vi.fn();

    const { rerender } = render(
      <ProgressProvider>
        <Flashcard item={item} revealed={false} onReveal={onReveal} />
        <FlashcardControls
          revealed={false}
          canPrev={false}
          canNext={true}
          onPrev={vi.fn()}
          onNext={vi.fn()}
          onShuffle={vi.fn()}
          onReveal={onReveal}
          onRate={onRate}
        />
      </ProgressProvider>
    );

    expect(screen.queryByText(item.vietnamese)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Lật thẻ xem nghĩa/i }));
    expect(onReveal).toHaveBeenCalledTimes(1);

    rerender(
      <ProgressProvider>
        <Flashcard item={item} revealed={true} onReveal={onReveal} />
        <FlashcardControls
          revealed={true}
          canPrev={false}
          canNext={true}
          onPrev={vi.fn()}
          onNext={vi.fn()}
          onShuffle={vi.fn()}
          onReveal={onReveal}
          onRate={onRate}
        />
      </ProgressProvider>
    );

    expect(screen.getByText(item.vietnamese)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Đã nhớ/i }));
    expect(onRate).toHaveBeenCalledWith("known");
  });

  it("shows feedback when AudioButton cannot play in unsupported environment", async () => {
    render(
      <ProgressProvider>
        <AudioButton text="你好" label="Nghe từ" />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Nghe từ" }));
    const status = await screen.findByRole("status");
    expect(status.textContent).toMatch(/không hỗ trợ|không thể/i);
  });

  it("requires confirmation dialog before importing backup", async () => {
    const payload = createBackupPayload(
      createDefaultUserProgress("2026-11-26T09:00:00.000Z"),
      DEFAULT_USER_SETTINGS
    );
    const jsonText = serializeBackup(payload);
    const fakeFile = new File([jsonText], "backup.json", {
      type: "application/json",
    });
    Object.defineProperty(fakeFile, "text", {
      value: async () => jsonText,
    });

    const { container } = render(
      <ProgressProvider>
        <BackupPanel />
      </ProgressProvider>
    );

    const fileInput = container.querySelector(
      "#backup-file-input"
    ) as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [fakeFile] } });

    expect(
      await screen.findByText(/Xem trước dữ liệu sao lưu/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Áp dụng dữ liệu nhập/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/Xác nhận ghi đè tiến độ hiện tại/i)
    ).toBeInTheDocument();
  });

  it("syncs sample content below ListeningTrackPlayer with the selected track", () => {
    const lesson = ALL_LESSONS[0];
    const quiz = getQuizByLessonId(lesson.id);
    expect(quiz).toBeDefined();
    if (!quiz) return;

    render(
      <ProgressProvider>
        <QuizSession lesson={lesson} quiz={quiz} />
      </ProgressProvider>
    );

    // Tracks 00.mp3 and SBT are excluded; Lesson 1 defaults to SGK 01-01 · Hội thoại 1
    expect(
      screen.queryByRole("button", { name: /Bài mở đầu|00\.mp3|SBT|Sách bài tập/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Hội thoại mẫu SGK \(Hội thoại 1 · Đón bạn tại sân bay\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText("這是王先生。")).toBeInTheDocument();

    // Selecting SGK 01-02 shows SGK Vocabulary 1
    fireEvent.click(
      screen.getByRole("button", { name: "SGK 01-02 · Từ vựng 1" })
    );
    expect(
      screen.getByText(/Từ vựng theo bài nghe \(SGK 01-02 · Từ vựng 1\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText("陳月美")).toBeInTheDocument();
    expect(
      screen.queryByText(/Hội thoại mẫu SGK \(Hội thoại 1/i)
    ).not.toBeInTheDocument();

    // Selecting SGK 01-03 shows Dialogue 2
    fireEvent.click(
      screen.getByRole("button", { name: "SGK 01-03 · Hội thoại 2" })
    );
    expect(
      screen.getByText(/Hội thoại mẫu SGK \(Hội thoại 2 · Mời trà Ô Long và hỏi quốc tịch\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/這是烏龍茶。臺灣人喜歡喝茶。/)
    ).toBeInTheDocument();

    // Selecting SGK 01-05 shows Grammar 1A content
    fireEvent.click(
      screen.getByRole("button", { name: "SGK 01-05 · Ngữ pháp 1A" })
    );
    expect(
      screen.getByText(/Ngữ pháp theo bài nghe \(SGK 01-05 · Ngữ pháp 1A/i)
    ).toBeInTheDocument();
    expect(screen.getByText("王先生要不要喝咖啡？")).toBeInTheDocument();

    // Switching back to SGK 01-01 restores Hội thoại 1
    fireEvent.click(
      screen.getByRole("button", { name: "SGK 01-01 · Hội thoại 1" })
    );
    expect(
      screen.getByText(/Hội thoại mẫu SGK \(Hội thoại 1 · Đón bạn tại sân bay\)/i)
    ).toBeInTheDocument();
  });

  it("renders listening exercise content for Lesson 13 SGK 13-07 track", () => {
    const lesson13 = ALL_LESSONS.find((l) => l.id === "dd1-lesson-13");
    expect(lesson13).toBeDefined();
    if (!lesson13) return;
    const quiz13 = getQuizByLessonId(lesson13.id);
    expect(quiz13).toBeDefined();
    if (!quiz13) return;

    render(
      <ProgressProvider>
        <QuizSession lesson={lesson13} quiz={quiz13} />
      </ProgressProvider>
    );

    fireEvent.click(
      screen.getByRole("button", { name: "SGK 13-07 · Bài nghe luyện tập" })
    );
    expect(
      screen.getByText(/Bài nghe luyện tập SGK \(SGK 13-07 · Bài nghe luyện tập/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/昨天是星期日，不必上課。/i)
    ).toBeInTheDocument();
  });

  it("allows filling answers, grading and displaying ĐÁP ÁN BÀI 1 in LessonExerciseWorksheet", () => {
    const ex1 = getExerciseSetByLessonId("dd1-lesson-01");
    expect(ex1).toBeDefined();
    if (!ex1) return;

    render(
      <ProgressProvider>
        <LessonExerciseWorksheet exerciseSet={ex1} />
      </ProgressProvider>
    );

    expect(
      screen.getByText(/Dạng 1: Cho chữ Hán, viết Pinyin/i)
    ).toBeInTheDocument();

    const firstInput = screen.getByLabelText(
      `Pinyin cho ${ex1.part1WritePinyin[0].traditional}`
    );
    fireEvent.change(firstInput, { target: { value: "Tai2wan1" } });
    fireEvent.blur(firstInput);
    expect(firstInput).toHaveValue("Táiwān");

    fireEvent.click(
      screen.getAllByRole("button", { name: /Nộp bài & Chấm điểm/i })[0]
    );

    expect(
      screen.getByText(/ĐÁP ÁN BÀI 1 · 1\/33 câu đúng/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ĐÁP ÁN BÀI 1 \(TỔNG HỢP CHI TIẾT\)/i)
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole("button", { name: /Làm lại bài tập/i })[0]
    );
    expect(
      screen.queryByText(/ĐÁP ÁN BÀI 1 \(TỔNG HỢP CHI TIẾT\)/i)
    ).not.toBeInTheDocument();
  });

  it("allows selecting Chinese font in SettingsPanel and applies data-zh-font globally", async () => {
    window.localStorage.clear();
    document.documentElement.dataset.zhFont = "";

    render(
      <ProgressProvider>
        <SettingsPanel />
      </ProgressProvider>
    );

    const group = await screen.findByRole("radiogroup", {
      name: /Chọn phông chữ tiếng Trung/i,
    });
    expect(group).toBeInTheDocument();

    const wenkaiRadio = screen.getByRole("radio", { name: /LXGW WenKai TC/i });
    fireEvent.click(wenkaiRadio);

    expect(wenkaiRadio).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.zhFont).toBe("wenkai");
  });

  it("renders VocabularyReviewSession with MCQ options, 4-level SRS buttons, Thành thạo and Lưu", async () => {
    window.localStorage.clear();

    render(
      <ProgressProvider>
        <VocabularyReviewSession initialSource="new" />
      </ProgressProvider>
    );

    expect(await screen.findByText(/Chọn đáp án đúng/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã ôn 0 lần/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /HỌC LẠI/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /KHÓ/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /TỐT/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /DỄ/i })).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /^Lưu$/i });
    fireEvent.click(saveBtn);
    expect(screen.getByRole("button", { name: /^Đã lưu$/i })).toBeInTheDocument();

    const pinyinToggle = screen.getByRole("button", { name: /Pinyin: Bật/i });
    fireEvent.click(pinyinToggle);
    expect(screen.getByRole("button", { name: /Pinyin: Tắt/i })).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(`/${ALL_VOCABULARY[0].pinyin}/`))).not.toBeInTheDocument();

    const radioGroup = screen.getByRole("radiogroup", {
      name: /Chọn nghĩa tiếng Việt đúng/i,
    });
    const firstOption = radioGroup.querySelectorAll("button")[0];
    expect(firstOption).toBeTruthy();
    fireEvent.click(firstOption);

    // After answering, options lock, example block stays hidden, and clicking TỐT advances to word 2
    expect(firstOption).toBeDisabled();
    expect(screen.queryByText(/Ví dụ ·/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /TỐT/i }));
    expect(screen.getByText(/Từ 2 \/ 20/i)).toBeInTheDocument();
  });
});
