"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Layers, Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { ALL_TOPICS, ALL_VOCABULARY } from "@/data";
import { filterVocabulary } from "@/features/learning/review-engine";
import { useProgress } from "@/hooks/useProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ProgressBar } from "@/components/common/ProgressBar";
import { VocabularyCard } from "./VocabularyCard";
import { VocabularyFilters } from "./VocabularyFilters";
import type { TocflLevel, VocabularyStatus } from "@/types";

const VOCABULARY_PAGE_SIZE = 9;
const CATALOG_PAGE_SIZE = 6;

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
  const hasInitialFilter =
    initialQuery.trim() !== "" ||
    initialTopic !== "ALL" ||
    initialLevel !== "ALL";

  const [viewMode, setViewMode] = useState<"catalog" | "list">(
    hasInitialFilter ? "list" : "catalog"
  );
  const [catalogLevel, setCatalogLevel] = useState<TocflLevel | "ALL">("ALL");
  const [catalogPage, setCatalogPage] = useState(1);

  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<TocflLevel | "ALL">(initialLevel);
  const [topicId, setTopicId] = useState(initialTopic);
  const [status, setStatus] = useState<VocabularyStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);

  const topicStatsMap = useMemo(() => {
    const map = new Map<string, { total: number; mastered: number }>();
    for (const topic of ALL_TOPICS) {
      map.set(topic.id, { total: 0, mastered: 0 });
    }
    for (const item of ALL_VOCABULARY) {
      const entry = map.get(item.topicId);
      if (entry) {
        entry.total += 1;
        if (progress.vocabulary[item.id]?.status === "known") {
          entry.mastered += 1;
        }
      }
    }
    return map;
  }, [progress.vocabulary]);

  const filteredTopics = useMemo(() => {
    if (catalogLevel === "ALL") return ALL_TOPICS;
    return ALL_TOPICS.filter((topic) => topic.level === catalogLevel);
  }, [catalogLevel]);

  const totalCatalogPages = Math.max(
    1,
    Math.ceil(filteredTopics.length / CATALOG_PAGE_SIZE)
  );
  const safeCatalogPage = Math.min(catalogPage, totalCatalogPages);
  const paginatedTopics = useMemo(() => {
    const start = (safeCatalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredTopics.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredTopics, safeCatalogPage]);

  const selectedTopic = useMemo(
    () => ALL_TOPICS.find((topic) => topic.id === topicId) ?? null,
    [topicId]
  );

  const handleSelectTopic = (nextTopicId: string) => {
    setTopicId(nextTopicId);
    setLevel("ALL");
    setQuery("");
    setStatus("ALL");
    setPage(1);
    setViewMode("list");
  };

  const handleViewAll = () => {
    setTopicId("ALL");
    setLevel(catalogLevel);
    setQuery("");
    setStatus("ALL");
    setPage(1);
    setViewMode("list");
  };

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

  if (viewMode === "catalog") {
    return (
      <div className="space-y-6">
        <div className="surface-card flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5"
            role="group"
            aria-label="Lọc từ vựng theo cấp độ"
          >
            {(
              [
                { value: "ALL", label: `Tất cả ${ALL_TOPICS.length} bài` },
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
                  className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    active
                      ? "bg-[var(--color-primary)] text-white shadow-xs"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/vocabulary/review"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[var(--color-primary-dark)]"
            >
              <Sparkles className="h-4 w-4" />
              Học & Ôn tập SRS
            </Link>
            <button
              type="button"
              onClick={handleViewAll}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-xs font-bold text-[var(--color-ink)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <Layers className="h-4 w-4 text-[var(--color-primary)]" />
              Xem tất cả ({ALL_VOCABULARY.length} từ)
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedTopics.map((topic) => {
            const stats = topicStatsMap.get(topic.id) ?? {
              total: 0,
              mastered: 0,
            };
            const isMasteredAll =
              stats.total > 0 && stats.mastered >= stats.total;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSelectTopic(topic.id)}
                className="surface-card group flex flex-col justify-between gap-4 rounded-3xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {topic.level}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isMasteredAll
                          ? "text-[var(--color-jade)]"
                          : "text-[var(--color-muted)]"
                      }`}
                    >
                      {stats.mastered}/{stats.total} đã nhớ
                    </span>
                  </div>

                  <div>
                    <p
                      className="font-chinese text-base font-bold text-[var(--color-ink)]"
                      lang="zh-Hant"
                    >
                      {topic.traditionalName}
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)]">
                      {topic.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-muted)]">
                      {topic.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <ProgressBar
                    value={stats.mastered}
                    max={Math.max(1, stats.total)}
                    tone="jade"
                  />
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[var(--color-muted)]">
                      <BookOpen className="h-3.5 w-3.5" />
                      {stats.total} từ vựng
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition group-hover:bg-[var(--color-primary-dark)]">
                      Xem từ vựng →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <Pagination
          currentPage={safeCatalogPage}
          totalPages={totalCatalogPages}
          totalItems={filteredTopics.length}
          pageSize={CATALOG_PAGE_SIZE}
          onPageChange={setCatalogPage}
          itemLabel="bài học"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setViewMode("catalog")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Chọn bài khác
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {selectedTopic ? (
              <>
                <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {selectedTopic.level}
                </span>
                <span className="text-sm font-bold text-[var(--color-ink)]">
                  {selectedTopic.name}
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-[var(--color-ink)]">
                Tất cả từ vựng Đương Đại 1
              </span>
            )}
          </div>
        </div>

        <Link
          href={
            topicId !== "ALL"
              ? `/vocabulary/review?topic=${encodeURIComponent(topicId)}`
              : "/vocabulary/review"
          }
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[var(--color-primary-dark)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ôn tập chủ đề này</span>
        </Link>
      </div>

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
