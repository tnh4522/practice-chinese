import type { ZodType } from "zod";
import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_USER_SETTINGS,
  createDefaultUserProgress,
} from "@/lib/constants";
import { userProgressSchema, userSettingsSchema } from "@/lib/validators";
import type { UserProgress, UserSettings } from "@/types";
import { STORAGE_KEYS } from "./storage-keys";

export interface StorageWriteResult {
  ok: boolean;
  error?: string;
}

export function isStorageAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const testKey = "__hanzipath_storage_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorage<T>(
  key: string,
  fallback: T,
  schema?: ZodType<T>
): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (schema) {
      const validated = schema.safeParse(parsed);
      return validated.success ? validated.data : fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): StorageWriteResult {
  if (typeof window === "undefined") {
    return { ok: false, error: "Không thể lưu dữ liệu ngoài trình duyệt." };
  }

  try {
    const serialized = JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return { ok: true };
  } catch (err) {
    const isQuotaError =
      err instanceof DOMException &&
      (err.name === "QuotaExceededError" ||
        err.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return {
      ok: false,
      error: isQuotaError
        ? "Bộ nhớ LocalStorage của trình duyệt đã đầy. Hãy xuất sao lưu JSON để bảo vệ dữ liệu."
        : "Trình duyệt không cho phép ghi vào LocalStorage (có thể đang ở chế độ riêng tư).",
    };
  }
}

export function loadUserProgress(): UserProgress {
  const fallback = createDefaultUserProgress();
  return readStorage<UserProgress>(
    STORAGE_KEYS.progress,
    fallback,
    userProgressSchema
  );
}

export function saveUserProgress(progress: UserProgress): StorageWriteResult {
  const versionResult = writeStorage(STORAGE_KEYS.schemaVersion, CURRENT_SCHEMA_VERSION);
  if (!versionResult.ok) return versionResult;
  return writeStorage(STORAGE_KEYS.progress, progress);
}

export function loadUserSettings(): UserSettings {
  return readStorage<UserSettings>(
    STORAGE_KEYS.settings,
    DEFAULT_USER_SETTINGS,
    userSettingsSchema
  );
}

export function saveUserSettings(settings: UserSettings): StorageWriteResult {
  const versionResult = writeStorage(STORAGE_KEYS.schemaVersion, CURRENT_SCHEMA_VERSION);
  if (!versionResult.ok) return versionResult;
  return writeStorage(STORAGE_KEYS.settings, settings);
}

export function clearUserProgress(): StorageWriteResult {
  const fresh = createDefaultUserProgress();
  return saveUserProgress(fresh);
}
