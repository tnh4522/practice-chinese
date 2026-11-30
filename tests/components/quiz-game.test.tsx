import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressProvider } from "@/hooks/useProgress";
import { QuizGameHub } from "@/components/game/QuizGameHub";

describe("QuizGameHub", () => {
  it("renders all 4 Group A game modes and allows entering each mode", async () => {
    render(
      <ProgressProvider>
        <QuizGameHub />
      </ProgressProvider>
    );

    expect(screen.getByText("Phản xạ nhanh")).toBeInTheDocument();
    expect(screen.getByText("Nghe & Bắt chữ")).toBeInTheDocument();
    expect(screen.getByText("Ghép cặp thẻ bài")).toBeInTheDocument();
    expect(screen.getByText("Nhìn chữ chọn nghĩa")).toBeInTheDocument();

    const startButtons = screen.getAllByRole("button", {
      name: /Bắt đầu chơi/i,
    });
    expect(startButtons).toHaveLength(4);

    // Enter Speed Sprint via scope selection modal
    fireEvent.click(startButtons[0]);
    expect(await screen.findByText(/Chọn nguồn từ vựng/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Vào chơi ngay/i }));
    expect(await screen.findByText(/60s/i)).toBeInTheDocument();

    // Exit back to hub
    fireEvent.click(screen.getByRole("button", { name: /Thoát/i }));
    expect(await screen.findByText("Ghép cặp thẻ bài")).toBeInTheDocument();

    // Enter Pair Match via scope selection modal
    const updatedStartButtons = screen.getAllByRole("button", {
      name: /Bắt đầu chơi/i,
    });
    fireEvent.click(updatedStartButtons[2]);
    expect(await screen.findByText(/Chọn nguồn từ vựng/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Vào chơi ngay/i }));
    expect(await screen.findByText(/Đã ghép: 0\/6/i)).toBeInTheDocument();
  });
});
