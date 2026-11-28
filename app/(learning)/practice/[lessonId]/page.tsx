import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_LESSONS, getLessonById, getQuizByLessonId } from "@/data";
import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { QuizSession } from "@/components/practice/QuizSession";

export function generateStaticParams() {
  return ALL_LESSONS.map((lesson) => ({ lessonId: lesson.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  if (!lesson) {
    return { title: "Không tìm thấy bài luyện nghe" };
  }
  return {
    title: lesson.title,
    description: lesson.description,
  };
}

async function PracticeLessonContent({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  const quiz = getQuizByLessonId(lessonId);

  if (!lesson || !quiz) {
    notFound();
  }

  return (
    <PageContainer
      title={lesson.title}
      description={`${lesson.traditionalTitle} — ${lesson.description}`}
    >
      <QuizSession lesson={lesson} quiz={quiz} />
    </PageContainer>
  );
}

export default function PracticeLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <PageContainer title="Đang tải bài luyện nghe">
          <LoadingState label="Đang tải nội dung bài luyện nghe..." />
        </PageContainer>
      }
    >
      <PracticeLessonContent params={params} />
    </Suspense>
  );
}
