import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, HardDrive, Volume2 } from "lucide-react";
import { ALL_VOCABULARY } from "@/data";
import { PageContainer } from "@/components/layout/PageContainer";

export const metadata: Metadata = {
  title: "Giới thiệu HanziPath",
  description: "Thông tin về ứng dụng học tiếng Trung phồn thể theo Giáo trình Đương Đại 1 (TOCFL A1–A2).",
};

export default function AboutPage() {
  return (
    <PageContainer
      title="Giới thiệu HanziPath"
      description="Website tự học tiếng Trung phồn thể (正體中文) theo Giáo trình Đương Đại 1 (當代中文課程第一冊) dành cho người Việt."
    >
      <div className="grid gap-5 md:grid-cols-3">
        <div className="surface-card rounded-3xl p-6 space-y-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
            Giáo trình Đương Đại 1 (15 bài)
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-muted)]">
            100% nội dung học tập sử dụng chữ Hán phồn thể theo Sách giáo trình (SGK) Đương Đại 1, gồm hội thoại, từ vựng, ngữ pháp và bài tập sát thực tế đời sống Đài Loan.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6 space-y-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <HardDrive className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
            Lưu trữ cục bộ & Dữ liệu mở
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-muted)]">
            Không yêu cầu tài khoản, không backend hay cơ sở dữ liệu từ xa. Tiến độ học và cài đặt được lưu ngay trên LocalStorage của trình duyệt và có thể xuất/nhập bằng tệp JSON bất cứ lúc nào.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6 space-y-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-gold-soft)] text-[var(--color-gold)]">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-lg font-bold text-[var(--color-ink)]">
            Audio SGK & Web Speech zh-TW
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-muted)]">
            Kết hợp tệp nghe MP3 từ thư mục Sách giáo trình (SGK) Đương Đại 1 và trình đọc giọng nói Web Speech API (ưu tiên giọng Đài Loan zh-TW).
          </p>
        </div>
      </div>

      <section className="banner-emerald rounded-3xl p-7 text-white sm:p-8">
        <h2 className="font-heading text-2xl font-extrabold text-white">
          Bắt đầu lộ trình học ngay hôm nay
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#b9cec6]">
          Chọn khám phá kho từ vựng, luyện nghe trực tiếp với file MP3 giáo trình hoặc sao lưu dữ liệu học tập cá nhân.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/vocabulary"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#f3dda8] px-5 py-2.5 text-sm font-extrabold text-[#183f37] hover:bg-[#fff1cf]"
          >
            <span>Khám phá {ALL_VOCABULARY.length} từ vựng Đương Đại 1</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/practice"
            className="inline-flex min-h-[44px] items-center rounded-2xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/15"
          >
            Làm bài kiểm tra & nghe MP3
          </Link>
          <Link
            href="/settings"
            className="inline-flex min-h-[44px] items-center rounded-2xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/15"
          >
            Sao lưu dữ liệu JSON
          </Link>
        </div>
      </section>
    </PageContainer>
  );
}
