export function toLocalDateKey(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatVietnameseDate(isoString?: string): string {
  if (!isoString) return "Chưa có";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Không hợp lệ";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatRelativeReviewTime(isoString?: string, now = new Date()): string {
  if (!isoString) return "Sẵn sàng ôn tập";
  const target = new Date(isoString);
  if (Number.isNaN(target.getTime())) return "Sẵn sàng ôn tập";
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return "Đã đến hạn ôn";

  const diffMinutes = Math.ceil(diffMs / 60_000);
  if (diffMinutes < 60) return `Sau ${diffMinutes} phút`;
  const diffHours = Math.ceil(diffMinutes / 60);
  if (diffHours < 24) return `Sau ${diffHours} giờ`;
  const diffDays = Math.ceil(diffHours / 24);
  return `Sau ${diffDays} ngày`;
}
