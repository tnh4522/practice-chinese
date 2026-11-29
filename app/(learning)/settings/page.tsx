import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { BackupPanel } from "@/components/settings/BackupPanel";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

export const metadata: Metadata = {
  title: "Cài đặt",
  description:
    "Tùy chỉnh hiển thị Pinyin, phông chữ tiếng Trung Phồn thể, mục tiêu ngày, phát âm và sao lưu dữ liệu.",
};

export default function SettingsPage() {
  return (
    <PageContainer
      title="Cài đặt"
      description="Tùy chỉnh hiển thị Pinyin, phông chữ tiếng Trung Phồn thể, giao diện, phát âm Đài Loan và sao lưu dữ liệu."
    >
      <SettingsPanel />
      <BackupPanel />
    </PageContainer>
  );
}
