"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  Sparkles,
  XCircle,
} from "lucide-react";
import { ALL_LESSON_EXERCISES } from "@/data";
import {
  PINYIN_TONE_BAR_GROUPS,
  convertNumericPinyinToDiacritics,
  countExerciseQuestions,
  gradeLessonExerciseSet,
} from "@/features/learning/exercise-engine";
import { useProgress } from "@/hooks/useProgress";
import { QUIZ_PASS_SCORE } from "@/lib/constants";
import {
  clearExerciseDraft,
  loadExerciseDraft,
  loadLastExerciseSubmission,
  saveExerciseDraft,
  saveLastExerciseSubmission,
  type ExerciseSubmissionRecord,
} from "@/lib/storage/exercise-draft";
import { cn } from "@/lib/utils";
import { AudioButton } from "@/components/audio/AudioButton";
import { ProgressBar } from "@/components/common/ProgressBar";
import { RubyText } from "./RubyText";
import type { LessonExerciseSet, RubySegment } from "@/types";

interface LessonExerciseWorksheetProps {
  exerciseSet: LessonExerciseSet;
}

type SectionFilter = "all" | "part1" | "part2" | "part3" | "part4" | "part5";

const SECTION_TABS: { key: SectionFilter; label: string }[] = [
  { key: "all", label: "Tất cả 5 dạng" },
  { key: "part1", label: "Dạng 1 · Pinyin & Hán tự" },
  { key: "part2", label: "Dạng 2 · Điền từ" },
  { key: "part3", label: "Dạng 3 · Sắp xếp" },
  { key: "part4", label: "Dạng 4 · Dịch thuật" },
  { key: "part5", label: "Dạng 5 · Đọc hiểu" },
];

