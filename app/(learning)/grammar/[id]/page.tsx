import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_GRAMMAR, getGrammarById } from "@/data";
import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { GrammarDetail } from "@/components/grammar/GrammarDetail";

export function generateStaticParams() {
  return ALL_GRAMMAR.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = getGrammarById(id);
  if (!item) {
    return { title: "Không tìm thấy chủ điểm ngữ pháp" };
  }
  return {
    title: item.title,
    description: item.explanation,
  };
}

async function GrammarDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = getGrammarById(id);

  if (!item) {
    notFound();
  }

  return (
    <PageContainer
      title={item.title}
      description={`Chủ điểm ngữ pháp TOCFL ${item.level}`}
    >
      <GrammarDetail item={item} />
    </PageContainer>
  );
}

export default function GrammarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <PageContainer title="Đang tải chủ điểm ngữ pháp">
          <LoadingState label="Đang tải nội dung ngữ pháp..." />
        </PageContainer>
      }
    >
      <GrammarDetailContent params={params} />
    </Suspense>
  );
}
