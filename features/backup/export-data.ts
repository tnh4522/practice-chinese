import { CURRENT_SCHEMA_VERSION } from "@/lib/constants";
import type { HanziPathBackup, UserProgress, UserSettings } from "@/types";

export function createBackupPayload(
  progress: UserProgress,
  settings: UserSettings,
  now = new Date()
): HanziPathBackup {
  return {
    app: "HanziPath",
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    progress,
    settings,
  };
}

export function serializeBackup(backup: HanziPathBackup): string {
  return JSON.stringify(backup, null, 2);
}

export function getBackupFilename(now = new Date()): string {
  return `hanzipath-backup-${now.toISOString().slice(0, 10)}.json`;
}

export function exportBackup(
  progress: UserProgress,
  settings: UserSettings
): HanziPathBackup {
  const payload = createBackupPayload(progress, settings);
  if (typeof window === "undefined" || typeof document === "undefined") {
    return payload;
  }

  const blob = new Blob([serializeBackup(payload)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = getBackupFilename();
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return payload;
}
