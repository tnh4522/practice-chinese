import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";

export default function NotFound() {
  return (
    <PageContainer
      title="Không tìm thấy trang"
      description="Nội dung bạn đang tìm kiếm không tồn tại hoặc đường dẫn đã thay đổi."
    >
      <div className="surface-elevated rounded-3xl p-8 text-center">
        <p className="hanzi-serif text-4xl font-bold text-[var(--color-jade)]">
          找不到頁面
        </p>
        <p className="mt-3 text-sm text-[var(--color-muted)]">
          Hãy quay lại trang tổng quan hoặc danh sách từ vựng để tiếp tục lộ trình học.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="cta-jade inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Về trang tổng quan
          </Link>
          <Link
            href="/vocabulary"
            className="inline-flex min-h-[44px] items-center rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-card)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
          >
            Xem kho từ vựng
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
