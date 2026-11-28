"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: CustomSelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
}

export function CustomSelect({
  id,
  ariaLabel,
  value,
  options,
  placeholder = "Chọn...",
  onChange,
  className,
  triggerClassName,
  menuClassName,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption?.label ?? placeholder;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < options.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : options.length - 1
        );
      } else if (e.key === "Enter" && highlightedIndex >= 0) {
        const opt = options[highlightedIndex];
        if (opt) {
          e.preventDefault();
          onChange(opt.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [highlightedIndex, onChange, open, options]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={handleToggle}
        className={cn(
          "flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3.5 py-2 text-left text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)]/70 focus-visible:border-[var(--color-jade)] focus-visible:outline-none",
          open && "border-[var(--color-jade)] ring-2 ring-[var(--color-jade)]/15",
          triggerClassName
        )}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-150",
            open && "rotate-180 text-[var(--color-jade)]"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "custom-select-menu surface-elevated absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-72 min-w-[220px] overflow-y-auto rounded-2xl border border-[var(--color-border-strong)] p-1.5",
            menuClassName
          )}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={cn(
                  "flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                  isSelected
                    ? "bg-[var(--color-jade-soft)] font-semibold text-[var(--color-jade)]"
                    : isHighlighted
                      ? "bg-[var(--color-paper-alt)] text-[var(--color-ink)]"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--color-jade)]"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
