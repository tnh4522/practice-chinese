import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import {
  VocabularyReviewSession,
  type ReviewDeckSource,
} from "@/components/review/VocabularyReviewSession";

export const metadata: Metadata = {
  title: "Học & Ôn tập từ vựng",
  description:
    "Luyện nhớ từ vựng Phồn thể theo phương pháp trắc nghiệm phản xạ kết hợp lặp lại ngắt quãng SRS 4 mức.",
};

function parseSource(value: string | string[] | undefined): ReviewDeckSource | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "due" || raw === "new" || raw === "bookmarked" || raw === "topic") {
    return raw;
  }
  return undefined;
}

export default async function VocabularyReviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const topicParam = Array.isArray(resolved.topic)
    ? resolved.topic[0]
    : resolved.topic;
  const sourceParam = parseSource(resolved.source);

  return (
    <PageContainer
      title="Học & Ôn tập từ vựng"
      description="Chọn nghĩa tiếng Việt đúng, nghe phát âm chuẩn và đánh giá mức độ ghi nhớ (Học lại / Khó / Tốt / Dễ)."
    >
      <VocabularyReviewSession
        initialSource={sourceParam}
        initialTopicId={topicParam}
      />
    </PageContainer>
  );
}
