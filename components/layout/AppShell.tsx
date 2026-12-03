"use client";

import React, { useEffect, ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { suppressAmbientForRoute } from "@/lib/audio/ambient-music";
import { useProgress } from "@/hooks/useProgress";
import { AppSidebar } from "./AppSidebar";
import { MobileNavigation } from "./MobileNavigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { storageAvailable, storageError, isHydrated } = useProgress();

  const isAudioFocusRoute =
    pathname === "/practice" ||
    pathname.startsWith("/practice/") ||
    pathname === "/speaking" ||
    pathname.startsWith("/speaking/");

  useEffect(() => {
    suppressAmbientForRoute(isAudioFocusRoute);
    return () => suppressAmbientForRoute(false);
  }, [isAudioFocusRoute]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--color-paper)] text-[var(--color-ink)]">
      <AppSidebar />
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-[96px]">
        {isHydrated && (!storageAvailable || storageError) && (
          <div
            role="status"
            className="border-b border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-4 py-2.5 text-center text-xs font-medium text-[var(--color-ink)] sm:text-sm"
          >
            {storageError ??
              "Trình duyệt đang hạn chế LocalStorage. Tiến độ học có thể không được lưu khi đóng tab — hãy dùng tính năng Xuất JSON ở mục Sao lưu."}
          </div>
        )}

        <main className="min-w-0 flex-1 pb-24 lg:pb-6">
          <ViewTransition
            key={pathname}
            enter="page-crossfade"
            exit="page-crossfade"
            default="none"
          >
            <div>{children}</div>
          </ViewTransition>
        </main>
      </div>
      <MobileNavigation />
    </div>
  );
}
