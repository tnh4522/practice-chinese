import React from "react";
import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: React.ReactNode;
}

export function ErrorState({
  title = "Đã xảy ra sự cố",
  message,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] p-5 text-[var(--color-ink)]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-danger)]"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[var(--color-danger)]">
            {title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink)]">
            {message}
          </p>
          {action && <div className="mt-3">{action}</div>}
        </div>
      </div>
    </div>
  );
}
