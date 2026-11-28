import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { ExerciseHub } from "@/components/exercises/ExerciseHub";

export const metadata: Metadata = {
  title: "Bài tập tổng hợp",
  description:
    "Hệ thống bài tập tự luyện 5 dạng (Pinyin, Điền từ, Sắp xếp câu, Dịch thuật, Đọc hiểu) theo 15 bài Giáo trình Đương Đại 1.",
};

export default function ExercisesPage() {
  return (
    <PageContainer
      title="Bài tập"
      description="Thực hành tự làm 5 dạng bài tập cho toàn bộ 15 bài học Giáo trình Đương Đại 1, chấm điểm tức thì kèm đáp án giải thích."
    >
      <ExerciseHub />
    </PageContainer>
  );
}
