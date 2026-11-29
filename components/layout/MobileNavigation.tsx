"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Gamepad2,
  GraduationCap,
  Headphones,
  Home,
  Info,
  Layers,
  LayoutGrid,
  Mic,
  Music,
  RotateCcw,
  Settings,
  VolumeX,
  X,
} from "lucide-react";
import {
  isAmbientBgmEnabled,
  setAmbientBgmEnabled,
  subscribeAmbientBgm,
} from "@/lib/audio/ambient-music";
import { cn } from "@/lib/utils";
import { useProgress } from "@/hooks/useProgress";

const MOBILE_PRIMARY_TABS = [
  { href: "/", label: "Tổng quan", icon: Home },
  { href: "/vocabulary", label: "Từ vựng", icon: BookOpen },
  { href: "/flashcards", label: "Thẻ nhớ", icon: Layers },
  { href: "/exercises", label: "Bài tập", icon: ClipboardCheck },
  { href: "/review", label: "Ôn tập", icon: RotateCcw },
] as const;

const MOBILE_MORE_ITEMS = [
  { href: "/grammar", label: "Ngữ pháp", icon: GraduationCap },
  { href: "/practice", label: "Luyện nghe", icon: Headphones },
  { href: "/speaking", label: "Luyện đọc", icon: Mic },
  { href: "/game", label: "Quiz Game", icon: Gamepad2 },
  { href: "/progress", label: "Tiến độ", icon: BarChart3 },
  { href: "/settings", label: "Cài đặt", icon: Settings },
  { href: "/about", label: "Giới thiệu", icon: Info },
] as const;

export function MobileNavigation() {
  const pathname = usePathname();
  const { summary, isHydrated } = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(() => isAmbientBgmEnabled());

  useEffect(() => {
    return subscribeAmbientBgm(() => {
      setAmbientOn(isAmbientBgmEnabled());
    });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const primaryActiveIndex = MOBILE_PRIMARY_TABS.findIndex((item) =>
    isActive(item.href)
  );
  const isMoreRouteActive = MOBILE_MORE_ITEMS.some((item) =>
    isActive(item.href)
  );
  const activeSlotIndex =
    primaryActiveIndex >= 0 ? primaryActiveIndex : isMoreRouteActive ? 5 : -1;

  return (
    <>
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        aria-label="Điều hướng di động"
        style={{ viewTransitionName: "mobile-nav" }}
        className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md lg:hidden"
      >
        {menuOpen && (
          <div
            role="dialog"
            aria-label="Menu mở rộng"
            className="mobile-menu-panel mb-2.5 rounded-3xl border border-[#b8955a]/30 bg-gradient-to-b from-[#183f37] via-[#13352e] to-[#0b2a26] p-3.5 text-[#fffdf8] shadow-[0_20px_48px_rgba(11,35,30,0.45)]"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#e2cf9f]/15 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="hanzi-serif flex h-8 w-8 items-center justify-center rounded-xl border border-[#e2cf9f]/45 bg-white/10 text-sm font-bold text-[#f3dda8]">
                  漢
                </span>
                <div>
                  <div className="font-heading text-sm font-extrabold leading-tight text-white">
                    Hanzi<span className="text-[#f3dda8]">Path</span>
                  </div>
                  <div className="text-[10px] text-[#cbe0d7]/75">
                    TOCFL A1–A2
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAmbientBgmEnabled(!isAmbientBgmEnabled())}
                aria-pressed={ambientOn}
                className={cn(
                  "inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  ambientOn
                    ? "border-[#e2cf9f]/40 bg-white/15 text-[#f3dda8]"
                    : "border-white/10 bg-white/5 text-[#cbe0d7]/80"
                )}
              >
                {ambientOn ? (
                  <Music className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{ambientOn ? "Nhạc: Bật" : "Nhạc: Tắt"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {MOBILE_MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold transition-colors active:scale-95",
                      active
                        ? "bg-[#fffdf8] text-[#183f37] shadow-xs"
                        : "bg-white/5 text-[#cbe0d7]/90 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="relative grid grid-cols-6 rounded-[24px] border border-[#b8955a]/30 bg-gradient-to-r from-[#183f37] via-[#13352e] to-[#0b2a26] p-1.5 shadow-[0_14px_34px_rgba(11,62,58,0.34)]">
          {activeSlotIndex >= 0 && (
            <div
              aria-hidden="true"
              className="mobile-nav-indicator pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-12px)/6)]"
              style={{ transform: `translateX(${activeSlotIndex * 100}%)` }}
            >
              <div className="h-full w-full rounded-[18px] bg-[#fffdf8] shadow-[0_4px_12px_rgba(0,0,0,0.16)]" />
            </div>
          )}

          {MOBILE_PRIMARY_TABS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const dueCount =
              item.href === "/review" && isHydrated
                ? summary.dueVocabularyCount
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-1 text-[10px] font-semibold transition-colors duration-150 active:scale-95",
                  active
                    ? "text-[#183f37]"
                    : "text-[#cbe0d7]/80 hover:text-white"
                )}
              >
                <span className="relative">
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={active ? 2.25 : 1.85}
                    aria-hidden="true"
                  />
                  {dueCount > 0 && (
                    <span
                      className={cn(
                        "tabular-nums absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-seal)] px-1 text-[9px] font-bold text-white ring-2",
                        active ? "ring-[#fffdf8]" : "ring-[#143730]"
                      )}
                    >
                      {dueCount > 99 ? "99+" : dueCount}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Mở thêm chức năng"
            className={cn(
              "relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-1 text-[10px] font-semibold transition-colors duration-150 active:scale-95",
              isMoreRouteActive
                ? "text-[#183f37]"
                : menuOpen
                  ? "text-[#f3dda8]"
                  : "text-[#cbe0d7]/80 hover:text-white"
            )}
          >
            {menuOpen ? (
              <X className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <LayoutGrid
                className="h-[18px] w-[18px]"
                strokeWidth={isMoreRouteActive ? 2.25 : 1.85}
                aria-hidden="true"
              />
            )}
            <span className="truncate">Thêm</span>
          </button>
        </div>
      </nav>
    </>
  );
}
