import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

export const metadata: Metadata = {
  title: "Cài đặt",
  description:
    "Tùy chỉnh hiển thị Pinyin, phông chữ tiếng Trung Phồn thể, mục tiêu ngày và phát âm.",
};

export default function SettingsPage() {
  return (
    <PageContainer
      title="Cài đặt"
      description="Tùy chỉnh hiển thị Pinyin, phông chữ tiếng Trung Phồn thể, giao diện và phát âm Đài Loan."
    >
      <SettingsPanel />
    </PageContainer>
  );
}
