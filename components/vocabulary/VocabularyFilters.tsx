"use client";

import React from "react";
import { RotateCcw, Search } from "lucide-react";
import { ALL_TOPICS } from "@/data";
import type { TocflLevel, VocabularyStatus } from "@/types";

interface VocabularyFiltersProps {
  query: string;
  level: TocflLevel | "ALL";
  topicId: string;
  status: VocabularyStatus | "ALL";
  onQueryChange: (value: string) => void;
  onLevelChange: (value: TocflLevel | "ALL") => void;
  onTopicChange: (value: string) => void;
  onStatusChange: (value: VocabularyStatus | "ALL") => void;
  onReset: () => void;
}

export function VocabularyFilters({
  query,
  level,
  topicId,
  status,
  onQueryChange,
  onLevelChange,
  onTopicChange,
  onStatusChange,
  onReset,
}: VocabularyFiltersProps) {
  const topics =
    level === "ALL"
      ? ALL_TOPICS
      : ALL_TOPICS.filter((topic) => topic.level === level);

  const hasFilters =
    query.trim() !== "" ||
    level !== "ALL" ||
    topicId !== "ALL" ||
    status !== "ALL";

  return (
    <div className="surface-card space-y-4 rounded-3xl p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor="vocab-search-input" className="sr-only">
            Tìm kiếm từ vựng
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <input
              id="vocab-search-input"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Tìm chữ phồn thể, pinyin (vd: wulong cha) hoặc nghĩa Việt..."
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] pl-10 pr-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-jade)] focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="vocab-topic-select" className="sr-only">
            Lọc theo chủ đề
          </label>
          <select
            id="vocab-topic-select"
            value={topicId}
            onChange={(e) => onTopicChange(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-jade)] focus:outline-none"
          >
            <option value="ALL">Tất cả chủ đề ({topics.length})</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                [{topic.level}] {topic.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="vocab-status-select" className="sr-only">
            Lọc theo trạng thái
          </label>
          <select
            id="vocab-status-select"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as VocabularyStatus | "ALL")
            }
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-jade)] focus:outline-none"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="new">Chưa học</option>
            <option value="learning">Đang học</option>
            <option value="known">Đã nhớ</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5"
          role="group"
          aria-label="Cấp độ TOCFL"
        >
          {(["ALL", "A1", "A2"] as const).map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  onLevelChange(lvl);
                  if (lvl !== "ALL") {
                    const selectedTopic = ALL_TOPICS.find((t) => t.id === topicId);
                    if (selectedTopic && selectedTopic.level !== lvl) {
                      onTopicChange("ALL");
                    }
                  }
                }}
                className={`min-h-[38px] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
                  active
                    ? "bg-[var(--color-primary)] text-white shadow-xs"
                    : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                }`}
              >
                {lvl === "ALL" ? "Tất cả cấp độ" : `TOCFL ${lvl}`}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] px-3.5 text-xs font-bold text-[var(--color-seal)] hover:bg-[var(--color-danger-soft)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>
    </div>
  );
}
