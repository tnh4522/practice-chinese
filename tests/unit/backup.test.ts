import { describe, expect, it } from "vitest";
import {
  DEFAULT_USER_SETTINGS,
  createDefaultUserProgress,
} from "@/lib/constants";
import { createBackupPayload, serializeBackup } from "@/features/backup/export-data";
import {
  mergeUserProgress,
  parseAndValidateBackup,
} from "@/features/backup/import-data";
import { BackupValidationError } from "@/features/storage/migrations";

describe("Backup Export & Import", () => {
  it("exports valid JSON backup payload with schemaVersion", () => {
    const progress = createDefaultUserProgress("2026-11-26T09:00:00.000Z");
    progress.vocabulary["a1-greet-001"] = {
      vocabularyId: "a1-greet-001",
      status: "known",
      correctCount: 1,
      incorrectCount: 0,
      knownStreak: 1,
    };

    const payload = createBackupPayload(progress, DEFAULT_USER_SETTINGS);
    expect(payload.app).toBe("HanziPath");
    expect(payload.schemaVersion).toBe(1);

    const json = serializeBackup(payload);
    const preview = parseAndValidateBackup(json);
    expect(preview.vocabularyCount).toBe(1);
    expect(preview.knownCount).toBe(1);
  });

  it("rejects invalid JSON, wrong app identifier, and unsupported future versions", () => {
    expect(() => parseAndValidateBackup("{invalid")).toThrow(
      BackupValidationError
    );

    expect(() =>
      parseAndValidateBackup(JSON.stringify({ app: "OtherApp", schemaVersion: 1 }))
    ).toThrow(BackupValidationError);

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          app: "HanziPath",
          schemaVersion: 99,
          exportedAt: "2026-11-26T09:00:00.000Z",
          progress: createDefaultUserProgress(),
          settings: DEFAULT_USER_SETTINGS,
        })
      )
    ).toThrow(/mới hơn/);
  });

  it("merges progress keeping stronger mastery and best scores", () => {
    const current = createDefaultUserProgress("2026-11-26T08:00:00.000Z");
    current.vocabulary["a1-greet-001"] = {
      vocabularyId: "a1-greet-001",
      status: "learning",
      correctCount: 0,
      incorrectCount: 1,
      knownStreak: 0,
    };
    current.lessons["lesson-a1-01"] = {
      lessonId: "lesson-a1-01",
      completed: false,
      bestScore: 50,
      attempts: 1,
    };

    const incoming = createDefaultUserProgress("2026-11-26T09:00:00.000Z");
    incoming.vocabulary["a1-greet-001"] = {
      vocabularyId: "a1-greet-001",
      status: "known",
      correctCount: 2,
      incorrectCount: 0,
      knownStreak: 2,
    };
    incoming.lessons["lesson-a1-01"] = {
      lessonId: "lesson-a1-01",
      completed: true,
      bestScore: 85,
      attempts: 2,
    };

    const merged = mergeUserProgress(current, incoming);
    expect(merged.vocabulary["a1-greet-001"]?.status).toBe("known");
    expect(merged.lessons["lesson-a1-01"]?.bestScore).toBe(85);
    expect(merged.lessons["lesson-a1-01"]?.completed).toBe(true);
  });

  it("defaults chineseFont to noto-sans when importing legacy settings without chineseFont", () => {
    const legacySettings = {
      audioEnabled: DEFAULT_USER_SETTINGS.audioEnabled,
      preferredAudioMode: DEFAULT_USER_SETTINGS.preferredAudioMode,
      speechRate: DEFAULT_USER_SETTINGS.speechRate,
      showPinyin: DEFAULT_USER_SETTINGS.showPinyin,
      dailyGoalMinutes: DEFAULT_USER_SETTINGS.dailyGoalMinutes,
      theme: DEFAULT_USER_SETTINGS.theme,
    };
    const json = JSON.stringify({
      app: "HanziPath",
      schemaVersion: 1,
      exportedAt: "2026-11-26T09:00:00.000Z",
      progress: createDefaultUserProgress("2026-11-26T09:00:00.000Z"),
      settings: legacySettings,
    });
    const parsed = parseAndValidateBackup(json);
    expect(parsed.backup.settings.chineseFont).toBe("noto-sans");
  });
});
