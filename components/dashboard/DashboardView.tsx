"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { ALL_GRAMMAR, ALL_LESSONS, ALL_VOCABULARY } from "@/data";
import { cn, formatStudyDuration } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";
import { Pagination } from "@/components/common/Pagination";
import { ProgressBar } from "@/components/common/ProgressBar";
import { StudyActivity } from "@/components/progress/StudyActivity";
import type { TocflLevel } from "@/types";

const SHELF_PAGE_SIZE = 8;

export function DashboardView() {
  const { progress, settings, summary, isHydrated } = useProgress();
  const [shelfFilter, setShelfFilter] = useState<"ALL" | TocflLevel>("ALL");
  const [shelfPage, setShelfPage] = useState(1);

  const goalSeconds = settings.dailyGoalMinutes * 60;
  const recommended = summary.recommendedLesson;

  const visibleLessons = useMemo(() => {
    if (shelfFilter === "ALL") return ALL_LESSONS;
    return ALL_LESSONS.filter((lesson) => lesson.level === shelfFilter);
  }, [shelfFilter]);

  const shelfTotalPages = Math.max(1, Math.ceil(visibleLessons.length / SHELF_PAGE_SIZE));
  const safeShelfPage = Math.min(shelfPage, shelfTotalPages);
  const paginatedLessons = useMemo(() => {
    const start = (safeShelfPage - 1) * SHELF_PAGE_SIZE;
    return visibleLessons.slice(start, start + SHELF_PAGE_SIZE);
  }, [visibleLessons, safeShelfPage]);

  const activeLevelStats =
    shelfFilter === "ALL"
      ? {
          title: "Giáo trình Đương Đại 1 · TOCFL Band A (A1–A2)",
          subtitle:
            "Làm quen chữ Phồn thể Đài Loan từ giao tiếp cơ bản, mua sắm, gọi món đến sinh hoạt và học tập hằng ngày.",
          vocabCount: ALL_VOCABULARY.length,
          lessonCount: ALL_LESSONS.length,
          detailLabel: `A1: ${summary.levelStats.A1.totalVocabulary} từ · A2: ${summary.levelStats.A2.totalVocabulary} từ`,
        }
      : shelfFilter === "A1"
        ? {
            title: "TOCFL Band A1 · Sơ cấp Nhập môn (Bài 1–7)",
            subtitle:
              "Chào hỏi, gia đình, ăn uống, mua sắm, hỏi đường và các mẫu câu thiết yếu tại Đài Loan.",
            vocabCount: summary.levelStats.A1.totalVocabulary,
            lessonCount: summary.levelStats.A1.totalLessons,
            detailLabel: `${isHydrated ? summary.levelStats.A1.knownVocabulary : 0} từ đã nhớ`,
          }
        : {
            title: "TOCFL Band A2 · Sơ cấp Cơ bản (Bài 8–15)",
            subtitle:
              "Thời gian, thời tiết, phương tiện di chuyển, sức khỏe, sở thích và câu phức thường dùng.",
            vocabCount: summary.levelStats.A2.totalVocabulary,
            lessonCount: summary.levelStats.A2.totalLessons,
            detailLabel: `${isHydrated ? summary.levelStats.A2.knownVocabulary : 0} từ đã nhớ`,
          };

  return (
    <div className="space-y-12 pb-8">
      {/* 1. Hero Study Studio */}
      <section className="hero-backdrop relative overflow-hidden border-b border-[var(--color-border)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-[var(--color-gold-border)]/25 bg-[radial-gradient(circle,rgba(46,125,79,0.10)_0%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(217,164,65,0.10)_0%,transparent_70%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold-border)]/50 bg-[var(--color-gold-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink)]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-ink)] font-serif text-[11px] font-bold text-[#fffdf8]">
                  繁
                </span>
                <span>Phồn thể Đài Loan · Giáo trình Đương Đại 1 (TOCFL A1–A2)</span>
              </div>

              <h1 className="font-heading text-4xl font-extrabold leading-[1.1] tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-[54px]">
                Từ một chữ Hán,{" "}
                <span className="text-[var(--color-jade)]">
                  làm chủ tiếng Trung Phồn thể.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
                Tự học 15 bài Giáo trình Đương Đại 1 với từ vựng Phồn thể, thẻ ghi nhớ Flashcard, ngữ pháp tiếng Việt, audio MP3 chuẩn Đài Loan và bài tập tự chấm điểm.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/practice/${recommended.id}`}
                  className="cta-jade inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl px-6 py-3 text-base font-bold"
                >
                  <span>Tiếp tục: {recommended.title.split(":")[0]}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  href="/exercises"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-3 text-sm font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)]"
                >
                  <ClipboardCheck className="h-4 w-4 text-[var(--color-jade)]" aria-hidden="true" />
                  <span>Làm bài tập 5 dạng</span>
                </Link>

                <Link
                  href="/flashcards"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[var(--color-jade)] hover:underline"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Mở Flashcards</span>
                </Link>

                <Link
                  href="/speaking"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:text-[var(--color-jade)] hover:underline"
                >
                  <Mic className="h-4 w-4 text-[var(--color-jade)]" aria-hidden="true" />
                  <span>Luyện đọc phát âm</span>
                </Link>
              </div>
            </div>

            {/* Today's Study Studio Card */}
            <div className="lg:col-span-5">
              <div className="surface-elevated rounded-3xl border-[var(--color-gold-border)]/35 p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                      Nhịp học hôm nay
                    </h2>
                    <p className="text-xs text-[var(--color-muted)]">
                      Lưu trực tiếp trên thiết bị của bạn
                    </p>
                  </div>
                  <Link
                    href="/progress"
                    className="rounded-lg bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-jade)] hover:opacity-90"
                  >
                    Chi tiết →
                  </Link>
                </div>

                <div className="mt-4 rounded-2xl bg-[var(--color-paper)] p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--color-muted)]">
                    <span>Mục tiêu ngày</span>
                    <span className="tabular-nums font-bold text-[var(--color-ink)]">
                      {isHydrated ? formatStudyDuration(summary.todayStudySeconds) : "0 giây"} /{" "}
                      {settings.dailyGoalMinutes} phút
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <ProgressBar
                      value={isHydrated ? summary.todayStudySeconds : 0}
                      max={goalSeconds}
                      tone="jade"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
                    <div className="tabular-nums text-xl font-extrabold text-[var(--color-jade)]">
                      {isHydrated ? summary.knownVocabulary : 0}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[var(--color-muted)]">
                      Đã nhớ / {ALL_VOCABULARY.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
                    <div className="tabular-nums text-xl font-extrabold text-[var(--color-seal)]">
                      {isHydrated ? summary.dueVocabularyCount : 0}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[var(--color-muted)]">
                      Đến hạn ôn
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 text-center">
                    <div className="tabular-nums text-xl font-extrabold text-[var(--color-ink)]">
                      {isHydrated ? summary.completedLessons : 0}/{ALL_LESSONS.length}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[var(--color-muted)]">
                      Bài đạt chuẩn
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/vocabulary?level=${recommended.level}`}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                  >
                    Từ vựng {recommended.level}
                  </Link>
                  <Link
                    href="/review"
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-jade-soft)] px-3 text-xs font-bold text-[var(--color-jade)] hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ôn tập ngay</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Due Vocabulary Alert Strip */}
        {isHydrated && summary.dueVocabularyCount > 0 && (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-gold-border)]/50 bg-[var(--color-gold-soft)] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-seal)] text-white">
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                  Bạn có {summary.dueVocabularyCount} từ vựng đã đến hạn ôn tập
                </h2>
                <p className="text-sm text-[var(--color-muted)]">
                  Ôn lại ngay để giữ nhịp ghi nhớ giãn cách 1 ngày → 3 ngày → 7 ngày.
                </p>
              </div>
            </div>
            <Link
              href="/review"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
            >
              <span>Ôn tập ngay</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        )}

        {/* 2. How to Study — 3-Step Interactive Preview Cards */}
        <section aria-labelledby="how-to-study-heading" className="space-y-6">
          <div className="max-w-2xl">
            <h2
              id="how-to-study-heading"
              className="font-heading text-2xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-3xl"
            >
              Lộ trình tự học 3 bước trong mỗi bài
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted)] sm:text-base">
              Mỗi bài kết hợp từ vựng ngữ cảnh Đài Loan, thẻ lật Flashcard, ngữ pháp giải thích tiếng Việt và bài luyện tập tự chấm điểm.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Step 1 */}
            <Link
              href="/vocabulary"
              className="surface-card group flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-jade-soft)] text-xs font-extrabold text-[var(--color-jade)]">
                    1
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                    Từ vựng & Ngữ pháp
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  {ALL_VOCABULARY.length} từ Phồn thể kèm Pinyin, nghĩa Việt, ghi chú Đài Loan và {ALL_GRAMMAR.length} điểm ngữ pháp trọng tâm.
                </p>

                <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5">
                  <div className="flex items-center justify-between text-[11px] text-[var(--color-muted)]">
                    <span>Đương Đại 1 · Bài 1</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-soft)] px-2 py-0.5 font-semibold text-[var(--color-jade)]">
                      <Volume2 className="h-3 w-3" aria-hidden="true" />
                      zh-TW
                    </span>
                  </div>
                  <p className="hanzi mt-2 text-lg font-bold text-[var(--color-ink)]">
                    這是烏龍茶。
                  </p>
                  <p className="text-xs font-semibold text-[var(--color-jade)]">
                    Zhè shì wūlóng chá.
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    Đây là trà Ô Long.
                  </p>
                </div>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-jade)] group-hover:underline">
                <span>Mở kho từ vựng</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {/* Step 2 */}
            <Link
              href="/flashcards"
              className="surface-card group flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-jade-soft)] text-xs font-extrabold text-[var(--color-jade)]">
                    2
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                    Flashcard & Ôn giãn cách
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  Lật thẻ 2 mặt bằng phím tắt, ẩn/hiện Pinyin và nhắc ôn tự động sau 10 phút hoặc 1 → 3 → 7 ngày.
                </p>

                <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <span className="hanzi rounded-xl bg-[var(--color-jade-soft)] px-3 py-1.5 text-xl font-bold text-[var(--color-ink)]">
                      烏龍
                    </span>
                    <span className="hanzi rounded-xl bg-[var(--color-gold-soft)] px-3 py-1.5 text-xl font-bold text-[var(--color-ink)]">
                      茶
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[var(--color-ink)]">
                    wūlóng chá · Trà Ô Long
                  </p>
                  <div className="mt-2 flex justify-center gap-1.5 text-[10px] font-bold">
                    <span className="rounded-full bg-[var(--color-jade-soft)] px-2 py-0.5 text-[var(--color-jade)]">
                      ✓ Đã nhớ
                    </span>
                    <span className="rounded-full bg-[var(--color-danger-soft)] px-2 py-0.5 text-[var(--color-seal)]">
                      ↺ Ôn sau 10p
                    </span>
                  </div>
                </div>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-jade)] group-hover:underline">
                <span>Luyện thẻ Flashcards</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {/* Step 3 */}
            <Link
              href="/exercises"
              className="surface-card group flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-jade-soft)] text-xs font-extrabold text-[var(--color-jade)]">
                    3
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                    Nghe MP3 & Bài tập 5 dạng
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  Nghe trực tiếp MP3 sách giáo trình Đương Đại 1, làm quiz và 33 câu bài tập tổng hợp tự chấm điểm mỗi bài.
                </p>

                <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5">
                  <p className="hanzi text-xs font-semibold text-[var(--color-ink)]">
                    臺灣人喜歡喝什麼茶？
                  </p>
                  <div className="mt-2 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between rounded-lg border border-[var(--color-jade)]/40 bg-[var(--color-jade-soft)] px-2.5 py-1 font-semibold text-[var(--color-jade)]">
                      <span className="hanzi">A. 烏龍茶</span>
                      <span>✓</span>
                    </div>
                    <div className="rounded-lg border border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-2.5 py-1 text-[var(--color-ink)]">
                      <strong>Giải thích:</strong> Hội thoại 2 · Bài 1
                    </div>
                  </div>
                </div>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-jade)] group-hover:underline">
                <span>Làm bài tập ngay</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>

        {/* 3. Quick Access Modules */}
        <section aria-label="Công cụ học tập" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/vocabulary"
            className="surface-card flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--color-ink)]">Kho từ vựng</div>
              <div className="text-xs text-[var(--color-muted)]">
                {ALL_VOCABULARY.length} từ phồn thể + ví dụ
              </div>
            </div>
          </Link>

          <Link
            href="/grammar"
            className="surface-card flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--color-ink)]">Ngữ pháp trọng tâm</div>
              <div className="text-xs text-[var(--color-muted)]">
                {ALL_GRAMMAR.length} cấu trúc Đương Đại 1
              </div>
            </div>
          </Link>

          <Link
            href="/practice"
            className="surface-card flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-gold-soft)] text-[var(--color-gold)]">
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--color-ink)]">Luyện nghe & Quiz</div>
              <div className="text-xs text-[var(--color-muted)]">
                {ALL_LESSONS.length} bài hội thoại + MP3 SGK
              </div>
            </div>
          </Link>

          <Link
            href="/exercises"
            className="surface-card flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[var(--color-jade)] hover:shadow-md"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-danger-soft)] text-[var(--color-seal)]">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--color-ink)]">Bài tập tổng hợp</div>
              <div className="text-xs text-[var(--color-muted)]">
                {ALL_LESSONS.length} bài × 5 dạng tự chấm điểm
              </div>
            </div>
          </Link>
        </section>

        {/* 4. 3D Textbook Curriculum Shelf */}
        <section
          aria-labelledby="curriculum-shelf-heading"
          className="surface-card rounded-3xl p-5 sm:p-7 space-y-6"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2
                id="curriculum-shelf-heading"
                className="font-heading text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl"
              >
                Tủ giáo trình Đương Đại 1 · 15 bài học
              </h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Chọn từng bài học theo cấp độ TOCFL A1 (Bài 1–7) và A2 (Bài 8–15) để luyện nghe hoặc làm bài tập.
              </p>
            </div>

            <div
              role="group"
              aria-label="Lọc giáo trình theo cấp độ"
              className="inline-flex shrink-0 flex-wrap gap-1 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5 sm:flex-nowrap"
            >
              {(["ALL", "A1", "A2"] as const).map((lvl) => {
                const active = shelfFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setShelfFilter(lvl);
                      setShelfPage(1);
                    }}
                    className={cn(
                      "min-h-[38px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                      active
                        ? "bg-[var(--color-primary)] text-white shadow-xs"
                        : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                    )}
                  >
                    {lvl === "ALL"
                      ? `Tất cả (${ALL_LESSONS.length} bài)`
                      : `TOCFL ${lvl}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Band Overview Strip */}
          <div
            className={cn(
              "flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center",
              shelfFilter === "A2"
                ? "border border-[var(--color-gold-border)]/35 bg-[var(--color-gold-soft)]"
                : "border border-[var(--color-jade)]/20 bg-[var(--color-jade-soft)]"
            )}
          >
            <div className="space-y-1">
              <h3 className="font-heading text-lg font-bold text-[var(--color-ink)] sm:text-xl">
                {activeLevelStats.title}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-muted)]">
                {activeLevelStats.subtitle}
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <div className="font-heading tabular-nums text-3xl font-extrabold text-[var(--color-ink)]">
                {activeLevelStats.vocabCount}
              </div>
              <div className="text-xs font-semibold text-[var(--color-ink)]">
                từ vựng trọng tâm · {activeLevelStats.lessonCount} bài
              </div>
              <div className="text-[11px] text-[var(--color-muted)]">
                {activeLevelStats.detailLabel}
              </div>
            </div>
          </div>

          {/* 3D Textbook Cards Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedLessons.map((lesson) => {
              const lessonState = isHydrated
                ? progress.lessons[lesson.id]
                : undefined;
              const exerciseState = isHydrated
                ? progress.exercises?.[lesson.id]
                : undefined;
              const isA1 = lesson.level === "A1";
              const completed = Boolean(lessonState?.completed);

              return (
                <article
                  key={lesson.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4 transition-colors hover:border-[var(--color-jade)]"
                >
                  <div>
                    {/* 3D Textbook Cover */}
                    <Link
                      href={`/practice/${lesson.id}`}
                      className={cn(
                        "book-cover flex h-44 flex-col justify-between overflow-hidden p-4 text-white",
                        isA1
                          ? "bg-gradient-to-br from-[#237552] via-[#1a5c44] to-[#0f3f33]"
                          : "bg-gradient-to-br from-[#176468] via-[#124c52] to-[#0b3339]"
                      )}
                    >
                      {/* Bookmark Ribbon */}
                      <span
                        aria-hidden="true"
                        className="absolute right-3.5 top-0 h-7 w-3.5 rounded-b-sm bg-gradient-to-b from-[#f3dda8] to-[#c9a352] shadow-xs"
                      />

                      <div className="flex items-start justify-between pr-5">
                        <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs">
                          Đương Đại 1 · {lesson.level}
                        </span>
                      </div>

                      <div>
                        <div className="font-heading text-3xl font-extrabold leading-none tracking-tight text-white">
                          Bài {lesson.order}
                        </div>
                        <p className="hanzi mt-1.5 line-clamp-1 text-sm font-medium text-[#f3dda8]">
                          {lesson.traditionalTitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#183f37]">
                          {isA1 ? "Sơ cấp A1" : "Cơ bản A2"}
                        </span>
                        {completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#d9a441] px-2 py-0.5 text-[10px] font-extrabold text-[#183f37]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            {lessonState?.bestScore ?? 0}%
                          </span>
                        )}
                      </div>
                    </Link>

                    {/* Metadata below cover */}
                    <div className="mt-3.5 space-y-1.5">
                      <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-[var(--color-ink)]">
                        {lesson.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          {lesson.vocabularyIds.length} từ
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {lesson.estimatedMinutes} phút
                        </span>
                        {exerciseState?.completed && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-jade)]">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            BT {exerciseState.bestScore}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-2">
                    <Link
                      href={`/practice/${lesson.id}`}
                      className={cn(
                        "inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-95",
                        isA1 ? "bg-[#237552]" : "bg-[#155a5e]"
                      )}
                    >
                      <span>{lessonState ? "Học lại" : "Bắt đầu"}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/exercises/${lesson.id}`}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                    >
                      Bài tập
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={safeShelfPage}
            totalPages={shelfTotalPages}
            totalItems={visibleLessons.length}
            pageSize={SHELF_PAGE_SIZE}
            onPageChange={setShelfPage}
            itemLabel="bài học"
            scrollToTop={false}
          />
        </section>

        {/* 5. Dark Jade Banner — Spaced Repetition & Local Backup */}
        <section className="banner-emerald flex flex-col justify-between gap-6 rounded-3xl p-7 text-[#fffdf8] sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2.5">
            <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
              Ôn tập đều mỗi ngày, dữ liệu thuộc về bạn
            </h2>
            <p className="text-sm leading-relaxed text-[#b9cec6] sm:text-base">
              Không cần tạo tài khoản. Tiến độ học và lịch ôn từ vựng được lưu trên trình duyệt của bạn, có thể xuất tệp JSON sao lưu bất cứ lúc nào.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/review"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#f3dda8] px-5 py-3 text-sm font-extrabold text-[#183f37] transition-colors hover:bg-[#fff1cf]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Vào ôn tập</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/backup"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/15"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>Sao lưu JSON</span>
            </Link>
          </div>
        </section>

        {/* 6. Recent Activity */}
        {isHydrated && summary.recentSessions.length > 0 && (
          <StudyActivity sessions={summary.recentSessions.slice(0, 5)} />
        )}
      </div>
    </div>
  );
}
