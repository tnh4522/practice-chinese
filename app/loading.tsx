import { PageContainer } from "@/components/layout/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";

export default function Loading() {
  return (
    <div className="loading-delayed">
      <PageContainer title="Đang tải bài học">
        <LoadingState />
      </PageContainer>
    </div>
  );
}
