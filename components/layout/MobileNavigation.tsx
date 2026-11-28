"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  Headphones,
  Home,
  Layers,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";

const MOBILE_TABS = [
  { href: "/", label: "Tổng quan", icon: Home },
  { href: "/vocabulary", label: "Từ vựng", icon: BookOpen },
  { href: "/flashcards", label: "Thẻ nhớ", icon: Layers },
  { href: "/practice", label: "Nghe", icon: Headphones },
  { href: "/exercises", label: "Bài tập", icon: ClipboardCheck },
  { href: "/review", label: "Ôn tập", icon: RotateCcw },
] as const;

export function MobileNavigation() {
  const pathname = usePathname();
  const { summary, isHydrated } = useProgress();

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const activeIndex = MOBILE_TABS.findIndex((item) => isActive(item.href));

  return (
    <nav
      aria-label="Điều hướng di động"
      style={{ viewTransitionName: "mobile-nav" }}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-card)]/95 backdrop-blur-md lg:hidden"
    >
      <div className="relative mx-auto grid max-w-lg grid-cols-6">
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className="mobile-nav-indicator pointer-events-none absolute left-0 top-0 flex w-1/6 justify-center"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="h-[2.5px] w-8 rounded-full bg-[var(--color-jade)]" />
          </div>
        )}
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const dueCount =
            item.href === "/review" && isHydrated ? summary.dueVocabularyCount : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-transform duration-150 active:scale-95",
                active
                  ? "font-semibold text-[var(--color-jade)]"
                  : "text-[var(--color-muted)]"
              )}
            >
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {dueCount > 0 && (
                  <span className="tabular-nums absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-seal)] px-1 text-[10px] font-bold text-white">
                    {dueCount > 99 ? "99+" : dueCount}
                  </span>
                )}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
