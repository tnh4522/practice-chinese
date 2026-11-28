"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ALL_VOCABULARY } from "@/data";
import { filterVocabulary } from "@/features/learning/review-engine";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { VocabularyCard } from "./VocabularyCard";
import { VocabularyFilters } from "./VocabularyFilters";
import type { TocflLevel, VocabularyStatus } from "@/types";

function VocabularyListInner({
  initialQuery,
  initialLevel,
  initialTopic,
}: {
  initialQuery: string;
  initialLevel: TocflLevel | "ALL";
  initialTopic: string;
}) {
  const { progress } = useProgress();
  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<TocflLevel | "ALL">(initialLevel);
  const [topicId, setTopicId] = useState(initialTopic);
  const [status, setStatus] = useState<VocabularyStatus | "ALL">("ALL");

  const filtered = useMemo(
    () =>
      filterVocabulary(
        ALL_VOCABULARY,
        { query, level, topicId, status },
        progress
      ),
    [query, level, topicId, status, progress]
  );

  const handleReset = () => {
    setQuery("");
    setLevel("ALL");
    setTopicId("ALL");
    setStatus("ALL");
  };

  return (
    <div className="space-y-6">
      <VocabularyFilters
        query={query}
        level={level}
        topicId={topicId}
        status={status}
        onQueryChange={setQuery}
        onLevelChange={setLevel}
        onTopicChange={setTopicId}
        onStatusChange={setStatus}
        onReset={handleReset}
      />

      <div className="flex items-center justify-between text-sm text-[var(--color-muted)]">
        <span>
          Hiển thị{" "}
          <strong className="tabular-nums text-[var(--color-ink)]">
            {filtered.length}
          </strong>{" "}
          / {ALL_VOCABULARY.length} từ vựng phồn thể
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Không tìm thấy từ vựng phù hợp"
          description="Thử tìm bằng pinyin không dấu (ví dụ: wulong cha, niurou mian), nghĩa tiếng Việt hoặc đặt lại bộ lọc."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
            >
              Xem toàn bộ từ vựng
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <VocabularyCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export function VocabularyList() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialLevelParam = searchParams.get("level");
  const initialLevel: TocflLevel | "ALL" =
    initialLevelParam === "A1" || initialLevelParam === "A2"
      ? initialLevelParam
      : "ALL";
  const initialTopic = searchParams.get("topic") ?? "ALL";

  return (
    <VocabularyListInner
      key={`${initialQuery}|${initialLevel}|${initialTopic}`}
      initialQuery={initialQuery}
      initialLevel={initialLevel}
      initialTopic={initialTopic}
    />
  );
}
