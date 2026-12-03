"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ALL_GRAMMAR } from "@/data";
import { filterGrammar } from "@/features/learning/review-engine";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { GrammarCard } from "./GrammarCard";
import type { TocflLevel } from "@/types";

const GRAMMAR_PAGE_SIZE = 6;

export function GrammarList() {
  const [level, setLevel] = useState<TocflLevel | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => filterGrammar(ALL_GRAMMAR, level, query),
    [level, query]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / GRAMMAR_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * GRAMMAR_PAGE_SIZE;
    return filtered.slice(start, start + GRAMMAR_PAGE_SIZE);
  }, [filtered, safePage]);

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex w-full flex-wrap gap-1.5 rounded-2xl border border-[var(--color-gold-border)]/30 bg-[var(--color-gold-soft)] p-1.5 sm:inline-flex sm:w-auto"
          role="group"
          aria-label="Lọc ngữ pháp theo cấp độ"
        >
          {(["ALL", "A1", "A2"] as const).map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLevel(lvl);
                  setPage(1);
                }}
                className={`min-h-[38px] flex-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:flex-initial sm:px-4 sm:text-sm ${
                  active
                    ? "bg-[var(--color-primary)] text-white shadow-xs"
                    : "text-[var(--color-ink)] hover:bg-[var(--color-card)]"
                }`}
              >
                {lvl === "ALL" ? `Tất cả (${ALL_GRAMMAR.length})` : `TOCFL ${lvl}`}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="grammar-search" className="sr-only">
            Tìm điểm ngữ pháp
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
            aria-hidden="true"
          />
          <input
            id="grammar-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mẫu câu, ví dụ (是, 比, 了...)"
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] pl-10 pr-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-jade)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Không tìm thấy chủ điểm ngữ pháp"
          description="Thử xóa từ khóa tìm kiếm hoặc chọn lại cấp độ A1/A2."
          action={
            <button
              type="button"
              onClick={() => {
                setLevel("ALL");
                setQuery("");
                setPage(1);
              }}
              className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white"
            >
              Xem tất cả ngữ pháp
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {paginatedItems.map((item) => (
              <GrammarCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={GRAMMAR_PAGE_SIZE}
            onPageChange={setPage}
            itemLabel="điểm ngữ pháp"
          />
        </>
      )}
    </div>
  );
}
