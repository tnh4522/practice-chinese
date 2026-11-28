"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
  Mic,
  Music,
  RotateCcw,
  Settings,
  VolumeX,
} from "lucide-react";
import {
  isAmbientBgmEnabled,
  loadAmbientPreference,
  setAmbientBgmEnabled,
  subscribeAmbientBgm,
  tryPlayAmbientAudio,
} from "@/lib/audio/ambient-music";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";

export const NAV_ITEMS = [
  { href: "/", label: "Tổng quan", icon: Home },
  { href: "/vocabulary", label: "Từ vựng", icon: BookOpen },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/grammar", label: "Ngữ pháp", icon: GraduationCap },
  { href: "/practice", label: "Luyện nghe", icon: Headphones },
  { href: "/speaking", label: "Luyện đọc", icon: Mic },
  { href: "/exercises", label: "Bài tập", icon: ClipboardCheck },
  { href: "/game", label: "Quiz Game", icon: Gamepad2 },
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
  const navRef = useRef<HTMLElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [ambientOn, setAmbientOn] = useState(true);

  useEffect(() => {
    const preferred = loadAmbientPreference();
    setAmbientBgmEnabled(preferred);

    const unsubscribe = subscribeAmbientBgm(() => {
      setAmbientOn(isAmbientBgmEnabled());
    });

    if (preferred) {
      let cleanedUp = false;
      const unlockOnGesture = () => {
        if (cleanedUp) return;
        void tryPlayAmbientAudio();
      };

      void tryPlayAmbientAudio().then((started) => {
        if (!started && !cleanedUp) {
          window.addEventListener("pointerdown", unlockOnGesture, { once: true });
          window.addEventListener("keydown", unlockOnGesture, { once: true });
        }
      });

      return () => {
        cleanedUp = true;
        unsubscribe();
        window.removeEventListener("pointerdown", unlockOnGesture);
        window.removeEventListener("keydown", unlockOnGesture);
      };
    }

    return unsubscribe;
  }, []);

  const toggleAmbient = () => {
    setAmbientBgmEnabled(!isAmbientBgmEnabled());
  };

  const isActive = useCallback(
    (href: string) =>
      href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`),
    [pathname]
  );

  const allItems = [...NAV_ITEMS, ...SECONDARY_NAV_ITEMS];
  const activeHref = allItems.find((item) => isActive(item.href))?.href ?? null;

  const syncIndicator = useCallback(() => {
    const indicatorEl = indicatorRef.current;
    if (!indicatorEl) return;

    if (!activeHref) {
      indicatorEl.style.opacity = "0";
      return;
    }

    const activeEl = itemRefs.current[activeHref];
    if (!activeEl) {
      indicatorEl.style.opacity = "0";
      return;
    }

    indicatorEl.style.transform = `translate3d(-50%, ${activeEl.offsetTop}px, 0)`;
    indicatorEl.style.opacity = "1";
  }, [activeHref]);

  useLayoutEffect(() => {
    syncIndicator();
    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      syncIndicator();
    });
    observer.observe(navEl);
    return () => observer.disconnect();
  }, [syncIndicator]);

  const renderRailItem = (
    item: (typeof allItems)[number],
    badgeCount = 0
  ) => {
    const Icon = item.icon;
    const active = activeHref === item.href;

    return (
      <Link
        key={item.href}
        ref={(el) => {
          itemRefs.current[item.href] = el;
        }}
        href={item.href}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        className={cn(
          "nav-rail-item group/nav relative z-10 flex h-10 w-10 items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold-light)]",
          active ? "text-[#183f37]" : "text-[#cbe0d7]/75 hover:text-[#fffdf8]"
        )}
      >
        <Icon
          className="nav-rail-icon h-[18px] w-[18px] shrink-0"
          strokeWidth={active ? 2.25 : 1.85}
          aria-hidden="true"
        />

        {badgeCount > 0 && (
          <span
            aria-hidden="true"
            className={cn(
              "tabular-nums absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2",
              active
                ? "bg-[var(--color-seal)] ring-[#fffdf8]"
                : "bg-[var(--color-seal)] ring-[#153932]"
            )}
          >
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}

        <span
          role="tooltip"
          className="nav-rail-tooltip absolute left-[calc(100%+14px)] top-1/2 z-50 flex items-center whitespace-nowrap rounded-xl border border-[#b8955a]/30 bg-[#143730] px-3 py-1.5 text-xs font-semibold text-[#fffdf8] shadow-[0_10px_24px_rgba(11,35,30,0.32)]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b border-l border-[#b8955a]/30 bg-[#143730]"
          />
          <span>{item.label}</span>
          {badgeCount > 0 && (
            <span className="tabular-nums ml-1.5 rounded-full bg-[var(--color-seal)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
              {badgeCount}
            </span>
          )}
        </span>
      </Link>
    );
  };

  return (
    <aside
      aria-label="Điều hướng chính"
      style={{ viewTransitionName: "sidebar-rail" }}
      className="hidden lg:fixed lg:inset-y-4 lg:left-4 lg:z-30 lg:flex lg:w-[68px] lg:flex-col lg:items-center lg:rounded-[26px] lg:border lg:border-[#b8955a]/25 lg:bg-gradient-to-b lg:from-[#183f37] lg:via-[#13352e] lg:to-[#0b2a26] lg:py-3.5 lg:shadow-[0_18px_40px_rgba(11,62,58,0.28)] dark:lg:border-white/10 dark:lg:from-[#163831] dark:lg:to-[#0c201c] dark:lg:shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
    >
      <Link
        href="/"
        aria-label="HanziPath — Trang chủ"
        className="nav-rail-item group/nav relative mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#e2cf9f]/45 bg-white/10 text-[#f3dda8] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold-light)]"
      >
        <span className="hanzi-serif nav-rail-icon text-lg font-bold leading-none">
          漢
        </span>
        <span
          role="tooltip"
          className="nav-rail-tooltip absolute left-[calc(100%+14px)] top-1/2 z-50 flex items-center whitespace-nowrap rounded-xl border border-[#b8955a]/30 bg-[#143730] px-3 py-1.5 text-xs font-semibold text-[#fffdf8] shadow-[0_10px_24px_rgba(11,35,30,0.32)]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b border-l border-[#b8955a]/30 bg-[#143730]"
          />
          HanziPath
        </span>
      </Link>

      <div className="mb-2.5 h-px w-7 bg-[#e2cf9f]/20" aria-hidden="true" />

      <nav
        ref={navRef}
        className="relative flex w-full flex-1 flex-col items-center gap-1"
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="nav-rail-indicator pointer-events-none absolute left-1/2 top-0 h-10 w-10 rounded-2xl bg-[#fffdf8] opacity-0 shadow-[0_6px_16px_rgba(255,255,255,0.16)]"
          style={{ transform: "translate3d(-50%, 0px, 0)" }}
        />

        <div className="flex flex-col items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const dueCount =
              item.href === "/review" && isHydrated
                ? summary.dueVocabularyCount
                : 0;
            return renderRailItem(item, dueCount);
          })}
        </div>

        <div className="mt-auto flex flex-col items-center gap-1 pt-2">
          <div className="mb-1.5 h-px w-7 bg-[#e2cf9f]/20" aria-hidden="true" />
          <button
            type="button"
            onClick={toggleAmbient}
            aria-label={ambientOn ? "Tắt nhạc thư giãn" : "Bật nhạc thư giãn"}
            aria-pressed={ambientOn}
            className={cn(
              "nav-rail-item group/nav relative z-10 flex h-10 w-10 items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold-light)]",
              ambientOn
                ? "bg-white/15 text-[#f3dda8]"
                : "text-[#cbe0d7]/75 hover:text-[#fffdf8]"
            )}
          >
            {ambientOn ? (
              <Music className="nav-rail-icon h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="nav-rail-icon h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            )}
            <span
              role="tooltip"
              className="nav-rail-tooltip absolute left-[calc(100%+14px)] top-1/2 z-50 flex items-center whitespace-nowrap rounded-xl border border-[#b8955a]/30 bg-[#143730] px-3 py-1.5 text-xs font-semibold text-[#fffdf8] shadow-[0_10px_24px_rgba(11,35,30,0.32)]"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b border-l border-[#b8955a]/30 bg-[#143730]"
              />
              {ambientOn ? "Nhạc thư giãn: Bật" : "Nhạc thư giãn: Tắt"}
            </span>
          </button>
          {SECONDARY_NAV_ITEMS.map((item) => renderRailItem(item))}
        </div>
      </nav>
    </aside>
  );
}
