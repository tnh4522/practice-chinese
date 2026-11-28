"use client";

import Link from "next/link";
import { PageContainer } from "@/components/layout/PageContainer";
import { ErrorState } from "@/components/common/ErrorState";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageContainer title="Có lỗi khi hiển thị trang">
      <ErrorState
        message={error.message || "Ứng dụng gặp sự cố tạm thời."}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={reset}
              className="min-h-[44px] rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)]"
            >
              Thử lại
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-4 py-2 text-sm font-medium text-[var(--color-ink)]"
            >
              Về trang chủ
            </Link>
          </div>
        }
      />
    </PageContainer>
  );
}