export function LessonExerciseWorksheet({
  exerciseSet,
}: LessonExerciseWorksheetProps) {
  const { settings, progress, completeExercise } = useProgress();
  const [showPinyin, setShowPinyin] = useState<boolean>(settings.showPinyin);
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [orderSelections, setOrderSelections] = useState<Record<string, number[]>>({});
  const [focusedPinyinId, setFocusedPinyinId] = useState<string>(
    exerciseSet.part1WritePinyin[0]?.id ?? ""
  );
  const [submitted, setSubmitted] = useState(false);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [manualOverrides, setManualOverrides] = useState<Record<string, boolean>>({});
  const [showPassageTranslation, setShowPassageTranslation] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [lastSubmission, setLastSubmission] =
    useState<ExerciseSubmissionRecord | null>(null);
  const [isReviewingHistory, setIsReviewingHistory] = useState(false);

  const startedAtRef = useRef<number | null>(null);
  const answerKeyRef = useRef<HTMLDivElement | null>(null);
  const draftHydratedRef = useRef(false);

  useEffect(() => {
    startedAtRef.current = Date.now();
    draftHydratedRef.current = false;

    const draft = loadExerciseDraft(exerciseSet.lessonId);
    const savedSubmission = loadLastExerciseSubmission(exerciseSet.lessonId);
    const mode =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("mode")
        : null;

    queueMicrotask(() => {
      setLastSubmission(savedSubmission);

      if (mode === "review" && savedSubmission) {
        setAnswers(savedSubmission.answers);
        setOrderSelections(savedSubmission.orderSelections);
        setManualOverrides(savedSubmission.manualOverrides);
        setSubmitted(true);
        setIsReviewingHistory(true);
        setDraftRestored(false);
      } else if (mode === "new") {
        clearExerciseDraft(exerciseSet.lessonId);
        setAnswers({});
        setOrderSelections({});
        setManualOverrides({});
        setSubmitted(false);
        setIsReviewingHistory(false);
        setDraftRestored(false);
      } else if (draft) {
        setAnswers(draft.answers);
        setOrderSelections(draft.orderSelections);
        setManualOverrides(draft.manualOverrides);
        setSubmitted(draft.submitted);
        setIsReviewingHistory(false);
        setDraftRestored(
          Object.values(draft.answers).some((v) => v.trim().length > 0) ||
            draft.submitted
        );
      }
      draftHydratedRef.current = true;
    });
  }, [exerciseSet.id, exerciseSet.lessonId]);

  useEffect(() => {
    if (!draftHydratedRef.current || isReviewingHistory) return;
    saveExerciseDraft(exerciseSet.lessonId, {
      answers,
      orderSelections,
      manualOverrides,
      submitted,
    });
  }, [
    answers,
    exerciseSet.lessonId,
    isReviewingHistory,
    manualOverrides,
    orderSelections,
    submitted,
  ]);

  const totalQuestions = useMemo(
    () => countExerciseQuestions(exerciseSet),
    [exerciseSet]
  );

  const answeredCount = useMemo(() => {
    return Object.values(answers).filter((val) => val.trim().length > 0).length;
  }, [answers]);

  const gradedResult = useMemo(() => {
    if (!submitted) return null;
    return gradeLessonExerciseSet(exerciseSet, answers, manualOverrides);
  }, [submitted, exerciseSet, answers, manualOverrides]);

  const nextExercise = useMemo(
    () =>
      ALL_LESSON_EXERCISES.find(
        (item) => item.lessonNumber === exerciseSet.lessonNumber + 1
      ),
    [exerciseSet.lessonNumber]
  );

  const prevRecord = progress.exercises?.[exerciseSet.lessonId];

  const setAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handlePinyinBlur = (questionId: string) => {
    const current = answers[questionId] ?? "";
    if (!current.trim()) return;
    const converted = convertNumericPinyinToDiacritics(current);
    if (converted !== current) {
      setAnswer(questionId, converted);
    }
  };

  const insertToneChar = (char: string) => {
    if (!focusedPinyinId) return;
    const targetId = focusedPinyinId;
    setAnswers((prev) => ({
      ...prev,
      [targetId]: `${prev[targetId] ?? ""}${char}`,
    }));
  };

  const handleToggleOrderToken = (
    questionId: string,
    tokenIndex: number,
    tokens: RubySegment[]
  ) => {
    if (submitted) return;
    setOrderSelections((prev) => {
      const current = prev[questionId] ?? [];
      const next = current.includes(tokenIndex)
        ? current.filter((idx) => idx !== tokenIndex)
        : [...current, tokenIndex];
      const joined = next.map((idx) => tokens[idx]?.text ?? "").join("");
      setAnswer(questionId, joined);
      return { ...prev, [questionId]: next };
    });
  };

  const handleClearOrder = (questionId: string) => {
    if (submitted) return;
    setOrderSelections((prev) => ({ ...prev, [questionId]: [] }));
    setAnswer(questionId, "");
  };

  const handleSubmitWorksheet = () => {
    const normalizedAnswers: Record<string, string> = { ...answers };
    for (const q of exerciseSet.part1WritePinyin) {
      if (normalizedAnswers[q.id]?.trim()) {
        normalizedAnswers[q.id] = convertNumericPinyinToDiacritics(
          normalizedAnswers[q.id]
        );
      }
    }
    setAnswers(normalizedAnswers);
    setSubmitted(true);
    setIsReviewingHistory(false);

    const result = gradeLessonExerciseSet(
      exerciseSet,
      normalizedAnswers,
      manualOverrides
    );
    saveLastExerciseSubmission(exerciseSet.lessonId, {
      answers: normalizedAnswers,
      orderSelections,
      manualOverrides,
      score: result.percentage,
    });
    setLastSubmission({
      answers: normalizedAnswers,
      orderSelections,
      manualOverrides,
      score: result.percentage,
      submittedAt: new Date().toISOString(),
    });
    const startedAt = startedAtRef.current ?? Date.now();
    const durationSeconds = Math.max(
      10,
      Math.round((Date.now() - startedAt) / 1000)
    );
    completeExercise(
      exerciseSet.lessonId,
      result.percentage,
      durationSeconds,
      totalQuestions
    );
  };

  const handleReset = () => {
    clearExerciseDraft(exerciseSet.lessonId);
    setAnswers({});
    setOrderSelections({});
    setManualOverrides({});
    setSubmitted(false);
    setIsReviewingHistory(false);
    setOnlyWrong(false);
    setShowPassageTranslation(false);
    setDraftRestored(false);
    startedAtRef.current = Date.now();
  };

  const handleEnterReviewHistory = () => {
    if (!lastSubmission) return;
    setAnswers(lastSubmission.answers);
    setOrderSelections(lastSubmission.orderSelections);
    setManualOverrides(lastSubmission.manualOverrides);
    setSubmitted(true);
    setIsReviewingHistory(true);
    setOnlyWrong(false);
  };

  const handleExitReviewHistory = () => {
    const draft = loadExerciseDraft(exerciseSet.lessonId);
    setIsReviewingHistory(false);
    setOnlyWrong(false);
    if (draft && !draft.submitted) {
      setAnswers(draft.answers);
      setOrderSelections(draft.orderSelections);
      setManualOverrides(draft.manualOverrides);
      setSubmitted(false);
      setDraftRestored(true);
    } else {
      handleReset();
    }
  };

  const handleManualOverride = (questionId: string, isCorrect: boolean) => {
    const nextOverrides = { ...manualOverrides, [questionId]: isCorrect };
    setManualOverrides(nextOverrides);
    const updated = gradeLessonExerciseSet(exerciseSet, answers, nextOverrides);
    saveLastExerciseSubmission(exerciseSet.lessonId, {
      answers,
      orderSelections,
      manualOverrides: nextOverrides,
      score: updated.percentage,
    });
    setLastSubmission({
      answers,
      orderSelections,
      manualOverrides: nextOverrides,
      score: updated.percentage,
      submittedAt: new Date().toISOString(),
    });
    completeExercise(exerciseSet.lessonId, updated.percentage, 10, totalQuestions);
  };

  const showSection = (part: Exclude<SectionFilter, "all">) =>
    sectionFilter === "all" || sectionFilter === part;

  const shouldShowQuestion = (questionId: string) =>
    !submitted || !onlyWrong || !gradedResult?.itemResults[questionId];

  return (
    <div className="space-y-6">
      {/* Top breadcrumb & controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/exercises"
          className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Danh sách bài tập</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isReviewingHistory ? (
            <>
              <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-gold)]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đang xem lại bài đã nộp</span>
              </span>
              <button
                type="button"
                onClick={handleExitReviewHistory}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quay lại bài đang làm</span>
              </button>
            </>
          ) : (
            <>
              {answeredCount > 0 && (
                <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--color-jade-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-jade)]">
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {draftRestored ? "Đã khôi phục bài làm" : "Đã tự động lưu"}
                  </span>
                </span>
              )}

              {!submitted && lastSubmission && (
                <button
                  type="button"
                  onClick={handleEnterReviewHistory}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-jade)] hover:text-[var(--color-jade)]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xem lại bài đã làm</span>
                </button>
              )}
            </>
          )}

          {answeredCount > 0 && !submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:border-[var(--color-seal)] hover:text-[var(--color-seal)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Làm lại</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPinyin((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)]"
          >
            {showPinyin ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ẩn Pinyin gợi ý</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hiện Pinyin gợi ý</span>
              </>
            )}
          </button>

          <Link
            href={`/practice/${exerciseSet.lessonId}`}
            className="inline-flex min-h-[40px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)]"
          >
            Luyện nghe Bài {exerciseSet.lessonNumber}
          </Link>
        </div>
      </div>

      {/* Worksheet Header */}
      <header className="surface-elevated rounded-3xl border-[var(--color-gold-border)]/35 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-jade-soft)] px-3 py-1 text-xs font-bold text-[var(--color-jade)]">
                <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                BÀI {exerciseSet.lessonNumber} · TOCFL {exerciseSet.level}
              </span>
              {prevRecord && (
                <span className="rounded-full bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-gold)]">
                  Điểm cao nhất trước đây: {prevRecord.bestScore}%
                </span>
              )}
            </div>
            <h1 className="mt-2.5 font-heading text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl">
              {exerciseSet.title}
            </h1>
            <p className="hanzi mt-0.5 text-base font-medium text-[var(--color-jade)]">
              {exerciseSet.traditionalTitle}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:min-w-[260px]">
            <ProgressBar
              value={answeredCount}
              max={totalQuestions}
              label={`Đã điền: ${answeredCount}/${totalQuestions} câu`}
              showValue
              tone={submitted && gradedResult && gradedResult.percentage >= QUIZ_PASS_SCORE ? "jade" : "primary"}
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitWorksheet}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
                >
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Nộp bài & Chấm điểm</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOnlyWrong((prev) => !prev)}
                    className={cn(
                      "inline-flex min-h-[40px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold",
                      onlyWrong
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-ink)]"
                    )}
                  >
                    {onlyWrong ? "Hiện tất cả câu" : "Chỉ xem câu sai"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Làm lại bài tập</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Section filter pills */}
        <div className="mt-5 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSectionFilter(tab.key)}
              className={cn(
                "min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                sectionFilter === tab.key
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Score Banner + Quick Answer Key jump when submitted */}
      {submitted && gradedResult && (
        <section
          ref={answerKeyRef}
          className="surface-card rounded-2xl border-2 border-[var(--color-primary)] p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                Kết quả tự luyện
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--color-ink)]">
                ĐÁP ÁN BÀI {exerciseSet.lessonNumber} · {gradedResult.totalCorrect}/{gradedResult.totalQuestions} câu đúng ({gradedResult.percentage}%)
              </h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Quy đổi thang 10:{" "}
                <strong className="text-[var(--color-ink)]">
                  {gradedResult.score10}/10
                </strong>{" "}
                ·{" "}
                {gradedResult.percentage >= QUIZ_PASS_SCORE
                  ? "Xuất sắc! Bạn đã vượt qua ngưỡng đạt bài học."
                  : "Hãy xem phần giải thích bên dưới hoặc lọc các câu sai để ôn lại nhé."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {gradedResult.parts.map((part) => (
                <div
                  key={part.key}
                  className="rounded-xl bg-[var(--color-paper-alt)] px-3 py-2 text-center"
                >
                  <p className="text-[11px] font-medium text-[var(--color-muted)]">
                    {part.key.replace("part", "Dạng ")}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--color-ink)] tabular-nums">
                    {part.correct}/{part.total}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">
            {nextExercise && (
              <Link
                href={`/exercises/${nextExercise.lessonId}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-dark)]"
              >
                <span>Làm tiếp Bài {nextExercise.lessonNumber}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/progress"
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[var(--color-border-strong)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)]"
            >
              Xem tiến độ học
            </Link>
          </div>
        </section>
      )}

      {/* ==================== DẠNG 1 ==================== */}
      {showSection("part1") && (
        <section className="surface-card space-y-6 rounded-2xl p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Dạng 1: Cho chữ Hán, viết Pinyin & Chọn chữ Hán (10 câu)
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              A. Bạn hãy viết đầy đủ Pinyin (kèm dấu thanh) cho các từ sau — có thể gõ số thanh (VD:{" "}
              <code className="rounded bg-[var(--color-paper-alt)] px-1.5 py-0.5 text-xs">
                lao3shi1
              </code>{" "}
              tự đổi thành <code className="rounded bg-[var(--color-paper-alt)] px-1.5 py-0.5 text-xs">lǎoshī</code>) hoặc bấm phím thanh điệu bên dưới.
            </p>
          </div>

          {!submitted && (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-paper-alt)] p-3">
              <p className="mb-2 text-xs font-medium text-[var(--color-muted)]">
                Thanh công cụ chèn dấu thanh nhanh vào ô đang chọn:
              </p>
              <div className="flex flex-wrap gap-2">
                {PINYIN_TONE_BAR_GROUPS.map((group, gIdx) => (
                  <div key={gIdx} className="flex gap-1">
                    {group.map((char) => (
                      <button
                        key={char}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => insertToneChar(char)}
                        className="min-h-[32px] min-w-[30px] rounded-md border border-[var(--color-border-strong)] bg-[var(--color-card)] px-1.5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                      >
                        {char}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Part 1A */}
          <div className="space-y-3">
            {exerciseSet.part1WritePinyin.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const isOk = gradedResult?.itemResults[q.id];
              const missingTone = gradedResult?.missingToneIds[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)] bg-[var(--color-card)]"
                  )}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[var(--color-muted)]">
                        {idx + 1}.
                      </span>
                      <span className="hanzi text-2xl font-bold text-[var(--color-ink)]">
                        {q.traditional}
                      </span>
                      <AudioButton text={q.traditional} compact label={`Nghe ${q.traditional}`} />
                      {submitted && (
                        <span className="text-xs text-[var(--color-muted)]">
                          ({q.meaning})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 items-center gap-2 sm:max-w-sm">
                      <input
                        type="text"
                        value={answers[q.id] ?? ""}
                        onFocus={() => setFocusedPinyinId(q.id)}
                        onBlur={() => handlePinyinBlur(q.id)}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        disabled={submitted}
                        placeholder="Nhập Pinyin kèm dấu thanh..."
                        aria-label={`Pinyin cho ${q.traditional}`}
                        className="min-h-[42px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-80"
                      />
                      {submitted &&
                        (isOk ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-jade)]" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-5 w-5 shrink-0 text-[var(--color-seal)]" aria-hidden="true" />
                        ))}
                    </div>
                  </div>

                  {submitted && (
                    <div className="mt-2.5 border-t border-[var(--color-border)] pt-2 text-xs text-[var(--color-muted)]">
                      {missingTone && (
                        <p className="mb-1 font-semibold text-[var(--color-seal)]">
                          Chú ý: Bạn viết đúng chữ cái nhưng còn thiếu hoặc sai dấu thanh điệu!
                        </p>
                      )}
                      <p>
                        <strong className="text-[var(--color-ink)]">
                          Đáp án: {q.correctPinyin}
                        </strong>{" "}
                        · {q.meaning} | Giải thích: {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Part 1B */}
          <div className="border-t border-[var(--color-border)] pt-5">
            <h3 className="text-base font-bold text-[var(--color-ink)]">
              B: Chọn đáp án chữ Hán chính xác cho ý nghĩa được hỏi (5 câu)
            </h3>
            <div className="mt-3 space-y-4">
              {exerciseSet.part1ChooseHanzi.map((q, idx) => {
                if (!shouldShowQuestion(q.id)) return null;
                const selected = answers[q.id] ?? "";
                const isOk = gradedResult?.itemResults[q.id];

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[var(--color-border)] p-4"
                  >
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      {idx + 1}. Từ nào dưới đây có nghĩa là{" "}
                      <span className="text-[var(--color-primary)]">
                        &ldquo;{q.meaningPrompt}&rdquo;
                      </span>
                      ?
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {q.options.map((opt) => {
                        const isPicked = selected === opt.id;
                        const isAnswer = opt.id === q.correctAnswer;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswer(q.id, opt.id)}
                            className={cn(
                              "flex min-h-[60px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                              !submitted && isPicked
                                ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                                : "border-[var(--color-border-strong)] bg-[var(--color-card)] hover:border-[var(--color-primary)]",
                              submitted &&
                                isAnswer &&
                                "border-[var(--color-jade)] bg-[var(--color-jade-soft)]",
                              submitted &&
                                isPicked &&
                                !isAnswer &&
                                "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                            )}
                          >
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-paper-alt)] text-xs font-bold text-[var(--color-ink)]">
                              {opt.id}
                            </span>
                            <div className="flex flex-col">
                              {showPinyin && opt.pinyin && (
                                <span className="text-xs text-[var(--color-muted)]">
                                  {opt.pinyin}
                                </span>
                              )}
                              <span className="hanzi text-lg font-bold text-[var(--color-ink)]">
                                {opt.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <p className="mt-3 text-xs text-[var(--color-muted)]">
                        <span
                          className={cn(
                            "font-bold",
                            isOk
                              ? "text-[var(--color-jade)]"
                              : "text-[var(--color-seal)]"
                          )}
                        >
                          {isOk ? "Đúng" : "Chưa đúng"} · Đáp án {q.correctAnswer}.{" "}
                        </span>
                        | Giải thích: {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ==================== DẠNG 2 ==================== */}
      {showSection("part2") && (
        <section className="surface-card space-y-4 rounded-2xl p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Dạng 2: Điền từ còn thiếu vào chỗ trống (5 câu)
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Chọn đáp án A, B, C hoặc D phù hợp nhất về ngữ nghĩa và cấu trúc ngữ pháp.
            </p>
          </div>

          <div className="space-y-4">
            {exerciseSet.part2FillBlank.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const selected = answers[q.id] ?? "";
              const pickedOption = q.options.find((opt) => opt.id === selected);
              const isOk = gradedResult?.itemResults[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)]"
                  )}
                >
                  <div className="flex flex-wrap items-baseline gap-1 text-xl font-semibold text-[var(--color-ink)]">
                    <span className="mr-1.5 font-sans text-sm font-bold text-[var(--color-muted)]">
                      {idx + 1}.
                    </span>
                    <RubyText segments={q.segmentsBefore} showPinyin={showPinyin} />
                    <span className="hanzi mx-1.5 inline-flex min-w-[68px] items-center justify-center border-b-2 border-[var(--color-primary)] px-2 text-center font-bold text-[var(--color-primary)]">
                      {pickedOption ? pickedOption.label : "______"}
                    </span>
                    <RubyText segments={q.segmentsAfter} showPinyin={showPinyin} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.id;
                      const isAnswer = opt.id === q.correctAnswer;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswer(q.id, opt.id)}
                          className={cn(
                            "flex min-h-[56px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors",
                            !submitted && isPicked
                              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                              : "border-[var(--color-border-strong)] bg-[var(--color-card)] hover:border-[var(--color-primary)]",
                            submitted &&
                              isAnswer &&
                              "border-[var(--color-jade)] bg-[var(--color-jade-soft)]",
                            submitted &&
                              isPicked &&
                              !isAnswer &&
                              "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          )}
                        >
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--color-paper-alt)] text-xs font-bold">
                            {opt.id}
                          </span>
                          <span className="flex flex-col">
                            {showPinyin && opt.pinyin && (
                              <span className="text-[11px] text-[var(--color-muted)]">
                                {opt.pinyin}
                              </span>
                            )}
                            <span className="hanzi text-base font-bold text-[var(--color-ink)]">
                              {opt.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p className="mt-3 text-xs text-[var(--color-muted)]">
                      <span
                        className={cn(
                          "font-bold",
                          isOk
                            ? "text-[var(--color-jade)]"
                            : "text-[var(--color-primary)]"
                        )}
                      >
                        {isOk ? "Đúng" : "Chưa đúng"} · Đáp án {q.correctAnswer}.{" "}
                        {q.options.find((o) => o.id === q.correctAnswer)?.label}
                      </span>{" "}
                      | Giải thích: {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== DẠNG 3 ==================== */}
      {showSection("part3") && (
        <section className="surface-card space-y-4 rounded-2xl p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Dạng 3: Sắp xếp các từ thành câu hoàn chỉnh (5 câu)
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Bấm lần lượt vào các mảnh từ theo đúng trật tự câu, hoặc gõ trực tiếp vào ô kết quả bên dưới.
            </p>
          </div>

          <div className="space-y-4">
            {exerciseSet.part3SentenceOrder.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const selectedIndices = orderSelections[q.id] ?? [];
              const isOk = gradedResult?.itemResults[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)]"
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[var(--color-muted)]">
                      {idx + 1}.
                    </span>
                    {q.tokens.map((tok, tIdx) => {
                      const used = selectedIndices.includes(tIdx);
                      return (
                        <React.Fragment key={tIdx}>
                          <button
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              handleToggleOrderToken(q.id, tIdx, q.tokens)
                            }
                            className={cn(
                              "inline-flex min-h-[46px] flex-col items-center justify-center rounded-xl border px-3 py-1.5 transition-colors",
                              used
                                ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                                : "border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                            )}
                          >
                            {showPinyin && tok.pinyin && (
                              <span className="text-[11px] leading-tight text-[var(--color-muted)]">
                                {tok.pinyin}
                              </span>
                            )}
                            <span className="hanzi text-lg font-semibold">
                              {tok.text}
                            </span>
                          </button>
                          {tIdx < q.tokens.length - 1 && (
                            <span className="text-sm text-[var(--color-muted)]">/</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      lang="zh-Hant"
                      value={answers[q.id] ?? ""}
                      onChange={(e) => setAnswer(q.id, e.target.value)}
                      disabled={submitted}
                      placeholder="Câu sắp xếp của bạn sẽ hiện ở đây..."
                      aria-label={`Câu sắp xếp ${idx + 1}`}
                      className="hanzi min-h-[44px] flex-1 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-2 text-lg text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-85"
                    />
                    {!submitted && (
                      <button
                        type="button"
                        onClick={() => handleClearOrder(q.id)}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                      >
                        Xóa câu
                      </button>
                    )}
                  </div>

                  {submitted && (
                    <div className="mt-3 space-y-1 border-t border-[var(--color-border)] pt-2 text-xs text-[var(--color-muted)]">
                      <p>
                        <span
                          className={cn(
                            "font-bold",
                            isOk
                              ? "text-[var(--color-jade)]"
                              : "text-[var(--color-seal)]"
                          )}
                        >
                          {isOk ? "Đúng" : "Sai"} · Đáp án chuẩn:{" "}
                        </span>
                        <span className="hanzi text-sm font-bold text-[var(--color-ink)]">
                          {q.correctSentence}
                        </span>{" "}
                        ({q.pinyin})
                      </p>
                      <p>
                        Nghĩa: <em>{q.vietnamese}</em> | Giải thích: {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== DẠNG 4 ==================== */}
      {showSection("part4") && (
        <section className="surface-card space-y-6 rounded-2xl p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Dạng 4: Dịch thuật (10 câu)
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Hoàn thành 5 câu Việt → Trung Phồn thể và 5 câu Trung → Việt. Sau khi nộp bài, bạn có thể bấm nút đối chiếu lại nếu cách diễn đạt của bạn tương đương nghĩa.
            </p>
          </div>

          {/* 4A */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[var(--color-ink)]">
              A. Dịch từ tiếng Việt sang tiếng Trung (5 câu)
            </h3>
            {exerciseSet.part4ViToZh.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const isOk = gradedResult?.itemResults[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)]"
                  )}
                >
                  <p className="text-sm font-semibold text-[var(--color-ink)]">
                    {idx + 1}. {q.vietnamese}
                  </p>
                  <input
                    type="text"
                    lang="zh-Hant"
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder="Nhập câu tiếng Trung Phồn thể..."
                    aria-label={`Dịch câu Việt-Trung ${idx + 1}`}
                    className="hanzi mt-2.5 min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-2 text-base text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-85"
                  />

                  {submitted && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-[var(--color-border)] pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs text-[var(--color-muted)]">
                        <p>
                          <span
                            className={cn(
                              "font-bold",
                              isOk
                                ? "text-[var(--color-jade)]"
                                : "text-[var(--color-seal)]"
                            )}
                          >
                            {isOk ? "Đúng" : "Sai"} · Đáp án mẫu:{" "}
                          </span>
                          <span className="hanzi text-sm font-bold text-[var(--color-ink)]">
                            {q.correctChinese}
                          </span>{" "}
                          ({q.pinyin})
                        </p>
                        <p className="mt-0.5">Giải thích: {q.explanation}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <AudioButton text={q.correctChinese} compact label="Nghe đáp án" />
                        <button
                          type="button"
                          onClick={() => handleManualOverride(q.id, !isOk)}
                          className="min-h-[34px] rounded-lg border border-[var(--color-border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                        >
                          {isOk ? "Đánh dấu sai" : "Tính đúng (ý tương đương)"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 4B */}
          <div className="space-y-3 border-t border-[var(--color-border)] pt-5">
            <h3 className="text-base font-bold text-[var(--color-ink)]">
              B. Dịch từ tiếng Trung sang tiếng Việt (5 câu)
            </h3>
            {exerciseSet.part4ZhToVi.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const isOk = gradedResult?.itemResults[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)]"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2 text-xl font-semibold text-[var(--color-ink)]">
                      <span className="font-sans text-sm font-bold text-[var(--color-muted)]">
                        {idx + 1}.
                      </span>
                      <RubyText segments={q.segments} showPinyin={showPinyin} />
                    </div>
                    <AudioButton text={q.traditional} compact label={`Nghe câu ${idx + 1}`} />
                  </div>

                  <input
                    type="text"
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder="Nhập nghĩa tiếng Việt..."
                    aria-label={`Dịch câu Trung-Việt ${idx + 1}`}
                    className="mt-2.5 min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-85"
                  />

                  {submitted && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-[var(--color-border)] pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs text-[var(--color-muted)]">
                        <p>
                          <span
                            className={cn(
                              "font-bold",
                              isOk
                                ? "text-[var(--color-jade)]"
                                : "text-[var(--color-seal)]"
                            )}
                          >
                            {isOk ? "Đúng" : "Cần kiểm tra lại"} · Đáp án mẫu:{" "}
                          </span>
                          <strong className="text-[var(--color-ink)]">
                            {q.sampleVietnamese}
                          </strong>
                        </p>
                        <p className="mt-0.5">Giải thích: {q.explanation}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleManualOverride(q.id, !isOk)}
                        className="min-h-[34px] shrink-0 rounded-lg border border-[var(--color-border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                      >
                        {isOk ? "Đánh dấu sai" : "Tính đúng (ý tương đương)"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== DẠNG 5 ==================== */}
      {showSection("part5") && (
        <section className="surface-card space-y-5 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Dạng 5: Đọc hiểu đoạn văn ngắn và trả lời câu hỏi (3 câu)
              </h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Đọc kỹ đoạn văn (có thể bật/tắt Pinyin gợi ý hoặc nghe đọc mẫu) rồi chọn đáp án đúng.
              </p>
            </div>
            <AudioButton
              text={exerciseSet.part5Passage.plainTraditional}
              label="Nghe đoạn văn"
            />
          </div>

          <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-paper-alt)] p-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
              Đoạn văn
            </p>
            <div className="text-xl font-medium leading-loose text-[var(--color-ink)]">
              <RubyText
                segments={exerciseSet.part5Passage.segments}
                showPinyin={showPinyin}
              />
            </div>

            {submitted && (
              <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                <button
                  type="button"
                  onClick={() => setShowPassageTranslation((prev) => !prev)}
                  className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  {showPassageTranslation
                    ? "Ẩn bản dịch tiếng Việt"
                    : "Xem bản dịch tiếng Việt tham khảo"}
                </button>
                {showPassageTranslation && (
                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    {exerciseSet.part5Passage.vietnameseTranslation}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-[var(--color-ink)]">
              Câu hỏi đọc hiểu:
            </h3>
            {exerciseSet.part5Questions.map((q, idx) => {
              if (!shouldShowQuestion(q.id)) return null;
              const selected = answers[q.id] ?? "";
              const isOk = gradedResult?.itemResults[q.id];

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4",
                    submitted
                      ? isOk
                        ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)]/40"
                        : "border-[var(--color-seal)] bg-[var(--color-danger-soft)]/50"
                      : "border-[var(--color-border)]"
                  )}
                >
                  <div className="flex flex-wrap items-baseline gap-1 text-lg font-semibold text-[var(--color-ink)]">
                    <span className="mr-1 font-sans text-sm font-bold text-[var(--color-muted)]">
                      {idx + 1}.
                    </span>
                    <RubyText segments={q.promptSegments} showPinyin={showPinyin} />
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.id;
                      const isAnswer = opt.id === q.correctAnswer;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswer(q.id, opt.id)}
                          className={cn(
                            "flex min-h-[54px] items-center gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors",
                            !submitted && isPicked
                              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                              : "border-[var(--color-border-strong)] bg-[var(--color-card)] hover:border-[var(--color-primary)]",
                            submitted &&
                              isAnswer &&
                              "border-[var(--color-jade)] bg-[var(--color-jade-soft)]",
                            submitted &&
                              isPicked &&
                              !isAnswer &&
                              "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          )}
                        >
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-paper-alt)] text-xs font-bold">
                            {opt.id}
                          </span>
                          <span className="flex flex-col">
                            {showPinyin && opt.pinyin && (
                              <span className="text-[11px] text-[var(--color-muted)]">
                                {opt.pinyin}
                              </span>
                            )}
                            <span className="hanzi text-base font-bold text-[var(--color-ink)]">
                              {opt.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p className="mt-3 text-xs text-[var(--color-muted)]">
                      <span
                        className={cn(
                          "font-bold",
                          isOk
                            ? "text-[var(--color-jade)]"
                            : "text-[var(--color-primary)]"
                        )}
                      >
                        {isOk ? "Đúng" : "Chưa đúng"} · Đáp án {q.correctAnswer}.{" "}
                      </span>
                      | Giải thích: {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Submit / Answer Key Sheet */}
      {!submitted ? (
        <div className="surface-card flex flex-col items-center justify-between gap-4 rounded-2xl p-6 sm:flex-row">
          <div>
            <p className="text-base font-bold text-[var(--color-ink)]">
              Hoàn thành {answeredCount}/{totalQuestions} câu hỏi
            </p>
            <p className="text-sm text-[var(--color-muted)]">
              Nhấn Nộp bài để chấm điểm ngay và mở bảng Đáp án chi tiết từng câu.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSubmitWorksheet}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--color-primary-dark)] sm:w-auto"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Nộp bài & Chấm điểm</span>
          </button>
        </div>
      ) : (
        <section className="surface-card space-y-5 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">
              ĐÁP ÁN BÀI {exerciseSet.lessonNumber} (TỔNG HỢP CHI TIẾT)
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-dark)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Làm lại bài tập</span>
            </button>
          </div>

          <div className="space-y-4 text-sm text-[var(--color-ink)]">
            <div>
              <p className="font-bold">Dạng 1:</p>
              <p className="mt-1">
                <strong>A:</strong>{" "}
                {exerciseSet.part1WritePinyin
                  .map((q, i) => `${i + 1}. ${q.correctPinyin} (${q.traditional})`)
                  .join("; ")}
              </p>
              <p className="mt-1">
                <strong>B:</strong>{" "}
                {exerciseSet.part1ChooseHanzi
                  .map(
                    (q, i) =>
                      `${i + 1}-${q.correctAnswer} (${q.options.find((o) => o.id === q.correctAnswer)?.label ?? ""})`
                  )
                  .join(", ")}
              </p>
            </div>

            <div>
              <p className="font-bold">Dạng 2:</p>
              <ul className="mt-1 space-y-1">
                {exerciseSet.part2FillBlank.map((q, i) => {
                  const ans = q.options.find((o) => o.id === q.correctAnswer);
                  return (
                    <li key={q.id}>
                      <strong>
                        {i + 1}. {q.correctAnswer}.{" "}
                        <span className="hanzi">{ans?.label}</span>
                      </strong>{" "}
                      | Giải thích: {q.explanation}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <p className="font-bold">Dạng 3:</p>
              <ul className="mt-1 space-y-1">
                {exerciseSet.part3SentenceOrder.map((q, i) => (
                  <li key={q.id}>
                    <strong>
                      {i + 1}. <span className="hanzi">{q.correctSentence}</span>
                    </strong>{" "}
                    ({q.vietnamese}) | Giải thích: {q.explanation}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-bold">Dạng 4:</p>
              <ul className="mt-1 space-y-1">
                {exerciseSet.part4ViToZh.map((q, i) => (
                  <li key={q.id}>
                    <strong>
                      A{i + 1}. <span className="hanzi">{q.correctChinese}</span>
                    </strong>{" "}
                    | Giải thích: {q.explanation}
                  </li>
                ))}
                {exerciseSet.part4ZhToVi.map((q, i) => (
                  <li key={q.id}>
                    <strong>
                      B{i + 1}. {q.sampleVietnamese}
                    </strong>{" "}
                    | Giải thích: {q.explanation}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-bold">Dạng 5:</p>
              <ul className="mt-1 space-y-1">
                {exerciseSet.part5Questions.map((q, i) => {
                  const ans = q.options.find((o) => o.id === q.correctAnswer);
                  return (
                    <li key={q.id}>
                      <strong>
                        {i + 1}. {q.correctAnswer}.{" "}
                        <span className="hanzi">{ans?.label}</span>
                      </strong>{" "}
                      | Giải thích: {q.explanation}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
