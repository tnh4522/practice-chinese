import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { PracticeHub } from "@/components/practice/PracticeHub";

export const metadata: Metadata = {
  title: "Luyện nghe",
  description: "Nghe audio MP3 giáo trình Đương Đại 1, xem hội thoại mẫu và làm bài kiểm tra theo từng bài học TOCFL A1–A2.",
};

export default function PracticePage() {
  return (
    <PageContainer
      title="Luyện nghe"
      description="Chọn một bài học để nghe audio MP3 SGK, theo dõi hội thoại mẫu và làm quiz tổng hợp."
    >
      <PracticeHub />
    </PageContainer>
  );
}
