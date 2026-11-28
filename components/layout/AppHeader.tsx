"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Moon, Search, Settings, Sun, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";
import { BrandLogo, NAV_ITEMS, SECONDARY_NAV_ITEMS } from "./AppSidebar";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, summary, updateSettings, isHydrated } = useProgress();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (!trimmed) {
      router.push("/vocabulary");
      return;
    }
    router.push(`/vocabulary?q=${encodeURIComponent(trimmed)}`);
  };

  const toggleTheme = () => {
    const next = settings.theme === "dark" ? "light" : "dark";
    updateSettings({ theme: next });
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-card)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo />
          </div>

          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden flex-1 sm:block lg:max-w-md"
          >
            <label htmlFor="header-quick-search" className="sr-only">
              Tìm nhanh từ vựng
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                id="header-quick-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh chữ Hán, pinyin hoặc nghĩa Việt..."
                className="min-h-[42px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] pl-10 pr-4 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-jade)] focus:outline-none"
              />
            </div>
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/vocabulary"
              aria-label="Tìm từ vựng"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)] sm:hidden"
            >
              <Search className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                settings.theme === "dark"
                  ? "Chuyển sang giao diện sáng"
                  : "Chuyển sang giao diện tối"
              }
              title={
                settings.theme === "dark" ? "Giao diện sáng" : "Giao diện tối"
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] transition-colors hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)]"
            >
              {settings.theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--color-gold)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/settings"
              aria-label="Cài đặt"
              className={cn(
                "inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-sm font-semibold transition-colors",
                isActive("/settings")
                  ? "border-[var(--color-jade)] bg-[var(--color-jade-soft)] text-[var(--color-jade)]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:border-[var(--color-jade)] hover:bg-[var(--color-paper-alt)]"
              )}
            >
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Cài đặt</span>
            </Link>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng di động"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex h-full w-80 max-w-[85vw] flex-col bg-[var(--color-card)] shadow-2xl">
            <div className="flex h-[68px] items-center justify-between border-b border-[var(--color-border)] px-4">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-muted)] hover:bg-[var(--color-paper-alt)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[var(--color-border)] p-3">
              <form onSubmit={handleSearch} role="search" className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm từ vựng nhanh..."
                  className="min-h-[42px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] pl-9 pr-3 text-sm text-[var(--color-ink)]"
                />
              </form>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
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
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[var(--color-jade-soft)] font-semibold text-[var(--color-jade)]"
                        : "text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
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

              <div className="my-3 lattice-divider" />

              {SECONDARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[var(--color-jade-soft)] font-semibold text-[var(--color-jade)]"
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
              <div className="rounded-xl bg-[var(--color-paper)] p-3 text-xs">
                <div className="flex items-center justify-between text-[var(--color-muted)]">
                  <span>Từ đã nhớ</span>
                  <span className="tabular-nums font-bold text-[var(--color-jade)]">
                    {isHydrated ? summary.knownVocabulary : 0}/{summary.totalVocabulary}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[var(--color-muted)]">
                  <span>Bài hoàn thành</span>
                  <span className="tabular-nums font-bold text-[var(--color-ink)]">
                    {isHydrated ? summary.completedLessons : 0}/{summary.totalLessons}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
