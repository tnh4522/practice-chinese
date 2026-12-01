"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import {
  ALL_LESSONS,
  getAudioTrackContent,
  getVocabularyByLessonId,
} from "@/data";
import {
  buildComprehensiveQuestions,
  buildQuestionsForTrack,
  calculateQuizScore,
  checkQuizAnswer,
} from "@/features/learning/quiz-engine";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import { ProgressBar } from "@/components/common/ProgressBar";
import { MultipleChoiceQuestion } from "./MultipleChoiceQuestion";
import { FillBlankQuestion } from "./FillBlankQuestion";
import { QuizResult } from "./QuizResult";
import { ListeningTrackPlayer } from "./ListeningTrackPlayer";
import type { Lesson, Quiz } from "@/types";

interface QuizSessionProps {
  lesson: Lesson;
  quiz: Quiz;
}

export function QuizSession({ lesson, quiz }: QuizSessionProps) {
  const { settings, completeQuiz, rateVocabulary } = useProgress();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [finalDuration, setFinalDuration] = useState(0);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    lesson.audioTracks?.[0]?.id ?? ""
  );
  const startTimeRef = useRef<number | null>(null);

  React.useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const lessonVocab = useMemo(
    () => getVocabularyByLessonId(lesson.id),
    [lesson.id]
  );

  const nextLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.order === lesson.order + 1),
    [lesson.order]
  );

  const audioTracks = useMemo(() => lesson.audioTracks ?? [], [lesson.audioTracks]);
  const currentTrack =
    audioTracks.find((track) => track.id === selectedTrackId) ??
    audioTracks[0] ??
    null;
  const matchingDialogue = currentTrack
    ? lesson.dialogues?.find((d) => d.audioSrc === currentTrack.src)
    : lesson.dialogues?.[0];
  const trackContent = currentTrack
    ? getAudioTrackContent(currentTrack.id)
    : undefined;

  const { questions, isTrackSpecific } = useMemo(() => {
    if (!currentTrack) {
      return {
        questions: buildComprehensiveQuestions({
          lessonId: lesson.id,
          fallbackQuestions: quiz.questions,
          lessonVocab,
          dialogues: lesson.dialogues,
        }),
        isTrackSpecific: false,
      };
    }
    return buildQuestionsForTrack({
      trackId: currentTrack.id,
      trackTitle: currentTrack.title,
      isDefaultTrack: currentTrack.id === audioTracks[0]?.id,
      matchingDialogue,
      trackContent,
      fallbackQuestions: quiz.questions,
      lessonId: lesson.id,
      lessonVocab,
      dialogues: lesson.dialogues,
    });
  }, [
    audioTracks,
    currentTrack,
    lesson.dialogues,
    lesson.id,
    lessonVocab,
    matchingDialogue,
    quiz.questions,
    trackContent,
  ]);

  const total = questions.length;
  const currentQuestion = questions[currentIndex];

  const handleSelectTrack = (nextTrackId: string) => {
    setSelectedTrackId(nextTrackId);
    setCurrentIndex(0);
    setAnswer("");
    setSubmitted(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setFinished(false);
    setFinalDuration(0);
    startTimeRef.current = Date.now();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted || !currentQuestion || !answer.trim()) return;

    const correct = checkQuizAnswer(currentQuestion, answer);
    setSubmitted(true);
    setIsCorrect(correct);

    if (correct) {
      setCorrectCount((prev) => prev + 1);
    }
    if (currentQuestion.vocabularyId) {
      rateVocabulary(
        currentQuestion.vocabularyId,
        correct ? "known" : "again"
      );
    }
  };

  const handleNext = () => {
    if (!submitted) return;

    if (currentIndex + 1 >= total) {
      const startedAt = startTimeRef.current ?? Date.now();
      const elapsed = Math.max(
        5,
        Math.round((Date.now() - startedAt) / 1000)
      );
      const score = calculateQuizScore(correctCount, total);
      setFinalDuration(elapsed);
      completeQuiz(lesson.id, score, elapsed, total);
      setFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setAnswer("");
      setSubmitted(false);
      setIsCorrect(false);
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setAnswer("");
    setSubmitted(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setFinished(false);
    setFinalDuration(0);
    startTimeRef.current = Date.now();
  };

  const finalScore = calculateQuizScore(correctCount, total);
  const isVocabTrack = Boolean(
    trackContent?.category === "vocabulary" ||
      (currentTrack &&
        (currentTrack.id.includes("sgk-2") ||
          currentTrack.id.includes("sgk-4") ||
          currentTrack.title.toLowerCase().includes("từ vựng")))
  );
  const firstDialogueTrack = audioTracks.find((track) =>
    lesson.dialogues?.some((d) => d.audioSrc === track.src)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/practice"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Tất cả bài luyện nghe</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/exercises/${lesson.id}`}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-primary)] bg-[var(--color-primary-soft)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
          >
            Bài tập 5 dạng bài này
          </Link>
          <Link
            href={`/vocabulary?topic=${lesson.topicId}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--color-paper-alt)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-border)]"
          >
            Ôn {lessonVocab.length} từ vựng bài này
          </Link>
        </div>
      </div>

      {audioTracks.length > 0 && (
        <ListeningTrackPlayer
          tracks={audioTracks}
          heading={`Audio bài nghe · ${lesson.traditionalTitle}`}
          selectedTrackId={currentTrack?.id}
          onSelectTrack={(track) => handleSelectTrack(track.id)}
        />
      )}

      {matchingDialogue ? (
        <details className="surface-card rounded-2xl p-5" open>
          <summary className="cursor-pointer list-none text-sm font-bold text-[var(--color-ink)]">
            Hội thoại mẫu SGK ({matchingDialogue.title}) — Nhấn để thu gọn / mở rộng
          </summary>
          <div className="mt-4 space-y-2.5">
            {matchingDialogue.lines.map((line, idx) => (
              <div
                key={`${matchingDialogue.id}-line-${idx}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="hanzi shrink-0 rounded bg-[var(--color-primary-soft)] px-2 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                      {line.speaker}
                    </span>
                    <span className="hanzi text-base font-medium text-[var(--color-ink)]">
                      {line.traditional}
                    </span>
                  </div>
                  {settings.showPinyin && (
                    <p className="text-xs font-semibold text-[var(--color-jade)]">
                      {line.pinyin}
                    </p>
                  )}
                  <p className="text-xs text-[var(--color-muted)]">
                    {line.vietnamese}
                  </p>
                </div>
                <AudioButton
                  text={line.traditional}
                  label={`Nghe câu của ${line.speaker}`}
                  compact
                />
              </div>
            ))}
          </div>
        </details>
      ) : isVocabTrack && currentTrack ? (
        <details className="surface-card rounded-2xl p-5" open>
          <summary className="cursor-pointer list-none text-sm font-bold text-[var(--color-ink)]">
            Từ vựng theo bài nghe ({currentTrack.title}) — Nhấn để thu gọn / mở rộng
          </summary>
          {trackContent?.summary && (
            <p className="mt-2 text-xs text-[var(--color-muted)]">
              {trackContent.summary}
            </p>
          )}
          <div className="mt-4 space-y-2.5">
            {trackContent?.vocabulary
              ? trackContent.vocabulary.map((entry) => (
                  <div
                    key={`${trackContent.trackId}-v-${entry.number}`}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="inline-flex min-w-[1.75rem] justify-center rounded bg-[var(--color-primary-soft)] px-1.5 py-0.5 text-xs font-bold tabular-nums text-[var(--color-primary)]">
                          {entry.number}
                        </span>
                        <span className="hanzi text-base font-semibold text-[var(--color-ink)]">
                          {entry.traditional}
                        </span>
                        {settings.showPinyin && (
                          <span className="text-xs font-medium text-[var(--color-primary)]">
                            {entry.pinyin}
                          </span>
                        )}
                        {entry.partOfSpeech && (
                          <span className="text-xs text-[var(--color-muted)]">
                            · {entry.partOfSpeech}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-muted)]">
                        {entry.vietnamese}
                      </p>
                    </div>
                    <AudioButton
                      text={entry.traditional}
                      label={`Nghe từ ${entry.traditional}`}
                      compact
                    />
                  </div>
                ))
              : lessonVocab.map((vocab) => (
                  <div
                    key={vocab.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="hanzi text-base font-semibold text-[var(--color-ink)]">
                          {vocab.traditional}
                        </span>
                        {settings.showPinyin && (
                          <span className="text-xs font-medium text-[var(--color-primary)]">
                            {vocab.pinyin}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-muted)]">
                        {vocab.vietnamese}
                      </p>
                    </div>
                    <AudioButton
                      text={vocab.traditional}
                      audioSrc={vocab.audioSrc}
                      label={`Nghe từ ${vocab.traditional}`}
                      compact
                    />
                  </div>
                ))}
          </div>
        </details>
      ) : trackContent?.grammarGroups && currentTrack ? (
        <details className="surface-card rounded-2xl p-5" open>
          <summary className="cursor-pointer list-none text-sm font-bold text-[var(--color-ink)]">
            {trackContent.category === "exercise"
              ? "Bài nghe luyện tập SGK"
              : "Ngữ pháp theo bài nghe"}{" "}
            ({currentTrack.title} · {trackContent.title}) — Nhấn để thu gọn / mở rộng
          </summary>
          {trackContent.summary && (
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
              {trackContent.summary}
            </p>
          )}
          <div className="mt-4 space-y-4">
            {trackContent.grammarGroups.map((group, groupIdx) => (
              <div
                key={`${trackContent.trackId}-g-${groupIdx}`}
                className="space-y-2.5"
              >
                {group.heading && (
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                    {group.heading}
                  </h4>
                )}
                {group.examples.map((example, exIdx) => (
                  <div
                    key={`${trackContent.trackId}-g-${groupIdx}-ex-${exIdx}`}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <p className="hanzi text-base font-medium text-[var(--color-ink)]">
                        {example.traditional}
                      </p>
                      {settings.showPinyin && (
                        <p className="text-xs font-medium text-[var(--color-primary)]">
                          {example.pinyin}
                        </p>
                      )}
                      <p className="text-xs text-[var(--color-muted)]">
                        {example.vietnamese}
                      </p>
                    </div>
                    <AudioButton
                      text={example.traditional}
                      label={`Nghe ví dụ ${exIdx + 1}`}
                      compact
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </details>
      ) : currentTrack ? (
        <div className="surface-card rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--color-ink)]">
                Nội dung bài nghe ({currentTrack.title})
              </h3>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                {currentTrack.description}
              </p>
              <p className="mt-1.5 text-xs text-[var(--color-muted)]">
                Track này hiện chưa có bản chép hội thoại mẫu đi kèm. Bạn có thể nghe trực tiếp audio ở trình phát phía trên.
              </p>
            </div>
            {firstDialogueTrack && (
              <button
                type="button"
                onClick={() => handleSelectTrack(firstDialogueTrack.id)}
                className="inline-flex min-h-[40px] shrink-0 items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
              >
                Xem {firstDialogueTrack.title}
              </button>
            )}
          </div>
        </div>
      ) : null}

      {finished ? (
        <QuizResult
          lesson={lesson}
          nextLesson={nextLesson}
          correctCount={correctCount}
          totalQuestions={total}
          score={finalScore}
          durationSeconds={finalDuration}
          onRetry={handleRetry}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="surface-card space-y-6 rounded-3xl p-6 sm:p-8"
        >
          {currentTrack && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-lg bg-[var(--color-jade-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-jade)]">
                {isTrackSpecific
                  ? `Câu hỏi theo: ${currentTrack.title}`
                  : `Quiz tổng hợp: ${lesson.title}`}
              </span>
            </div>
          )}

          <ProgressBar
            value={currentIndex + 1}
            max={total}
            label={`Câu ${currentIndex + 1} / ${total}`}
            showValue
          />

          {currentQuestion && (
            <div>
              {currentQuestion.type === "fill_blank" ? (
                <FillBlankQuestion
                  question={currentQuestion}
                  value={answer}
                  submitted={submitted}
                  onChange={setAnswer}
                />
              ) : (
                <MultipleChoiceQuestion
                  question={currentQuestion}
                  selectedAnswer={answer}
                  submitted={submitted}
                  onSelect={setAnswer}
                />
              )}
            </div>
          )}

          {submitted && currentQuestion && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-2xl border p-4 ${
                isCorrect
                  ? "border-[var(--color-jade)]/40 bg-[var(--color-jade-soft)]"
                  : "border-[var(--color-danger)]/40 bg-[var(--color-danger-soft)]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-jade)]" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-danger)]" />
                )}
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-[var(--color-ink)]">
                    {isCorrect
                      ? "Chính xác!"
                      : `Chưa chính xác. Đáp án đúng: ${
                          currentQuestion.options?.find(
                            (o) => o.id === currentQuestion.correctAnswer
                          )?.label ?? currentQuestion.correctAnswer
                        }`}
                  </p>
                  <p className="leading-relaxed text-[var(--color-ink)]">
                    {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            {!submitted ? (
              <button
                type="submit"
                disabled={!answer.trim()}
                className="min-h-[48px] w-full rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Kiểm tra đáp án
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-ink)] px-6 py-3 text-sm font-semibold text-[var(--color-card)] hover:opacity-90 sm:w-auto"
              >
                <span>
                  {currentIndex + 1 >= total ? "Xem kết quả" : "Câu tiếp theo"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
