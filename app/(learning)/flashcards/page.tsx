import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { FlashcardSession } from "@/components/flashcards/FlashcardSession";

export const metadata: Metadata = {
  title: "Thẻ ghi nhớ Flashcards",
  description: "Luyện nhớ từ vựng tiếng Trung phồn thể với thẻ lật hai mặt và lịch ôn tập.",
};

export default function FlashcardsPage() {
  return (
    <PageContainer
      title="Thẻ ghi nhớ (Flashcards)"
      description="Lật thẻ xem pinyin, nghĩa tiếng Việt và đánh dấu mức độ ghi nhớ của bạn."
    >
      <FlashcardSession />
    </PageContainer>
  );
}
