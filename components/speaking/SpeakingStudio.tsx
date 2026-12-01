"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
} from "lucide-react";
import { ALL_LESSONS } from "@/data";
import { suppressAmbientForGame } from "@/lib/audio/ambient-music";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";
import { AudioButton } from "@/components/audio/AudioButton";
import { Pagination } from "@/components/common/Pagination";
import {
  evaluateSpokenReading,
  getSpeakingPrompts,
  normalizeToTraditional,
  type PronunciationEvaluation,
  type SpeakingCategory,
  type SpeakingScope,
} from "@/features/speaking/pronunciation-engine";
import {
  detectSpeechPlatformContext,
  getSpeechRecognitionConstructor,
  mapSpeechErrorToVietnamese,
  SPEECH_LANG_OPTIONS,
  type SpeechRecognitionInstance,
  type SpeechRecognitionLang,
} from "@/features/speaking/web-speech-client";

type StudioMode = SpeakingCategory | "free";

const CATALOG_PAGE_SIZE = 6;

const MODE_TABS: Array<{ id: StudioMode; label: string }> = [
  { id: "vocabulary", label: "Từ vựng" },
  { id: "dialogue", label: "Hội thoại" },
  { id: "example", label: "Câu ví dụ" },
  { id: "free", label: "Đọc tự do" },
];

