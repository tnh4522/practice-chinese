"use client";

import React from "react";
import { useProgress } from "@/hooks/useProgress";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { MobileNavigation } from "./MobileNavigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { storageAvailable, storageError, isHydrated } = useProgress();

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      <AppSidebar />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <AppHeader />

        {isHydrated && (!storageAvailable || storageError) && (
          <div
            role="status"
            className="border-b border-[var(--color-gold-border)]/40 bg-[var(--color-gold-soft)] px-4 py-2.5 text-center text-xs font-medium text-[var(--color-ink)] sm:text-sm"
          >
            {storageError ??
              "Trình duyệt đang hạn chế LocalStorage. Tiến độ học có thể không được lưu khi đóng tab — hãy dùng tính năng Xuất JSON ở mục Sao lưu."}
          </div>
        )}

        <main className="flex-1 pb-20 lg:pb-6">{children}</main>

        <div className="pb-16 lg:pb-0">
          <AppFooter />
        </div>
      </div>
      <MobileNavigation />
    </div>
  );
}
