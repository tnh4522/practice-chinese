"use client";

import React from "react";
import { Check, Monitor, Moon, Sun, Type } from "lucide-react";
import { CHINESE_FONT_OPTIONS } from "@/lib/constants";
import { useProgress } from "@/hooks/useProgress";
import { AudioSettings } from "@/components/audio/AudioSettings";
import { LoadingState } from "@/components/common/LoadingState";
import type { ChineseFontId, ThemeMode } from "@/types";

export function SettingsPanel() {
  const { settings, updateSettings, isHydrated } = useProgress();

  if (!isHydrated) {
    return <LoadingState label="Đang tải cài đặt..." />;
  }

  const themeOptions: Array<{
    value: ThemeMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { value: "light", label: "Sáng (Giấy ấm)", icon: Sun },
    { value: "dark", label: "Tối (Mực đá)", icon: Moon },
    { value: "system", label: "Theo hệ thống", icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      <section className="surface-card rounded-3xl p-6 space-y-5">
        <h2 className="font-heading text-xl font-bold text-[var(--color-ink)]">
          Tùy chọn hiển thị & mục tiêu học
        </h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-[var(--color-ink)]">Hiển thị phiên âm Pinyin</p>
            <p className="text-sm text-[var(--color-muted)]">
              Tắt Pinyin nếu bạn muốn tự luyện đọc mặt chữ Hán phồn thể.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showPinyin}
            onClick={() => updateSettings({ showPinyin: !settings.showPinyin })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
              settings.showPinyin
                ? "bg-[var(--color-jade)]"
                : "bg-[var(--color-border-strong)]"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.showPinyin ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="daily-goal-select"
              className="text-sm font-medium text-[var(--color-ink)]"
            >
              Mục tiêu học mỗi ngày
            </label>
            <span className="tabular-nums text-sm font-semibold text-[var(--color-primary)]">
              {settings.dailyGoalMinutes} phút/ngày
            </span>
          </div>
          <select
            id="daily-goal-select"
            value={settings.dailyGoalMinutes}
            onChange={(e) =>
              updateSettings({ dailyGoalMinutes: Number.parseInt(e.target.value, 10) })
            }
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] sm:max-w-xs"
          >
            {[5, 10, 15, 20, 30, 45, 60].map((mins) => (
              <option key={mins} value={mins}>
                {mins} phút mỗi ngày
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-[var(--color-ink)]">Giao diện</p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const active = settings.theme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateSettings({ theme: opt.value })}
                  className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-semibold"
                      : "border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="surface-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-[var(--color-ink)]">
              <Type className="h-5 w-5 text-[var(--color-jade)]" aria-hidden="true" />
              <span>Phông chữ tiếng Trung Phồn thể</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Chọn kiểu chữ hiển thị cho toàn bộ từ vựng, thẻ ghi nhớ, ngữ pháp, hội thoại và bài tập trên trang web.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] px-3.5 py-2 text-right">
            <span className="block text-[11px] font-medium text-[var(--color-muted)]">
              Xem trước phông đang dùng
            </span>
            <span className="hanzi text-lg font-bold text-[var(--color-ink)]">
              學中文很有意思！
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Chọn phông chữ tiếng Trung">
          {CHINESE_FONT_OPTIONS.map((font) => {
            const active = settings.chineseFont === font.id;
            return (
              <button
                key={font.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  updateSettings({ chineseFont: font.id as ChineseFontId })
                }
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] shadow-sm"
                    : "border-[var(--color-border)] bg-[var(--color-paper)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-paper-alt)]"
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--color-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-muted)] border border-[var(--color-border)]">
                      {font.styleTag}
                    </span>
                    {active && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <p
                    className="mt-3 text-2xl font-medium tracking-wide text-[var(--color-ink)]"
                    style={{ fontFamily: font.fontFamily }}
                  >
                    {font.sample}
                  </p>
                </div>

                <div className="mt-3 border-t border-[var(--color-border)] pt-2.5">
                  <p className="text-sm font-bold text-[var(--color-ink)]">
                    {font.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-muted)]">
                    {font.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="surface-card rounded-3xl p-6">
        <h2 className="mb-4 font-heading text-xl font-bold text-[var(--color-ink)]">
          Cài đặt phát âm (MP3 & zh-TW)
        </h2>
        <AudioSettings />
      </section>
    </div>
  );
}
