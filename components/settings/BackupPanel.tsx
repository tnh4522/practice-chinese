"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Download, Trash2, Upload } from "lucide-react";
import { formatVietnameseDate } from "@/lib/date";
import { formatStudyDuration } from "@/lib/utils";
import { exportBackup } from "@/features/backup/export-data";
import {
  parseAndValidateBackup,
  type BackupPreview,
  type ImportMode,
} from "@/features/backup/import-data";
import { BackupValidationError } from "@/features/storage/migrations";
import { useProgress } from "@/hooks/useProgress";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ErrorState } from "@/components/common/ErrorState";

export function BackupPanel() {
  const { progress, settings, restoreBackup, resetProgress } = useProgress();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>("replace");
  const [confirmImportOpen, setConfirmImportOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = () => {
    setErrorMessage(null);
    exportBackup(progress, settings);
    setStatusMessage("Đã xuất tệp sao lưu JSON về thiết bị của bạn.");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setPreview(null);

    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const validatedPreview = parseAndValidateBackup(text, file.size);
      setPreview(validatedPreview);
    } catch (err) {
      if (err instanceof BackupValidationError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể đọc tệp được chọn.");
      }
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleConfirmImport = () => {
    if (!preview) return;
    const ok = restoreBackup(preview.backup, importMode);
    setConfirmImportOpen(false);

    if (ok) {
      setStatusMessage(
        importMode === "replace"
          ? "Đã khôi phục toàn bộ tiến độ và cài đặt từ tệp sao lưu."
          : "Đã hợp nhất dữ liệu sao lưu vào tiến độ hiện tại."
      );
      setPreview(null);
    } else {
      setErrorMessage("Không thể ghi dữ liệu vào LocalStorage.");
    }
  };

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmResetOpen(false);
    setStatusMessage("Đã đặt lại toàn bộ tiến độ học tập về mặc định.");
  };

  return (
    <section className="surface-card space-y-5 rounded-3xl p-6">
      <h2 className="font-heading text-xl font-bold text-[var(--color-ink)]">
        Sao lưu &amp; Khôi phục dữ liệu
      </h2>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[var(--color-ink)]">
            Sao lưu dữ liệu học tập (JSON)
          </h3>
          <p className="mt-0.5 text-sm text-[var(--color-muted)]">
            Xuất tiến độ và cài đặt để lưu trữ hoặc chuyển sang trình duyệt khác.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Xuất sao lưu JSON</span>
        </button>
      </div>

      <div className="lattice-divider" />

      <div>
        <h3 className="text-base font-semibold text-[var(--color-ink)]">
          Khôi phục từ tệp sao lưu
        </h3>
        <p className="mt-0.5 text-sm text-[var(--color-muted)]">
          Dữ liệu được kiểm tra cấu trúc và phiên bản trước khi ghi vào LocalStorage.
        </p>

        <div className="mt-3">
          <label
            htmlFor="backup-file-input"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
          >
            <Upload className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <span>Chọn tệp .json để nhập</span>
          </label>
          <input
            id="backup-file-input"
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      </div>

      {errorMessage && <ErrorState title="Tệp sao lưu không hợp lệ" message={errorMessage} />}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--color-jade)]/40 bg-[var(--color-jade-soft)] p-4 text-sm font-medium text-[var(--color-ink)]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-jade)]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {preview && (
        <div className="rounded-2xl border border-[var(--color-primary)]/40 bg-[var(--color-paper)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[var(--color-ink)]">
              Xem trước dữ liệu sao lưu (v{preview.backup.schemaVersion})
            </h4>
            <span className="text-xs text-[var(--color-muted)]">
              Xuất ngày: {formatVietnameseDate(preview.backup.exportedAt)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--color-card)] p-3">
              <div className="text-[var(--color-muted)]">Từ có tiến độ</div>
              <div className="mt-0.5 tabular-nums text-base font-bold text-[var(--color-ink)]">
                {preview.vocabularyCount}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-card)] p-3">
              <div className="text-[var(--color-muted)]">Từ đã nhớ</div>
              <div className="mt-0.5 tabular-nums text-base font-bold text-[var(--color-jade)]">
                {preview.knownCount}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-card)] p-3">
              <div className="text-[var(--color-muted)]">Bài đạt</div>
              <div className="mt-0.5 tabular-nums text-base font-bold text-[var(--color-primary)]">
                {preview.completedLessonsCount}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-card)] p-3">
              <div className="text-[var(--color-muted)]">Thời gian học</div>
              <div className="mt-0.5 tabular-nums text-base font-bold text-[var(--color-ink)]">
                {formatStudyDuration(preview.totalStudySeconds)}
              </div>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setImportMode("replace")}
              className={`rounded-xl border p-3 text-left text-xs ${
                importMode === "replace"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                  : "border-[var(--color-border)] bg-[var(--color-card)]"
              }`}
            >
              <div className="font-semibold text-[var(--color-ink)]">
                Thay thế toàn bộ (Replace)
              </div>
              <p className="mt-0.5 text-[var(--color-muted)]">
                Ghi đè toàn bộ tiến độ và cài đặt hiện tại bằng bản sao lưu này.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setImportMode("merge")}
              className={`rounded-xl border p-3 text-left text-xs ${
                importMode === "merge"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                  : "border-[var(--color-border)] bg-[var(--color-card)]"
              }`}
            >
              <div className="font-semibold text-[var(--color-ink)]">
                Hợp nhất thông minh (Merge)
              </div>
              <p className="mt-0.5 text-[var(--color-muted)]">
                Giữ trạng thái học tốt hơn cho từng từ và điểm cao nhất của mỗi bài.
              </p>
            </button>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="min-h-[44px] rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-medium text-[var(--color-ink)]"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={() => setConfirmImportOpen(true)}
              className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
            >
              Áp dụng dữ liệu nhập
            </button>
          </div>
        </div>
      )}

      <div className="lattice-divider" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[var(--color-danger)]">
            Đặt lại tiến độ học tập
          </h3>
          <p className="mt-0.5 text-sm text-[var(--color-muted)]">
            Xóa toàn bộ từ đã nhớ, kết quả quiz và lịch sử học trên trình duyệt này.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-danger)]/40 bg-[var(--color-danger-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-danger)] hover:opacity-90"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Xóa tiến độ</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmImportOpen}
        title={
          importMode === "replace"
            ? "Xác nhận ghi đè tiến độ hiện tại?"
            : "Xác nhận hợp nhất dữ liệu sao lưu?"
        }
        description={
          importMode === "replace"
            ? "Thao tác này sẽ thay thế toàn bộ tiến độ và cài đặt hiện tại trên thiết bị bằng dữ liệu trong tệp JSON."
            : "Dữ liệu trong tệp JSON sẽ được hợp nhất với tiến độ hiện có của bạn."
        }
        confirmLabel="Xác nhận nhập"
        onConfirm={handleConfirmImport}
        onCancel={() => setConfirmImportOpen(false)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Xác nhận xóa toàn bộ tiến độ?"
        description="Toàn bộ lịch sử học, số từ đã nhớ và điểm bài kiểm tra sẽ bị xóa vĩnh viễn khỏi trình duyệt này nếu bạn chưa xuất sao lưu JSON."
        confirmLabel="Xóa tiến độ"
        tone="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </section>
  );
}
