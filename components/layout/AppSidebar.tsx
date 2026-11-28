"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Database,
  Gamepad2,
  GraduationCap,
  Headphones,
  Home,
  Info,
  Layers,
  RotateCcw,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";

export const NAV_ITEMS = [
  { href: "/", label: "Tổng quan", icon: Home },
  { href: "/vocabulary", label: "Từ vựng", icon: BookOpen },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/grammar", label: "Ngữ pháp", icon: GraduationCap },
  { href: "/practice", label: "Luyện nghe", icon: Headphones },
  { href: "/game", label: "Quiz Game", icon: Gamepad2 },
  { href: "/exercises", label: "Bài tập", icon: ClipboardCheck },
  { href: "/review", label: "Ôn tập", icon: RotateCcw },
  { href: "/progress", label: "Tiến độ", icon: BarChart3 },
] as const;

export const SECONDARY_NAV_ITEMS = [
  { href: "/settings", label: "Cài đặt", icon: Settings },
  { href: "/backup", label: "Sao lưu", icon: Database },
  { href: "/about", label: "Giới thiệu", icon: Info },
] as const;

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5">
      <div
        aria-hidden="true"
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-[1.03] ${
          inverted
            ? "border-[var(--color-gold-light)]/60 bg-white/10 text-[var(--color-gold-light)]"
            : "border-[var(--color-gold-border)]/70 bg-gradient-to-br from-[#1b594d] to-[#0b3e3a] text-[#fffdf8] shadow-sm"
        }`}
      >
        <span className="hanzi-serif text-lg font-bold leading-none">漢</span>
      </div>
      <div className="min-w-0 leading-tight">
        <div
          className={`font-heading text-lg font-extrabold tracking-tight ${
            inverted ? "text-[#fffdf8]" : "text-[var(--color-ink)]"
          }`}
        >
          Hanzi
          <span
            className={
              inverted ? "text-[var(--color-gold-light)]" : "text-[var(--color-jade)]"
            }
          >
            Path
          </span>
        </div>
        <div
          className={`truncate text-[11px] font-medium ${
            inverted ? "text-[#b9cec6]" : "text-[var(--color-muted)]"
          }`}
        >
          Phồn thể · TOCFL A1–A2
        </div>
      </div>
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { summary, isHydrated } = useProgress();

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside
      aria-label="Điều hướng chính"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[var(--color-border)] lg:bg-[var(--color-card)]"
    >
      <div className="flex h-[68px] items-center border-b border-[var(--color-border)] px-5">
        <BrandLogo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const showDueBadge =
            item.href === "/review" &&
            isHydrated &&
            summary.dueVocabularyCount > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[var(--color-jade-soft)] font-semibold text-[var(--color-jade)]"
                  : "text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[var(--color-jade)]" : "text-[var(--color-muted)]"
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
              {showDueBadge && (
                <span className="tabular-nums rounded-full bg-[var(--color-seal)] px-2 py-0.5 text-xs font-bold text-white">
                  {summary.dueVocabularyCount}
                </span>
              )}
            </Link>
          );
        })}

        <div className="my-4 lattice-divider" />

        {SECONDARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[var(--color-jade-soft)] font-bold text-[var(--color-jade)]"
                  : "text-[var(--color-muted)] hover:bg-[var(--color-paper-alt)] hover:text-[var(--color-ink)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--color-border)] p-4">
        <div className="rounded-2xl border border-[var(--color-gold-border)]/35 bg-[var(--color-gold-soft)]/70 p-3.5">
          <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
            <span>Từ đã nhớ</span>
            <span className="tabular-nums font-bold text-[var(--color-jade)]">
              {isHydrated ? summary.knownVocabulary : 0}/{summary.totalVocabulary}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--color-muted)]">
            <span>Bài hoàn thành</span>
            <span className="tabular-nums font-bold text-[var(--color-ink)]">
              {isHydrated ? summary.completedLessons : 0}/{summary.totalLessons}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
