"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ALL_VOCABULARY } from "@/data";
import { filterVocabulary } from "@/features/learning/review-engine";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { VocabularyCard } from "./VocabularyCard";
import { VocabularyFilters } from "./VocabularyFilters";
import type { TocflLevel, VocabularyStatus } from "@/types";

const VOCABULARY_PAGE_SIZE = 12;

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
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      filterVocabulary(
        ALL_VOCABULARY,
        { query, level, topicId, status },
        progress
      ),
    [query, level, topicId, status, progress]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / VOCABULARY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * VOCABULARY_PAGE_SIZE;
    return filtered.slice(start, start + VOCABULARY_PAGE_SIZE);
  }, [filtered, safePage]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleLevelChange = (value: TocflLevel | "ALL") => {
    setLevel(value);
    setPage(1);
  };

  const handleTopicChange = (value: string) => {
    setTopicId(value);
    setPage(1);
  };

  const handleStatusChange = (value: VocabularyStatus | "ALL") => {
    setStatus(value);
    setPage(1);
  };

  const handleReset = () => {
    setQuery("");
    setLevel("ALL");
    setTopicId("ALL");
    setStatus("ALL");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <VocabularyFilters
        query={query}
        level={level}
        topicId={topicId}
        status={status}
        onQueryChange={handleQueryChange}
        onLevelChange={handleLevelChange}
        onTopicChange={handleTopicChange}
        onStatusChange={handleStatusChange}
        onReset={handleReset}
      />

      <div className="flex items-center justify-between text-sm text-[var(--color-muted)]">
        <span>
          Tìm thấy{" "}
          <strong className="tabular-nums text-[var(--color-ink)]">
            {filtered.length}
          </strong>{" "}
          / {ALL_VOCABULARY.length} từ vựng phồn thể
        </span>
        {totalPages > 1 && (
          <span className="tabular-nums text-xs font-medium">
            Trang {safePage}/{totalPages}
          </span>
        )}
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
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedItems.map((item) => (
              <VocabularyCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={VOCABULARY_PAGE_SIZE}
            onPageChange={setPage}
            itemLabel="từ vựng"
          />
        </>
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
