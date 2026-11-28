import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_VOCABULARY, getVocabularyById } from "@/data";
import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { VocabularyDetail } from "@/components/vocabulary/VocabularyDetail";

export function generateStaticParams() {
  return ALL_VOCABULARY.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = getVocabularyById(id);
  if (!item) {
    return { title: "Không tìm thấy từ vựng" };
  }
  return {
    title: `${item.traditional} (${item.pinyin}) — ${item.vietnamese}`,
    description: `Học từ vựng phồn thể ${item.traditional} (${item.pinyin}): ${item.vietnamese}.`,
  };
}

async function VocabularyDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = getVocabularyById(id);

  if (!item) {
    notFound();
  }

  return (
    <PageContainer
      title={`${item.traditional} · ${item.vietnamese}`}
      description="Chi tiết phát âm, ví dụ thực tế và trạng thái ghi nhớ."
    >
      <VocabularyDetail item={item} />
    </PageContainer>
  );
}

export default function VocabularyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <PageContainer title="Đang tải từ vựng">
          <LoadingState label="Đang tải chi tiết từ vựng..." />
        </PageContainer>
      }
    >
      <VocabularyDetailContent params={params} />
    </Suspense>
  );
}
