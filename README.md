# HanziPath

Ứng dụng tự học tiếng Trung Phồn thể (正體中文) định hướng Đài Loan ở trình độ **TOCFL A1–A2** dành cho người học Việt Nam.

## Tính năng chính

- **Tổng quan học tập (`/`):** Theo dõi mục tiêu học trong ngày, tiến độ A1/A2, từ đến hạn ôn tập và gợi ý bài học tiếp theo trong 15 bài Giáo trình Đương Đại 1.
- **Kho từ vựng Phồn thể (`/vocabulary`, `/vocabulary/[id]`):** 150 từ vựng Phồn thể chọn lọc từ 15 bài Giáo trình Đương Đại 1 (A1: Bài 1–7, A2: Bài 8–15), tìm kiếm theo chữ Phồn thể, Pinyin (có/không dấu), nghĩa tiếng Việt; hỗ trợ đánh dấu trạng thái học.
- **Thẻ ghi nhớ (`/flashcards`):** Lật thẻ 2 mặt, phím tắt (`Space`, `1`/`2`, `←`/`→`), xáo trộn thẻ và ghi nhận phiên học.
- **Ngữ pháp sơ cấp (`/grammar`, `/grammar/[id]`):** 30 chủ điểm ngữ pháp trọng tâm của 15 bài Đương Đại 1 kèm công thức, giải thích tiếng Việt, câu ví dụ có phát âm và lưu ý lỗi thường gặp.
- **Luyện tập, Hội thoại & Luyện nghe (`/practice`, `/practice/[lessonId]`):** 15 bài học kèm hội thoại mẫu SGK, 90 câu hỏi quiz tổng hợp (trắc nghiệm, dịch nghĩa, điền từ, nghe hiểu) và trình phát audio MP3 trực tiếp từ `public/Giáo Trình Đương Đại 1/3. File nghe SGK 1/` và `4. File nghe SBT 1/`.
- **Hệ thống ôn tập (`/review`):** Nhắc ôn các từ chưa nhớ sau 10 phút và các từ đã nhớ theo lịch giãn cách 1 ngày → 3 ngày → 7 ngày.
- **Tiến độ (`/progress`):** Thống kê số từ đã nhớ/đang học, bài học đạt chuẩn, tổng thời gian học và lịch sử phiên học trực tiếp từ LocalStorage.
- **Cài đặt & Sao lưu (`/settings`):** Tùy chỉnh phát âm (ưu tiên `zh-TW` Web Speech API và MP3 cục bộ), tốc độ đọc, bật/tắt Pinyin, giao diện sáng/tối và **Xuất/Nhập dữ liệu JSON** có kiểm tra bằng Zod trước khi ghi.

## Ràng buộc kiến trúc

- **Không backend / Không database / Không đăng nhập / Không AI.**
- Toàn bộ nội dung học tập sử dụng **chữ Hán Phồn thể** và lưu trữ tĩnh trong `data/`.
- Tiến độ và cài đặt cá nhân lưu cục bộ trên trình duyệt qua `LocalStorage`.

## Yêu cầu môi trường & Cài đặt

- Node.js LTS (đã kiểm thử với Node.js v26 / npm 11)

```powershell
npm install
```

## Lệnh phát triển & Kiểm thử

```powershell
# Chạy môi trường phát triển
npm run dev

# Kiểm tra kiểu TypeScript
npm run typecheck

# Kiểm tra ESLint
npm run lint

# Chạy unit & component tests (Vitest + Testing Library)
npm run test

# Build phiên bản sản phẩm
npm run build

# Chạy bản production sau khi build
npm run start
```

## Cấu trúc thư mục

```text
├── app/                     # Next.js App Router pages & layouts
│   ├── (learning)/          # vocabulary, flashcards, grammar, practice, review, progress, settings
│   └── about/               # Trang giới thiệu
├── components/              # UI components tái sử dụng theo từng module
├── data/                    # Dữ liệu tĩnh TOCFL A1–A2 (topics, vocabulary, grammar, lessons, quizzes)
├── features/                # Nghiệp vụ thuần (storage, audio, review/quiz engine, progress, backup)
├── hooks/                   # React hooks (useProgress, useAudio, useLocalStorage)
├── lib/                     # Constants, formatters, normalizers và Zod schemas
├── public/                  # Tệp MP3 luyện nghe và tài nguyên tĩnh
├── styles/                  # Design tokens CSS (Taiwanese Culture – Traditional)
├── tests/                   # Unit tests và Component tests
└── types/                   # TypeScript domain interfaces
```

## Lưu ý về phát âm TTS & LocalStorage

- **Web Speech API (`zh-TW`):** Chất lượng và danh sách giọng đọc tiếng Trung Đài Loan phụ thuộc vào trình duyệt và hệ điều hành. Nếu thiết bị chưa cài gói giọng `zh-TW`, ứng dụng sẽ thông báo rõ và cho phép dùng các tệp MP3 cục bộ trong mục Luyện tập.
- **LocalStorage:** Dữ liệu tiến độ chỉ lưu trên trình duyệt hiện tại và có thể bị mất nếu xóa bộ nhớ trình duyệt. Nên xuất tệp sao lưu `.json` định kỳ tại mục **Cài đặt & Sao lưu**.

## Triển khai (Deployment)

Ứng dụng sử dụng Next.js App Router và có thể triển khai trực tiếp lên Vercel hoặc bất kỳ máy chủ Node.js nào hỗ trợ `next build` và `next start`:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```
