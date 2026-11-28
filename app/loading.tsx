import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";

export default function Loading() {
  return (
    <PageContainer title="Đang tải bài học">
      <LoadingState />
    </PageContainer>
  );
}
