import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { SpeakingStudio } from "@/components/speaking/SpeakingStudio";

export const metadata: Metadata = {
  title: "Luyện đọc tiếng Trung",
  description:
    "Luyện phát âm tiếng Trung Phồn thể TOCFL A1–A2 trực tiếp trên trình duyệt bằng Web Speech API miễn phí, không cần backend.",
};

export default function SpeakingPage() {
  return (
    <PageContainer
      title="Luyện đọc tiếng Trung"
      description="Nghe phát âm mẫu Đài Loan, đọc thành tiếng vào micro và nhận chấm điểm từng chữ Hán bằng Web Speech API ngay trên trình duyệt."
    >
      <SpeakingStudio />
    </PageContainer>
  );
}
