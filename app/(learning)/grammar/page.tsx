import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { GrammarList } from "@/components/grammar/GrammarList";

export const metadata: Metadata = {
  title: "Ngữ pháp TOCFL A1–A2",
  description: "Tổng hợp các cấu trúc ngữ pháp sơ cấp theo ngữ cảnh Đài Loan và giải thích tiếng Việt.",
};

export default function GrammarPage() {
  return (
    <PageContainer
      title="Ngữ pháp TOCFL A1–A2"
      description="Công thức rõ ràng, giải thích bằng tiếng Việt và lưu ý các lỗi người Việt thường gặp."
    >
      <GrammarList />
    </PageContainer>
  );
}
