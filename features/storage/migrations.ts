import { CURRENT_SCHEMA_VERSION } from "@/lib/constants";
import { hanziPathBackupSchema, isSupportedSchemaVersion } from "@/lib/validators";
import type { HanziPathBackup } from "@/types";

export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupValidationError";
  }
}

export function migrateBackup(input: unknown): HanziPathBackup {
  if (!input || typeof input !== "object") {
    throw new BackupValidationError("Tệp sao lưu không phải đối tượng JSON hợp lệ.");
  }

  const candidate = input as Record<string, unknown>;
  if (candidate.app !== "HanziPath") {
    throw new BackupValidationError(
      "Tệp này không thuộc định dạng sao lưu của HanziPath (thiếu mã nhận diện app)."
    );
  }

  const rawVersion = candidate.schemaVersion;
  if (typeof rawVersion !== "number" || !Number.isInteger(rawVersion) || rawVersion < 1) {
    throw new BackupValidationError("Phiên bản dữ liệu (schemaVersion) không hợp lệ.");
  }

  if (!isSupportedSchemaVersion(rawVersion)) {
    throw new BackupValidationError(
      `Phiên bản sao lưu v${rawVersion} mới hơn phiên bản ứng dụng hỗ trợ (v${CURRENT_SCHEMA_VERSION}). Vui lòng cập nhật ứng dụng trước khi nhập.`
    );
  }

  const parsed = hanziPathBackupSchema.safeParse(input);
  if (!parsed.success) {
    throw new BackupValidationError(
      "Cấu trúc dữ liệu tiến độ hoặc cài đặt trong tệp sao lưu bị thiếu hoặc sai định dạng."
    );
  }

  return parsed.data;
}
