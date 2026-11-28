"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Eye,
  Gamepad2,
  Grid2x2,
  Headphones,
  Trophy,
  Zap,
} from "lucide-react";
import { ALL_LESSONS } from "@/data";
import { getVocabularyPool } from "@/features/learning/game-engine";
import { useProgress } from "@/hooks/useProgress";
import { CustomSelect } from "@/components/common/CustomSelect";
import { AudioDashGame } from "./AudioDashGame";
import { PairMatchGame } from "./PairMatchGame";
import { SpeedSprintGame } from "./SpeedSprintGame";
import type { GameScope, QuizGameMode } from "@/types";

interface ModeCardMeta {
  mode: QuizGameMode;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_CARDS: ModeCardMeta[] = [
  {
    mode: "speed_sprint",
    title: "Phản xạ nhanh",
    subtitle: "60 giây · 3 tim · Combo x3",
    description:
      "Trả lời liên tục Phồn thể ↔ Nghĩa Việt & Pinyin. Giữ chuỗi đúng liên tiếp để nhân điểm.",
    badge: "Phản xạ",
    icon: Zap,
  },
  {
    mode: "audio_dash",
    title: "Nghe & Bắt chữ",
    subtitle: "10 câu · Audio zh-TW",
    description:
      "Tự động phát âm tiếng Trung Đài Loan, nghe và chọn đúng mặt chữ Phồn thể tương ứng.",
    badge: "Luyện nghe",
    icon: Headphones,
  },
  {
    mode: "pair_match",
    title: "Ghép cặp thẻ bài",
    subtitle: "6 hoặc 8 cặp · Tính giờ",
    description:
      "Nối các cặp chữ Phồn thể và nghĩa tiếng Việt trên bảng thẻ bài. Phù hợp ôn nhanh theo bài.",
    badge: "Ghi nhớ",
    icon: Grid2x2,
  },
  {
    mode: "hanzi_meaning",
    title: "Nhìn chữ chọn nghĩa",
    subtitle: "60 giây · Không Pinyin · Combo x3",
    description:
      "Thử thách đọc mặt chữ Phồn thể thuần túy không có Pinyin gợi ý, chọn đúng nghĩa tiếng Việt.",
    badge: "Hán tự",
    icon: Eye,
  },
];

export function QuizGameHub() {
  const { progress, isHydrated } = useProgress();
  const [scope, setScope] = useState<GameScope>("ALL");
  const [activeMode, setActiveMode] = useState<QuizGameMode | null>(null);

  const pool = useMemo(() => getVocabularyPool(scope), [scope]);

  const scopeLabel = useMemo(() => {
    if (scope === "ALL") return `Tất cả ${pool.length} từ`;
    if (scope === "A1" || scope === "A2") return `TOCFL ${scope} (${pool.length} từ)`;
    const lesson = ALL_LESSONS.find((l) => l.id === scope);
    return lesson ? `${lesson.title} (${pool.length} từ)` : `${pool.length} từ`;
  }, [pool.length, scope]);

  if (activeMode === "speed_sprint") {
    return (
      <SpeedSprintGame
        pool={pool}
        scopeLabel={scopeLabel}
        mode="speed_sprint"
        onExit={() => setActiveMode(null)}
      />
    );
  }

  if (activeMode === "hanzi_meaning") {
    return (
      <SpeedSprintGame
        pool={pool}
        scopeLabel={scopeLabel}
        mode="hanzi_meaning"
        onExit={() => setActiveMode(null)}
      />
    );
  }

  if (activeMode === "audio_dash") {
    return (
      <AudioDashGame
        pool={pool}
        scopeLabel={scopeLabel}
        onExit={() => setActiveMode(null)}
      />
    );
  }

  if (activeMode === "pair_match") {
    return (
      <PairMatchGame
        pool={pool}
        scopeLabel={scopeLabel}
        onExit={() => setActiveMode(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Scope Filter Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5"
            role="group"
            aria-label="Chọn phạm vi từ vựng"
          >
            {(["ALL", "A1", "A2"] as const).map((lvl) => {
              const active = scope === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setScope(lvl)}
                  className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    active
                      ? "bg-[var(--color-primary)] text-white shadow-xs"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                  }`}
                >
                  {lvl === "ALL" ? "Tất cả" : `TOCFL ${lvl}`}
                </button>
              );
            })}
          </div>

          <CustomSelect
            ariaLabel="Chọn theo bài học cụ thể"
            value={scope.startsWith("lesson-") ? scope : ""}
            onChange={(val) => setScope(val || "ALL")}
            options={[
              { value: "", label: "Hoặc chọn theo bài học…" },
              ...ALL_LESSONS.map((lesson) => ({
                value: lesson.id,
                label: `${lesson.title} (${lesson.level})`,
              })),
            ]}
            className="w-full sm:w-auto sm:min-w-[260px]"
            triggerClassName="min-h-[42px] rounded-2xl border-[var(--color-border)] bg-[var(--color-card)] text-xs font-semibold sm:text-sm"
            menuClassName="sm:min-w-[320px]"
          />
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-jade)]">
          <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          <span>Nguồn từ vựng: {scopeLabel}</span>
        </div>
      </div>

      {/* Game Mode Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {MODE_CARDS.map((card) => {
          const Icon = card.icon;
          const record = isHydrated ? progress.gameStats?.[card.mode] : undefined;

          return (
            <article
              key={card.mode}
              className="surface-card flex flex-col justify-between rounded-3xl p-5 transition-all hover:border-[var(--color-jade)]/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-[var(--color-gold-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--color-gold)]">
                    {card.badge}
                  </span>
                </div>

                <h2 className="mt-4 font-heading text-xl font-bold text-[var(--color-ink)]">
                  {card.title}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[var(--color-jade)]">
                  {card.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 space-y-3 border-t border-[var(--color-border)] pt-4">
                <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Trophy className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
                    Kỷ lục cá nhân
                  </span>
                  <span className="tabular-nums font-bold text-[var(--color-ink)]">
                    {record ? `${record.bestScore.toLocaleString("vi-VN")} điểm` : "Chưa có"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveMode(card.mode)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                >
                  Bắt đầu chơi
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
