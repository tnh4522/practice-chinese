import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { ReviewQueue } from "@/components/review/ReviewQueue";

export const metadata: Metadata = {
  title: "Ôn tập đến hạn",
  description: "Ôn lại các từ vựng chưa nhớ hoặc đã đến lịch nhắc lại trên thiết bị.",
};

export default function ReviewPage() {
  return (
    <PageContainer
      title="Hệ thống ôn tập"
      description="Các từ 'Chưa nhớ' được nhắc lại sau 10 phút; các từ 'Đã nhớ' giãn cách theo mốc 1 ngày → 3 ngày → 7 ngày."
    >
      <ReviewQueue />
    </PageContainer>
  );
}
