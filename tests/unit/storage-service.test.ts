import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_USER_SETTINGS,
  createDefaultUserProgress,
} from "@/lib/constants";
import {
  loadUserProgress,
  loadUserSettings,
  readStorage,
  saveUserProgress,
  writeStorage,
} from "@/features/storage/storage-service";
import { STORAGE_KEYS } from "@/features/storage/storage-keys";
import { userProgressSchema } from "@/lib/validators";

describe("LocalStorage Service", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("returns default progress and settings when keys are missing", () => {
    const progress = loadUserProgress();
    const settings = loadUserSettings();

    expect(progress.vocabulary).toEqual({});
    expect(progress.lessons).toEqual({});
    expect(progress.sessions).toEqual([]);
    expect(settings).toEqual(DEFAULT_USER_SETTINGS);
  });

  it("reads and writes valid progress data", () => {
    const sample = createDefaultUserProgress("2026-11-26T10:00:00.000Z");
    sample.totalStudySeconds = 180;
    sample.vocabulary["a1-greet-001"] = {
      vocabularyId: "a1-greet-001",
      status: "known",
      correctCount: 2,
      incorrectCount: 0,
      knownStreak: 2,
    };

    const writeRes = saveUserProgress(sample);
    expect(writeRes.ok).toBe(true);

    const loaded = loadUserProgress();
    expect(loaded.totalStudySeconds).toBe(180);
    expect(loaded.vocabulary["a1-greet-001"]?.status).toBe("known");
  });

  it("falls back safely on corrupted JSON or invalid schema", () => {
    window.localStorage.setItem(STORAGE_KEYS.progress, "{bad json");
    const fallback = createDefaultUserProgress("2026-11-26T10:00:00.000Z");
    expect(
      readStorage(STORAGE_KEYS.progress, fallback, userProgressSchema)
    ).toEqual(fallback);

    window.localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify({ invalid: true })
    );
    expect(
      readStorage(STORAGE_KEYS.progress, fallback, userProgressSchema)
    ).toEqual(fallback);
  });

  it("handles storage write failures and quota errors gracefully", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    const result = writeStorage(STORAGE_KEYS.progress, { ok: 1 });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("LocalStorage");
  });

  it("handles unavailable window/localStorage gracefully", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    const fallback = createDefaultUserProgress("2026-11-26T10:00:00.000Z");
    expect(
      readStorage(STORAGE_KEYS.progress, fallback, userProgressSchema)
    ).toEqual(fallback);
  });
});
