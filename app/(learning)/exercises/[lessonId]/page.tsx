import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_LESSON_EXERCISES, getExerciseSetByLessonId } from "@/data";
import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { LessonExerciseWorksheet } from "@/components/exercises/LessonExerciseWorksheet";

export function generateStaticParams() {
  return ALL_LESSON_EXERCISES.map((exSet) => ({ lessonId: exSet.lessonId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const exSet = getExerciseSetByLessonId(lessonId);
  if (!exSet) {
    return { title: "Không tìm thấy bài tập" };
  }
  return {
    title: `Bài tập · ${exSet.title}`,
    description: `Bài tập tự luyện 5 dạng cho ${exSet.title} (${exSet.traditionalTitle}).`,
  };
}

async function ExerciseLessonContent({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const exerciseSet = getExerciseSetByLessonId(lessonId);

  if (!exerciseSet) {
    notFound();
  }

  return (
    <PageContainer
      title={`Bài tập · ${exerciseSet.title}`}
      description={`${exerciseSet.traditionalTitle} — Phiếu bài tập 5 dạng có chấm điểm và giải thích đáp án.`}
    >
      <LessonExerciseWorksheet exerciseSet={exerciseSet} />
    </PageContainer>
  );
}

export default function ExerciseLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <PageContainer title="Đang tải bài tập">
          <LoadingState label="Đang tải phiếu bài tập 5 dạng..." />
        </PageContainer>
      }
    >
      <ExerciseLessonContent params={params} />
    </Suspense>
  );
}
