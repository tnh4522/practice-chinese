import React from "react";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: "primary" | "jade" | "gold";
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "primary",
  showValue = false,
  className,
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const fillColor =
    tone === "jade"
      ? "bg-[var(--color-jade)]"
      : tone === "gold"
        ? "bg-[var(--color-gold)]"
        : "bg-[var(--color-primary)]";

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
          {label && <span className="truncate font-medium">{label}</span>}
          {showValue && <span className="tabular-nums font-semibold text-[var(--color-ink)]">{percent}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Tiến độ"}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-alt)]"
      >
        <div
          className={cn("h-full rounded-full transition-all duration-300", fillColor)}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
