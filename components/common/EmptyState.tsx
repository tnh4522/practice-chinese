import React from "react";
import { BookOpen } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
        {icon ?? <BookOpen className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h2 className="font-heading text-xl font-bold text-[var(--color-ink)]">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
