import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { BackupPanel } from "@/components/settings/BackupPanel";

export const metadata: Metadata = {
  title: "Sao lưu dữ liệu JSON",
  description:
    "Xuất, nhập và khôi phục tiến độ học tập cùng cài đặt cá nhân bằng tệp sao lưu JSON.",
};

export default function BackupPage() {
  return (
    <PageContainer
      title="Sao lưu dữ liệu"
      description="Xuất tệp JSON để sao lưu tiến độ học và cài đặt, hoặc khôi phục lại trên thiết bị khác."
    >
      <section className="surface-card rounded-2xl p-6">
        <BackupPanel />
      </section>
    </PageContainer>
  );
}
