import React from "react";

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = "Đang tải dữ liệu học tập..." }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="surface-card flex flex-col gap-4 rounded-2xl p-6"
    >
      <div className="flex items-center gap-3">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
        <span className="text-sm font-medium text-[var(--color-muted)]">{label}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-20 animate-pulse rounded-xl bg-[var(--color-paper-alt)]" />
        <div className="h-20 animate-pulse rounded-xl bg-[var(--color-paper-alt)]" />
      </div>
    </div>
  );
}
