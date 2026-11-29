import React from "react";
import Link from "next/link";
import { BrandLogo } from "./AppSidebar";

export function AppFooter() {
  return (
    <footer className="mt-12 bg-[#183f37] text-[#d9e8e2]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <BrandLogo inverted />
            <p className="text-sm font-semibold text-[#f3dda8]">
              Tự học tiếng Trung Phồn thể chuẩn Đài Loan
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#b9cec6]">
              Lộ trình 15 bài Giáo trình Đương Đại 1 (TOCFL A1–A2) dành riêng cho người Việt: từ vựng, flashcard, ngữ pháp, nghe MP3 và 5 dạng bài tập tự chấm điểm.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <nav aria-label="Học tập" className="space-y-2.5">
              <h2 className="font-heading text-base font-bold text-[#f3dda8]">
                Học tập
              </h2>
              <ul className="space-y-2 text-sm text-[#b9cec6]">
                <li>
                  <Link href="/vocabulary" className="hover:text-white">
                    Kho từ vựng Phồn thể
                  </Link>
                </li>
                <li>
                  <Link href="/flashcards" className="hover:text-white">
                    Thẻ ghi nhớ Flashcards
                  </Link>
                </li>
                <li>
                  <Link href="/grammar" className="hover:text-white">
                    Ngữ pháp TOCFL A1–A2
                  </Link>
                </li>
                <li>
                  <Link href="/review" className="hover:text-white">
                    Ôn tập giãn cách
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Thực hành" className="space-y-2.5">
              <h2 className="font-heading text-base font-bold text-[#f3dda8]">
                Thực hành
              </h2>
              <ul className="space-y-2 text-sm text-[#b9cec6]">
                <li>
                  <Link href="/practice" className="hover:text-white">
                    Luyện nghe & Quiz SGK
                  </Link>
                </li>
                <li>
                  <Link href="/exercises" className="hover:text-white">
                    Bài tập 5 dạng (Bài 1–15)
                  </Link>
                </li>
                <li>
                  <Link href="/progress" className="hover:text-white">
                    Thống kê tiến độ
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Hệ thống" className="space-y-2.5">
              <h2 className="font-heading text-base font-bold text-[#f3dda8]">
                Thiết bị & Dữ liệu
              </h2>
              <ul className="space-y-2 text-sm text-[#b9cec6]">
                <li>
                  <Link href="/settings" className="hover:text-white">
                    Phông chữ & Phát âm zh-TW
                  </Link>
                </li>
                <li>
                  <Link href="/settings" className="hover:text-white">
                    Xuất / Nhập sao lưu JSON
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    Giới thiệu HanziPath
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#b9cec6] sm:flex-row sm:items-center">
          <p>
            100% lưu trữ cục bộ trên trình duyệt (LocalStorage) · Không cần đăng nhập.
          </p>
          <p>Giáo trình Đương Đại 1 (當代中文課程第一冊) · TOCFL A1–A2</p>
        </div>
      </div>
    </footer>
  );
}
