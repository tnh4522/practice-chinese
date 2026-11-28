"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  scrollToTop?: boolean;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "mục",
  scrollToTop = true,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pages = getPageNumbers(currentPage, totalPages);

  const handleChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    if (scrollToTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Phân trang"
      className="surface-card flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row"
    >
      <p className="text-xs text-[var(--color-muted)] sm:text-sm">
        Hiển thị{" "}
        <strong className="tabular-nums text-[var(--color-ink)]">
          {startItem}–{endItem}
        </strong>{" "}
        / <span className="tabular-nums">{totalItems}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Trang trước"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="flex h-10 w-7 items-center justify-center text-xs font-semibold text-[var(--color-muted)]"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => handleChange(entry)}
              aria-label={`Trang ${entry}`}
              aria-current={entry === currentPage ? "page" : undefined}
              className={cn(
                "tabular-nums inline-flex h-10 min-w-[40px] items-center justify-center rounded-xl px-2.5 text-sm font-semibold transition-colors",
                entry === currentPage
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)]"
              )}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handleChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Trang sau"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
