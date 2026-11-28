import type { Metadata } from "next";
import {
  Baloo_2,
  Be_Vietnam_Pro,
  Cactus_Classical_Serif,
  Chocolate_Classical_Sans,
  LXGW_WenKai_TC,
  Noto_Sans_TC,
  Noto_Serif_TC,
} from "next/font/google";
import "./globals.css";
import { ProgressProvider } from "@/hooks/useProgress";
import { AppShell } from "@/components/layout/AppShell";

const baloo2 = Baloo_2({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-heading",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-ui",
  display: "swap",
});

const notoSansTc = Noto_Sans_TC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-tc",
  display: "swap",
});

const notoSerifTc = Noto_Serif_TC({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-serif-tc",
  display: "swap",
});

const lxgwWenKaiTc = LXGW_WenKai_TC({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-wenkai-tc",
  preload: false,
  adjustFontFallback: false,
  display: "swap",
});

const cactusClassicalSerif = Cactus_Classical_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-cactus-serif",
  preload: false,
  display: "swap",
});

const chocolateClassicalSans = Chocolate_Classical_Sans({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-chocolate-sans",
  preload: false,
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HanziPath — Học tiếng Trung Phồn thể TOCFL A1–A2",
    template: "%s | HanziPath",
  },
  description:
    "Nền tảng tự học tiếng Trung phồn thể theo ngữ cảnh Đài Loan (TOCFL A1–A2) dành cho người Việt: từ vựng, flashcard, ngữ pháp, luyện nghe và bài kiểm tra.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${baloo2.variable} ${beVietnamPro.variable} ${notoSansTc.variable} ${notoSerifTc.variable} ${lxgwWenKaiTc.variable} ${cactusClassicalSerif.variable} ${chocolateClassicalSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-[var(--color-paper)] text-[var(--color-ink)]"
      >
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
