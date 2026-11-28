import { Suspense } from "react";
import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { VocabularyList } from "@/components/vocabulary/VocabularyList";

export const metadata: Metadata = {
  title: "Kho từ vựng Phồn thể",
  description: "Tra cứu, lọc theo TOCFL A1–A2, nghe phát âm zh-TW và đánh dấu từ vựng.",
};

export default function VocabularyPage() {
  return (
    <PageContainer
      title="Kho từ vựng Phồn thể"
      description="Tìm kiếm theo chữ Hán phồn thể, pinyin (có dấu hoặc không dấu) hoặc nghĩa tiếng Việt."
    >
      <Suspense fallback={<LoadingState label="Đang tải kho từ vựng..." />}>
        <VocabularyList />
      </Suspense>
    </PageContainer>
  );
}
