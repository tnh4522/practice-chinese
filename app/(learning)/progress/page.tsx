import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { ProgressOverview } from "@/components/progress/ProgressOverview";

export const metadata: Metadata = {
  title: "Tiến độ học tập",
  description: "Thống kê số từ đã nhớ, bài học hoàn thành và thời gian tự học cá nhân.",
};

export default function ProgressPage() {
  return (
    <PageContainer
      title="Tiến độ học tập"
      description="Số liệu được tổng hợp trực tiếp từ lịch sử học lưu trên thiết bị của bạn."
    >
      <ProgressOverview />
    </PageContainer>
  );
}