export function SpeakingStudio() {
  const { settings, recordStudySession } = useProgress();

  const [selectedScope, setSelectedScope] = useState<SpeakingScope | null>(null);
  const [catalogLevel, setCatalogLevel] = useState<"ALL" | "A1" | "A2">("ALL");
  const [catalogPage, setCatalogPage] = useState(1);

  const scope: SpeakingScope = selectedScope ?? "ALL";
  const [mode, setMode] = useState<StudioMode>("vocabulary");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pinyinOverride, setPinyinOverride] = useState<boolean | null>(null);
  const [customTarget, setCustomTarget] = useState("");
  const [speechLang, setSpeechLang] = useState<SpeechRecognitionLang>("zh-TW");

  const [isListening, setIsListening] = useState(false);
  const [listeningSeconds, setListeningSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [manualTranscript, setManualTranscript] = useState("");
  const [showManualFallback, setShowManualFallback] = useState(false);

  const [evaluation, setEvaluation] = useState<PronunciationEvaluation | null>(
    null
  );
  const [freeTranscript, setFreeTranscript] = useState<string | null>(null);
  const [practiceStats, setPracticeStats] = useState({
    attempts: 0,
    passed: 0,
  });

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const listenStartMsRef = useRef<number>(0);
  const finalTranscriptRef = useRef<string>("");
  const interimTranscriptRef = useRef<string>("");
  const finalizedRef = useRef<boolean>(false);

  const showPinyin = pinyinOverride ?? settings.showPinyin;

  const filteredLessons = useMemo(() => {
    if (catalogLevel === "ALL") return ALL_LESSONS;
    return ALL_LESSONS.filter((lesson) => lesson.level === catalogLevel);
  }, [catalogLevel]);

  const totalCatalogPages = Math.max(
    1,
    Math.ceil(filteredLessons.length / CATALOG_PAGE_SIZE)
  );
  const safeCatalogPage = Math.min(catalogPage, totalCatalogPages);
  const paginatedLessons = useMemo(() => {
    const start = (safeCatalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredLessons.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredLessons, safeCatalogPage]);

  const selectedLesson = useMemo(
    () => ALL_LESSONS.find((lesson) => lesson.id === selectedScope) ?? null,
    [selectedScope]
  );

  const handleEnterScope = (
    nextScope: SpeakingScope,
    nextMode: StudioMode = "vocabulary"
  ) => {
    setSelectedScope(nextScope);
    setMode(nextMode);
    setCurrentIndex(0);
    setEvaluation(null);
    setFreeTranscript(null);
    setLiveTranscript("");
    setManualTranscript("");
    setSpeechError(null);
  };

  const prompts = useMemo(() => {
    if (mode === "free") return [];
    return getSpeakingPrompts(scope, mode);
  }, [scope, mode]);

  const safeIndex =
    prompts.length > 0 ? Math.min(currentIndex, prompts.length - 1) : 0;
  const currentPrompt = prompts[safeIndex] ?? null;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimer();
      suppressAmbientForGame(false);
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, [clearTimer]);

  const finalizeTranscript = useCallback(
    (rawText: string, durationSec: number) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;

      const trimmed = rawText.trim();
      const targetText =
        mode === "free" ? customTarget.trim() : currentPrompt?.traditional ?? "";

      if (mode === "free" && !targetText) {
        const traditionalText = normalizeToTraditional(trimmed);
        setFreeTranscript(traditionalText || "(Chưa nghe rõ lời nói)");
        setEvaluation(null);
        recordStudySession({
          durationSeconds: Math.max(3, Math.round(durationSec)),
          learnedCount: 0,
          reviewedCount: 1,
          activityType: "speaking",
        });
        setPracticeStats((prev) => ({
          attempts: prev.attempts + 1,
          passed: prev.passed + (trimmed.length > 0 ? 1 : 0),
        }));
        return;
      }

      const evalResult = evaluateSpokenReading(targetText, trimmed);
      setEvaluation(evalResult);
      setFreeTranscript(null);
      setPracticeStats((prev) => ({
        attempts: prev.attempts + 1,
        passed: prev.passed + (evalResult.passed ? 1 : 0),
      }));
      recordStudySession({
        durationSeconds: Math.max(3, Math.round(durationSec)),
        learnedCount: evalResult.passed ? 1 : 0,
        reviewedCount: 1,
        activityType: "speaking",
      });
    },
    [currentPrompt, customTarget, mode, recordStudySession]
  );

  const handleStartListening = () => {
    setSpeechError(null);
    const platform = detectSpeechPlatformContext();
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setShowManualFallback(true);
      setSpeechError(
        "Trình duyệt hiện tại chưa hỗ trợ Web Speech API (SpeechRecognition). Bạn hãy dùng Google Chrome/Safari hoặc đọc bằng micro bàn phím (🎙️) ở ô bên dưới."
      );
      return;
    }

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore cleanup error
    }

    suppressAmbientForGame(true);

    const recognition = new RecognitionCtor();
    recognition.lang = speechLang;
    // iOS Safari & mobile WebKit fail with "network" when continuous = true
    recognition.continuous = !platform.isIOS && !platform.isMobile;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    finalTranscriptRef.current = "";
    interimTranscriptRef.current = "";
    finalizedRef.current = false;
    listenStartMsRef.current = Date.now();

    setLiveTranscript("");
    setEvaluation(null);
    setFreeTranscript(null);
    setListeningSeconds(0);
    setIsListening(true);

    recognition.onresult = (event) => {
      let finals = "";
      let interims = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) {
          finals += transcript;
        } else {
          interims += transcript;
        }
      }
      finalTranscriptRef.current = finals;
      interimTranscriptRef.current = interims;
      setLiveTranscript(normalizeToTraditional(`${finals}${interims}`.trim()));
    };

    recognition.onerror = (event) => {
      clearTimer();
      setIsListening(false);
      suppressAmbientForGame(false);
      // If user clicked stop or got partial text before no-speech, still evaluate if text exists
      const combined = `${finalTranscriptRef.current}${interimTranscriptRef.current}`.trim();
      if (combined.length > 0 && event.error === "aborted") {
        const elapsed = Math.max(
          1,
          (Date.now() - listenStartMsRef.current) / 1000
        );
        finalizeTranscript(combined, elapsed);
        return;
      }
      if (event.error === "network" || event.error === "service-not-allowed") {
        setShowManualFallback(true);
      }
      setSpeechError(mapSpeechErrorToVietnamese(event.error, platform));
    };

    recognition.onend = () => {
      clearTimer();
      setIsListening(false);
      suppressAmbientForGame(false);
      recognitionRef.current = null;
      const elapsed = Math.max(
        1,
        (Date.now() - listenStartMsRef.current) / 1000
      );
      const combined = `${finalTranscriptRef.current}${interimTranscriptRef.current}`.trim();
      if (!finalizedRef.current && combined.length > 0) {
        finalizeTranscript(combined, elapsed);
      } else if (!finalizedRef.current && combined.length === 0) {
        finalizeTranscript("", elapsed);
      }
    };

    recognitionRef.current = recognition;
    timerRef.current = setInterval(() => {
      setListeningSeconds(
        Math.floor((Date.now() - listenStartMsRef.current) / 1000)
      );
    }, 250);

    try {
      recognition.start();
    } catch {
      clearTimer();
      setIsListening(false);
      suppressAmbientForGame(false);
      recognitionRef.current = null;
      setShowManualFallback(true);
      setSpeechError("Không thể khởi động micro. Hãy thử lại hoặc dùng micro bàn phím bên dưới.");
    }
  };

  const handleManualEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    const text = manualTranscript.trim();
    if (!text) return;
    finalizedRef.current = false;
    setSpeechError(null);
    finalizeTranscript(text, 3);
  };

  const handleStopListening = () => {
    clearTimer();
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    } else {
      setIsListening(false);
    }
  };

  const handleStepPrompt = (delta: number) => {
    if (prompts.length === 0) return;
    setCurrentIndex((prev) => (prev + delta + prompts.length) % prompts.length);
    setEvaluation(null);
    setFreeTranscript(null);
    setLiveTranscript("");
    setManualTranscript("");
    setSpeechError(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Web Speech API Config */}
      <section className="surface-card rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--color-gold)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Web Speech API</span>
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[var(--color-ink)]">
              Luyện đọc tiếng Trung Phồn thể
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-muted)]">
              Nghe phát âm mẫu Đài Loan, bấm micro để đọc thành tiếng và xem chữ Hán nhận diện theo thời gian thực ngay trên trình duyệt.
            </p>
          </div>

          <div className="hidden shrink-0 items-center lg:flex">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-2.5 text-center">
              <div className="tabular-nums text-lg font-extrabold text-[var(--color-jade)]">
                {practiceStats.passed}/{practiceStats.attempts}
              </div>
              <div className="text-[11px] font-medium text-[var(--color-muted)]">
                Lượt đạt (≥70%)
              </div>
            </div>
          </div>
        </div>

        {/* Dialect Selector (+ mobile-only compact stats on the same row) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3 sm:p-4">
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5 lg:hidden">
            <span className="tabular-nums text-base font-extrabold text-[var(--color-jade)]">
              {practiceStats.passed}/{practiceStats.attempts}
            </span>
            <span className="text-[11px] font-medium leading-tight text-[var(--color-muted)]">
              Lượt đạt (≥70%)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-xs font-bold text-[var(--color-ink)] sm:inline-flex">
              <Globe className="h-3.5 w-3.5 text-[var(--color-jade)]" aria-hidden="true" />
              Ngôn ngữ nhận diện:
            </span>
            <div className="inline-flex rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] p-0.5">
              {SPEECH_LANG_OPTIONS.map((option) => {
                const selected = option.id === speechLang;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isListening}
                    onClick={() => setSpeechLang(option.id)}
                    className={cn(
                      "min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-60 sm:px-3",
                      selected
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
              isListening
                ? "bg-[var(--color-danger-soft)] text-[var(--color-seal)]"
                : "bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
            )}
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isListening ? "Đang thu âm..." : "Sẵn sàng nhận diện"}</span>
          </span>
        </div>
      </section>

      {selectedScope === null ? (
        <div className="space-y-6">
          <div className="surface-card flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { value: "ALL", label: `Tất cả ${ALL_LESSONS.length} bài` },
                  { value: "A1", label: "TOCFL A1" },
                  { value: "A2", label: "TOCFL A2" },
                ] as const
              ).map((opt) => {
                const active = catalogLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setCatalogLevel(opt.value);
                      setCatalogPage(1);
                    }}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-[var(--color-primary)] text-white shadow-sm"
                        : "bg-[var(--color-card)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleEnterScope(
                    catalogLevel === "ALL" ? "ALL" : catalogLevel,
                    "vocabulary"
                  )
                }
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-xs font-bold text-[var(--color-ink)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                <Layers className="h-4 w-4 text-[var(--color-primary)]" />
                Luyện tất cả {filteredLessons.length} bài
              </button>
              <button
                type="button"
                onClick={() => handleEnterScope("ALL", "free")}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white transition hover:bg-[var(--color-primary-dark)]"
              >
                <Mic className="h-4 w-4" />
                Đọc tự do
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedLessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleEnterScope(lesson.id, "vocabulary")}
                className="surface-card group flex flex-col justify-between gap-4 rounded-3xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--color-primary)]/10 px-2.5 py-1 text-[11px] font-bold text-[var(--color-primary)]">
                      TOCFL {lesson.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[var(--color-muted)]">
                      <BookOpen className="h-3.5 w-3.5" />
                      {lesson.vocabularyIds.length} từ
                    </span>
                  </div>

                  <div>
                    <p
                      className="font-chinese text-base font-bold text-[var(--color-ink)]"
                      lang="zh-Hant"
                    >
                      {lesson.traditionalTitle}
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)]">
                      {lesson.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-muted)]">
                      {lesson.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs font-semibold">
                  <span className="text-[var(--color-muted)]">
                    Từ vựng · Hội thoại · Ví dụ
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition group-hover:bg-[var(--color-primary-dark)]">
                    Luyện nói →
                  </span>
                </div>
              </button>
            ))}
          </div>

          <Pagination
            currentPage={safeCatalogPage}
            totalPages={totalCatalogPages}
            totalItems={filteredLessons.length}
            pageSize={CATALOG_PAGE_SIZE}
            onPageChange={setCatalogPage}
            itemLabel="bài học"
          />
        </div>
      ) : (
        <>
      {/* Filter Bar: Mode & Scope */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-3.5 sm:gap-4 sm:p-5">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                handleStopListening();
                setSelectedScope(null);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Chọn bài khác
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {selectedLesson ? (
                <>
                  <span className="rounded-full bg-[var(--color-primary)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                    TOCFL {selectedLesson.level}
                  </span>
                  <span className="text-sm font-bold text-[var(--color-ink)]">
                    {selectedLesson.title}
                  </span>
                </>
              ) : (
                <span className="text-sm font-bold text-[var(--color-ink)]">
                  {selectedScope === "A1"
                    ? "TOCFL A1 (Bài 1–7)"
                    : selectedScope === "A2"
                      ? "TOCFL A2 (Bài 8–15)"
                      : "Tất cả 15 bài Đương Đại 1"}
                </span>
              )}
            </div>
          </div>

          {mode !== "free" && (
            <button
              type="button"
              onClick={() => setPinyinOverride(!(pinyinOverride ?? settings.showPinyin))}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
            >
              {showPinyin ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[var(--color-muted)]" aria-hidden="true" />
                  <span>Ẩn Pinyin</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-[var(--color-jade)]" aria-hidden="true" />
                  <span>Hiện Pinyin</span>
                </>
              )}
            </button>
          )}
        </div>

        <div
          className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5 sm:inline-flex sm:w-auto sm:flex-wrap"
          role="group"
          aria-label="Chọn chế độ luyện đọc"
        >
          {MODE_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setCurrentIndex(0);
                  setEvaluation(null);
                  setFreeTranscript(null);
                  setLiveTranscript("");
                }}
                className={cn(
                  "min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                  active
                    ? "bg-[var(--color-primary)] text-white shadow-xs"
                    : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Prompt + Mic Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Target Prompt / Free Input */}
        <section className="surface-elevated flex flex-col justify-between rounded-3xl p-6 lg:col-span-7">
          {mode === "free" ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-heading text-xl font-bold text-[var(--color-ink)]">
                  Chế độ Đọc tự do
                </h3>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Nói bất kỳ câu tiếng Trung nào để nhận diện trực tiếp. Bạn cũng có thể nhập câu mẫu bên dưới để chấm độ khớp.
                </p>
              </div>

              <div>
                <label
                  htmlFor="free-target-input"
                  className="block text-xs font-bold text-[var(--color-muted)]"
                >
                  Câu mẫu muốn đọc theo (tùy chọn)
                </label>
                <input
                  id="free-target-input"
                  type="text"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  placeholder="Ví dụ: 請問這是烏龍茶嗎？"
                  className="hanzi mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-4 text-lg font-bold text-[var(--color-ink)] placeholder:font-sans placeholder:text-sm placeholder:font-normal focus:border-[var(--color-jade)] focus:outline-none"
                />
              </div>

              {customTarget.trim() && (
                <div>
                  <AudioButton
                    text={customTarget.trim()}
                    label="Nghe đọc mẫu"
                  />
                </div>
              )}
            </div>
          ) : currentPrompt ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                    {currentPrompt.level}
                  </span>
                  <span className="text-xs font-semibold text-[var(--color-muted)]">
                    {currentPrompt.lessonTitle}
                  </span>
                  {currentPrompt.speaker && (
                    <span className="rounded-full bg-[var(--color-gold-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-gold)]">
                      Vai: {currentPrompt.speaker}
                    </span>
                  )}
                </div>

                <span className="tabular-nums text-xs font-bold text-[var(--color-muted)]">
                  Câu {safeIndex + 1} / {prompts.length}
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-5 sm:p-6">
                <p className="hanzi text-3xl font-bold leading-relaxed text-[var(--color-ink)] sm:text-4xl">
                  {currentPrompt.traditional}
                </p>
                {showPinyin && (
                  <p className="mt-2.5 text-base font-semibold text-[var(--color-jade)]">
                    {currentPrompt.pinyin}
                  </p>
                )}
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  {currentPrompt.vietnamese}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <AudioButton
                  text={currentPrompt.traditional}
                  audioSrc={currentPrompt.audioSrc}
                  label="Nghe phát âm mẫu"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepPrompt(-1)}
                    aria-label="Câu trước"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 text-sm font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Trước</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPrompt(1)}
                    aria-label="Câu tiếp theo"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 text-sm font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                  >
                    <span className="hidden sm:inline">Tiếp</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--color-muted)]">
              Không tìm thấy câu mẫu phù hợp cho bộ lọc này.
            </p>
          )}
        </section>

        {/* Right: Mic Controls & Live Interim Transcript */}
        <section className="surface-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div className="space-y-4">
            <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
              Thu âm & Chấm điểm
            </h3>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-paper)] p-6 text-center">
              {!isListening ? (
                <button
                  type="button"
                  onClick={handleStartListening}
                  className="cta-jade inline-flex min-h-[56px] items-center gap-2.5 rounded-2xl px-7 py-3.5 text-base font-bold"
                >
                  <Mic className="h-5 w-5" aria-hidden="true" />
                  <span>Bấm để đọc</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopListening}
                  className="inline-flex min-h-[56px] items-center gap-2.5 rounded-2xl bg-[var(--color-seal)] px-7 py-3.5 text-base font-bold text-white shadow-md transition-transform hover:scale-[1.01]"
                >
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Dừng & Chấm điểm ({listeningSeconds}s)</span>
                </button>
              )}

              <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted)]">
                {isListening
                  ? "Đang nghe trực tiếp... Đọc rõ ràng câu tiếng Trung rồi bấm Dừng."
                  : "Bấm nút trên để đọc vào micro. Kết quả sẽ hiển thị ngay lập tức."}
              </p>
            </div>

            {isListening && (
              <div className="rounded-2xl border border-[var(--color-jade)]/30 bg-[var(--color-jade-soft)]/50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-jade)]">
                  Đang nhận diện trực tiếp:
                </p>
                <p className="hanzi mt-1 min-h-[1.75rem] text-xl font-bold text-[var(--color-ink)]">
                  {liveTranscript || "..."}
                </p>
              </div>
            )}

            {speechError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-seal)]/30 bg-[var(--color-danger-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-seal)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{speechError}</span>
              </div>
            )}

            <div className="border-t border-[var(--color-border)] pt-3">
              {!showManualFallback ? (
                <button
                  type="button"
                  onClick={() => setShowManualFallback(true)}
                  className="text-xs font-semibold text-[var(--color-jade)] hover:underline"
                >
                  Đọc bằng micro bàn phím điện thoại (khi Web Speech lỗi) →
                </button>
              ) : (
                <form onSubmit={handleManualEvaluate} className="space-y-2">
                  <label
                    htmlFor="manual-dictation-input"
                    className="block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Đọc bằng micro bàn phím (🎙️) hoặc nhập câu vừa đọc:
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="manual-dictation-input"
                      type="text"
                      value={manualTranscript}
                      onChange={(e) => setManualTranscript(e.target.value)}
                      placeholder="Bấm vào đây rồi nhấn 🎙️ trên bàn phím..."
                      className="hanzi min-h-[44px] min-w-0 flex-1 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-base text-[var(--color-ink)] placeholder:font-sans placeholder:text-xs focus:border-[var(--color-jade)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] shrink-0 rounded-xl bg-[var(--color-jade)] px-4 text-xs font-bold text-white hover:opacity-95"
                    >
                      Chấm điểm
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Result & Character Alignment Panel */}
      {(evaluation || freeTranscript) && (
        <section
          aria-live="polite"
          className="surface-elevated rounded-3xl border-[var(--color-gold-border)]/40 p-6"
        >
          {evaluation ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "tabular-nums flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-extrabold",
                      evaluation.passed
                        ? "bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
                        : "bg-[var(--color-danger-soft)] text-[var(--color-seal)]"
                    )}
                  >
                    {evaluation.accuracy}%
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[var(--color-ink)]">
                      {evaluation.feedbackLevel === "excellent"
                        ? "Phát âm rất chuẩn!"
                        : evaluation.feedbackLevel === "good"
                          ? "Đạt yêu cầu"
                          : "Cần luyện thêm"}
                    </h3>
                    <p className="text-sm text-[var(--color-muted)]">
                      {evaluation.feedbackMessage}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEvaluation(null);
                    setLiveTranscript("");
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3.5 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-jade)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Đọc lại câu này</span>
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    Đối chiếu từng chữ ({evaluation.matchedCount}/
                    {evaluation.totalCount} chữ)
                  </p>
                  <div className="hanzi mt-2.5 flex flex-wrap gap-1.5 text-2xl font-bold">
                    {evaluation.charResults.map((item, idx) => (
                      <span
                        key={`${item.char}-${idx}`}
                        className={cn(
                          "inline-flex min-w-[2.2rem] items-center justify-center rounded-xl px-2 py-1",
                          item.status === "match"
                            ? "bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
                            : "bg-[var(--color-danger-soft)] text-[var(--color-seal)]"
                        )}
                      >
                        {item.char}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    Web Speech nghe được
                  </p>
                  <p className="hanzi mt-2.5 text-2xl font-bold text-[var(--color-ink)]">
                    {evaluation.recognizedTraditional || "(Không nhận diện được chữ)"}
                  </p>
                  {evaluation.recognizedRaw &&
                    evaluation.recognizedRaw !== evaluation.recognizedTraditional && (
                      <p className="mt-1.5 text-xs text-[var(--color-muted)]">
                        Bản gốc nhận diện: {evaluation.recognizedRaw}
                      </p>
                    )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Nội dung nhận diện được
              </p>
              <p className="hanzi text-2xl font-bold text-[var(--color-ink)]">
                {freeTranscript}
              </p>
            </div>
          )}
        </section>
      )}
        </>
      )}
    </div>
  );
}
