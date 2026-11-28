import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { QuizGameHub } from "@/components/game/QuizGameHub";

export const metadata: Metadata = {
  title: "Quiz Game",
  description:
    "Ôn tập từ vựng tiếng Trung Phồn thể TOCFL A1–A2 qua các trò chơi phản xạ nhanh, nghe bắt chữ và ghép cặp thẻ bài.",
};

export default function GamePage() {
  return (
    <PageContainer
      title="Quiz Game"
      description="Luyện phản xạ từ vựng Phồn thể, nghe phát âm Đài Loan và ghép cặp thẻ bài theo cấp độ hoặc từng bài học."
    >
      <QuizGameHub />
    </PageContainer>
  );
}
