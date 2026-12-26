# HanziPath

Ứng dụng web tự học **tiếng Trung Phồn thể (正體中文)** định hướng ngữ cảnh Đài Loan theo trọn bộ **Giáo trình Đương Đại 1 (當代中文課程第一冊)** ở trình độ **TOCFL Band A (A1–A2)** dành cho người học Việt Nam.

> **Kiến trúc Local-first hoàn toàn:** Không backend · Không cơ sở dữ liệu từ xa · Không cần đăng nhập · Không phụ thuộc AI · **100% chữ Hán Phồn thể**. Toàn bộ tiến độ học tập, cài đặt cá nhân và lịch sử ôn tập được lưu trực tiếp trên trình duyệt qua `LocalStorage` và có thể sao lưu/khôi phục bằng tệp `.json` bất cứ lúc nào.

---

## Mục lục

- [Tổng quan nội dung giáo trình](#tổng-quan-nội-dung-giáo-trình)
- [Tính năng chính](#tính-năng-chính)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Bản đồ tuyến trang (Routes)](#bản-đồ-tuyến-trang-routes)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cài đặt & Chạy cục bộ](#cài-đặt--chạy-cục-bộ)
- [Lệnh phát triển & Kiểm thử](#lệnh-phát-triển--kiểm-thử)
- [Lưu ý về Âm thanh, Giọng nói & LocalStorage](#lưu-ý-về-âm-thanh-giọng-nói--localstorage)
- [Triển khai (Deployment)](#triển-khai-deployment)
- [Tài liệu tham khảo trong kho mã](#tài-liệu-tham-khảo-trong-kho-mã)

---

## Tổng quan nội dung giáo trình

Toàn bộ dữ liệu học tập được lưu tĩnh trong thư mục `data/` và kiểm định tự động bằng **Zod** cùng bộ kiểm thử đảm bảo **0 ký tự Giản thể thuần túy**, **0 mục từ vựng trùng lặp** và **0 liên kết audio/bài học gãy**:

| Hạng mục | Quy mô hiện có | Chi tiết |
| :--- | :--- | :--- |
| **Bài học & Chủ đề** | **15 bài** | TOCFL A1: Bài 1–7 · TOCFL A2: Bài 8–15 (*Giáo trình Đương Đại 1*) |
| **Từ vựng Phồn thể** | **612 từ** | **348 từ A1** và **264 từ A2** (tổng hợp chuẩn hóa từ kho cốt lõi, 140 track SGK và slide bài giảng) |
| **Hội thoại mẫu SGK** | **30 bài hội thoại** | Kèm tên nhân vật, chữ Phồn thể, Pinyin, nghĩa tiếng Việt và audio |
| **Ngữ pháp trọng tâm** | **30 chủ điểm** | **14 chủ điểm A1** và **16 chủ điểm A2** kèm công thức, ví dụ phát âm và lỗi thường gặp |
| **Audio luyện nghe SGK** | **140 tệp MP3** | Gồm `01-01.mp3` → `15-11.mp3`, liên kết đồng bộ với **110 nội dung học tập** (transcript, từ vựng, mẫu câu) |
| **Bài tập tự chấm 5 dạng** | **15 bộ · 495 câu** | 33 câu/bài trải đều 5 dạng chuẩn, tự động lưu nháp & xem lại bài đã nộp |
| **Quiz tổng hợp theo bài** | **15 bộ · 90 câu** | Trắc nghiệm, dịch nghĩa, điền từ, nghe hiểu (mốc đạt chuẩn ≥ 70%) |

---

## Tính năng chính

### 1. Tổng quan học tập (`/`)
- Theo dõi mục tiêu học hằng ngày, thống kê tổng quan cấp độ TOCFL A1/A2, số từ đến hạn ôn tập và gợi ý bài học tiếp theo.
- Kệ sách tương tác cho 15 bài *Giáo trình Đương Đại 1* kèm lọc theo cấp độ và lịch sử hoạt động học tập gần đây.

### 2. Kho từ vựng Phồn thể (`/vocabulary`, `/vocabulary/[id]`)
- Tra cứu nhanh **612 từ vựng** theo chữ Phồn thể, Pinyin (hỗ trợ tìm có dấu hoặc không dấu thanh), nghĩa tiếng Việt hoặc thẻ chủ đề.
- Lọc kết hợp theo cấp độ (`A1`/`A2`), chủ đề/bài học và trạng thái học (`Chưa học`, `Đang học`, `Đã nhớ`).
- Trang chi tiết hiển thị từ loại, phát âm mẫu, câu ví dụ kèm Pinyin/nghĩa Việt và ghi chú cách dùng thực tế tại Đài Loan.

### 3. Học & Ôn tập từ vựng SRS (`/vocabulary/review`, `/review`)
- **Trắc nghiệm phản xạ SRS 4 mức:** Đánh giá theo 4 cấp độ (**Học lại** 10 phút · **Khó** · **Tốt** · **Dễ** giãn cách tối đa 14 ngày), hỗ trợ đánh dấu **Thành thạo** và **Lưu (Bookmark)** từ cần chú ý.
- **Tạo đáp án nhiễu thông minh:** Thuật toán xếp hạng đáp án nhiễu theo chữ Hán chung, thẻ ngữ nghĩa, cùng chủ đề/từ loại/cấp độ và tương đồng độ dài nghĩa tiếng Việt; tự động phát âm từ khi chọn đúng.
- **Hàng đợi ôn tập linh hoạt (`/review`):** Chuyển đổi giữa **Trắc nghiệm SRS** và **Thẻ lật Flashcard** (2 mức: *Chưa nhớ* sau 10 phút; *Đã nhớ* giãn cách 1 → 3 → 7 ngày), kèm danh sách lịch ôn sắp tới.

### 4. Thẻ ghi nhớ Flashcards (`/flashcards`)
- Học theo từng bài học hoặc toàn bộ kho từ, hỗ trợ lọc riêng các thẻ chưa thuộc.
- Lật thẻ 2 mặt, xáo trộn thứ tự và hỗ trợ đầy đủ phím tắt bàn phím (`Space` lật thẻ, `1`/`2` đánh giá, `←`/`→` chuyển thẻ).

### 5. Ngữ pháp sơ cấp (`/grammar`, `/grammar/[id]`)
- **30 chủ điểm ngữ pháp** A1–A2 có công thức cấu trúc nổi bật, giải thích rõ ràng bằng tiếng Việt, câu ví dụ hỗ trợ phát âm và mục lưu ý tránh nhầm lẫn.

### 6. Luyện nghe, Hội thoại & Quiz (`/practice`, `/practice/[lessonId]`)
- Trình phát **140 tệp audio MP3 SGK** cục bộ với tùy chọn tốc độ phát (`0.8×`, `1.0×`, `1.2×`), tự động đồng bộ nội dung hội thoại, từ vựng hoặc mẫu câu ngay bên dưới track đang nghe.
- Tích hợp **15 bài kiểm tra Quiz (90 câu hỏi)** để kiểm tra độ hiểu bài sau khi nghe.

### 7. Luyện đọc & Đánh giá phát âm (`/speaking`)
- Nhận diện giọng nói tiếng Trung Đài Loan (`zh-TW`) qua **Web Speech API (`SpeechRecognition`)**.
- Chấm điểm độ chính xác theo từng ký tự bằng thuật toán **LCS (Longest Common Subsequence)**, tự động chuẩn hóa Giản thể → Phồn thể và chấp nhận biến thể tương đương (`台/臺`, `裡/里`, `麵/面`, ...).
- Gồm **4 chế độ luyện tập**: *Từ vựng*, *Hội thoại*, *Câu ví dụ* và *Đọc tự do*, kèm ô nhập liệu/micro bàn phím dự phòng cho trình duyệt chưa hỗ trợ `SpeechRecognition`.

### 8. Bài tập tổng hợp 5 dạng (`/exercises`, `/exercises/[lessonId]`)
Mỗi bài gồm **33 câu hỏi** chia thành 5 phần chuẩn hóa:
1. **Từ vựng & Pinyin (10 câu):** Viết Pinyin (hỗ trợ nhập số thanh điệu như `ni3 hao3` tự quy đổi thành dấu chuẩn) và chọn chữ Hán Phồn thể đúng.
2. **Điền từ vào chỗ trống (5 câu):** Luyện ngữ cảnh câu kèm chú âm Ruby.
3. **Sắp xếp câu (5 câu):** Ghép các mảnh từ thành câu hoàn chỉnh (chấp nhận nhiều trật tự từ hợp lệ).
4. **Dịch thuật hai chiều (10 câu):** Dịch Việt → Trung (5 câu) và Trung → Việt (5 câu).
5. **Đọc hiểu đoạn văn (3 câu):** Đọc đoạn văn ngắn Phồn thể và trả lời câu hỏi.

Bài làm được **tự động lưu nháp** vào trình duyệt, chấm điểm tự động kèm giải thích đáp án và cho phép mở xem lại bài đã nộp bất cứ lúc nào.

### 9. Quiz Game luyện phản xạ (`/game`)
Trò chơi ôn từ vựng theo phạm vi *Tất cả*, *TOCFL A1*, *TOCFL A2* hoặc *từng bài học*, tích hợp **hệ thống Combo (×1 → ×2 → ×3)**, hiệu ứng âm thanh **Web Audio API** và bảng lưu **kỷ lục cá nhân**:
- **Phản xạ nhanh (`speed_sprint`):** 60 giây · 3 tim · xen kẽ Phồn thể ↔ Nghĩa Việt & Pinyin.
- **Nghe & Bắt chữ (`audio_dash`):** 10 câu tự động phát âm và chọn mặt chữ Phồn thể đúng.
- **Ghép cặp thẻ bài (`pair_match`):** Bảng 6 hoặc 8 cặp chữ Phồn thể – nghĩa Việt / Pinyin tính giờ.
- **Nhìn chữ chọn nghĩa (`hanzi_meaning`):** 60 giây · ẩn hoàn toàn Pinyin · luyện đọc thuần Hán tự.

### 10. Tiến độ, Cài đặt & Sao lưu (`/progress`, `/settings`)
- **Tiến độ (`/progress`):** Thống kê hoàn toàn trung thực từ dữ liệu cục bộ (số từ đã nhớ/đang học, tiến độ A1–A2, bài học & bài tập đạt chuẩn, tổng thời gian học và lịch sử 100 phiên học gần nhất).
- **5 phông chữ Phồn thể (`data-zh-font`):** `Noto Sans TC`, `Noto Serif TC`, `LXGW WenKai TC`, `Cactus Classical Serif` và `Chocolate Classical Sans` áp dụng tức thì toàn ứng dụng.
- **Hiển thị & Âm thanh:** Chế độ sáng (*Giấy ấm*), tối (*Mực đá*) hoặc theo hệ thống; bật/tắt Pinyin toàn cục; chọn mục tiêu 5–60 phút/ngày; chọn nguồn phát âm (`Tự động MP3 → TTS`, `Chỉ MP3`, `Web Speech API`), chỉnh tốc độ đọc `0.6×–1.4×` và nút bật/tắt **nhạc nền không lời thư giãn** trên thanh điều hướng (tự động tạm dừng khi vào Luyện nghe, Luyện đọc hoặc Game).
- **Sao lưu & Khôi phục JSON:** Xuất tệp `.json` và nhập lại (tối đa 2 MB) có kiểm định cấu trúc & phiên bản bằng **Zod**, hỗ trợ xem trước thống kê và 2 chế độ **Thay thế toàn bộ (Replace)** hoặc **Hợp nhất thông minh (Merge)**.

---

## Công nghệ sử dụng

| Lớp | Công nghệ |
| :--- | :--- |
| **Framework** | [Next.js 16.4](https://nextjs.org/) (App Router, `cacheComponents`, `partialPrefetching`, Turbopack) |
| **UI & Ngôn ngữ** | [React 19.3](https://react.dev/) (kèm `ViewTransition`), [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling & Icons** | [Tailwind CSS 4](https://tailwindcss.com/) (`@tailwindcss/turbopack`), CSS Design Tokens, [Lucide React](https://lucide.dev/) |
| **Kiểu chữ** | `Baloo 2`, `Be Vietnam Pro` + 5 phông chữ Phồn thể (`Noto Sans TC`, `Noto Serif TC`, `LXGW WenKai TC`, `Cactus Classical Serif`, `Chocolate Classical Sans`) |
| **Validation & Lưu trữ** | [Zod 4](https://zod.dev/), `LocalStorage` cục bộ + JSON Export/Import |
| **Âm thanh & Giọng nói** | HTML5 Audio (MP3 cục bộ), Web Speech API (`speechSynthesis` & `SpeechRecognition` ưu tiên `zh-TW`), Web Audio API |
| **Kiểm thử & Lint** | [Vitest 5](https://vitest.dev/), React Testing Library, jsdom, ESLint 10 (`eslint-config-next`) |

---

## Bản đồ tuyến trang (Routes)

| Đường dẫn | Chức năng |
| :--- | :--- |
| `/` | Trang tổng quan học tập, tiến độ A1–A2 và kệ 15 bài học |
| `/vocabulary` | Kho tra cứu 612 từ vựng Phồn thể kèm bộ lọc nâng cao |
| `/vocabulary/[id]` | Chi tiết từ vựng, ví dụ, phát âm và ghi chú ngữ cảnh Đài Loan |
| `/vocabulary/review` | Phiên học & ôn tập từ vựng theo trắc nghiệm SRS 4 mức |
| `/flashcards` | Bộ thẻ ghi nhớ 2 mặt theo bài/chủ đề kèm phím tắt bàn phím |
| `/grammar` | Danh sách 30 chủ điểm ngữ pháp sơ cấp TOCFL A1–A2 |
| `/grammar/[id]` | Chi tiết cấu trúc ngữ pháp, câu ví dụ phát âm và lỗi thường gặp |
| `/practice` | Danh sách 15 bài luyện nghe MP3, hội thoại và kiểm tra Quiz |
| `/practice/[lessonId]` | Không gian học chi tiết từng bài: trình phát MP3 SGK, hội thoại và Quiz |
| `/speaking` | Phòng luyện đọc & chấm điểm phát âm bằng nhận diện giọng nói `zh-TW` |
| `/exercises` | Tổng hợp 15 bộ bài tập tự chấm 5 dạng (495 câu) |
| `/exercises/[lessonId]` | Phiếu làm bài tập 33 câu/bài, lưu nháp tự động và xem lại đáp án |
| `/game` | Trung tâm Quiz Game 4 chế độ luyện phản xạ từ vựng |
| `/review` | Hàng đợi ôn tập đến hạn (chuyển đổi giữa Trắc nghiệm SRS & Flashcard) |
| `/progress` | Bảng thống kê tiến độ và lịch sử phiên học cục bộ |
| `/settings` | Cài đặt hiển thị, 5 phông Phồn thể, phát âm và Sao lưu/Khôi phục JSON |
| `/backup` | Tự động điều hướng về `/settings` |
| `/about` | Giới thiệu về HanziPath và cấu trúc giáo trình |

---

## Cấu trúc thư mục

```text
├── app/                         # Next.js App Router (pages, layouts, error/loading, metadata icons)
│   ├── (learning)/              # vocabulary, flashcards, grammar, practice, speaking,
│   │                            # exercises, game, review, progress, settings, backup
│   └── about/                   # Trang giới thiệu
├── components/                  # UI components chia theo domain
│   ├── audio/                   # AudioButton, AudioSettings
│   ├── common/                  # ConfirmDialog, CustomSelect, Pagination, ProgressBar, states
│   ├── dashboard/               # DashboardView (tổng quan & kệ sách 15 bài)
│   ├── exercises/               # ExerciseHub, LessonExerciseWorksheet, RubyText
│   ├── flashcards/              # Flashcard, FlashcardControls, FlashcardSession
│   ├── game/                    # QuizGameHub, SpeedSprintGame, AudioDashGame, PairMatchGame
│   ├── grammar/                 # GrammarList, GrammarCard, GrammarDetail, ExampleSentence
│   ├── layout/                  # AppShell, AppSidebar, AppHeader, MobileNavigation, PageContainer
│   ├── practice/                # PracticeHub, ListeningTrackPlayer, QuizSession, QuizResult
│   ├── progress/                # ProgressOverview, StudyActivity
│   ├── review/                  # ReviewQueue, VocabularyReviewSession
│   ├── settings/                # SettingsPanel, BackupPanel
│   ├── speaking/                # SpeakingStudio
│   └── vocabulary/              # VocabularyList, VocabularyFilters, VocabularyCard, VocabularyDetail
├── data/                        # Dữ liệu tĩnh Giáo trình Đương Đại 1 (TOCFL A1–A2)
│   ├── audio-contents/          # 110 nội dung chi tiết gắn với các track MP3 SGK
│   ├── exercises/               # 15 bộ bài tập 5 dạng (495 câu hỏi)
│   ├── grammar/                 # 30 chủ điểm ngữ pháp (a1.ts, a2.ts)
│   ├── lessons/                 # 15 bài học, 30 hội thoại và danh sách 140 track audio
│   ├── quizzes/                 # 15 bộ quiz (90 câu hỏi)
│   ├── vocabulary/              # Từ vựng A1/A2, bổ sung slide & bộ hợp nhất chuẩn hóa
│   ├── topics.ts                # 15 chủ đề tương ứng 15 bài
│   └── index.ts                 # Bộ truy xuất dữ liệu hợp nhất
├── features/                    # Nghiệp vụ thuần (không phụ thuộc UI)
│   ├── audio/                   # Điều phối MP3 cục bộ & Web Speech zh-TW
│   ├── backup/                  # Xuất / nhập, kiểm định và hợp nhất dữ liệu JSON
│   ├── learning/                # Review/SRS, Quiz, Exercise và Game engines
│   ├── progress/                # Tổng hợp tiến độ học tập
│   ├── speaking/                # Thuật toán chấm phát âm LCS & Web Speech client
│   └── storage/                 # Quản lý LocalStorage và schema migrations
├── hooks/                       # React hooks (useProgress, useAudio, useLocalStorage)
├── lib/                         # Constants, validators (Zod), date/utils, audio & draft storage
├── public/                      # 140 MP3 SGK, tài nguyên SBT và nhạc nền không lời
├── styles/                      # Design tokens CSS (Jade & Parchment + Dark Mode)
├── tests/                       # 11 bộ kiểm thử (54 unit & component tests)
├── types/                       # TypeScript domain interfaces
├── DESIGN.md                    # Đặc tả hệ thống thiết kế giao diện
└── PRODUCT.md                   # Đặc tả sản phẩm & nguyên tắc trải nghiệm
```

---

## Cài đặt & Chạy cục bộ

### Yêu cầu môi trường
- **Node.js** bản LTS hoặc mới hơn (dự án được kiểm thử với **Node.js v26** và **npm 11**).

### Các bước cài đặt

```bash
# 1. Clone dự án
git clone https://github.com/tnh4522/practice-chinese.git
cd practice-chinese

# 2. Cài đặt dependencies
npm install

# 3. Khởi chạy máy chủ phát triển
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Biến môi trường tùy chọn

Ứng dụng chạy hoàn toàn không cần biến môi trường để hoạt động cục bộ. Khi triển khai lên môi trường production, có thể cấu hình thêm:

| Biến | Mục đích |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | URL gốc dùng cho `metadataBase` (SEO / OpenGraph). Nếu bỏ trống, ứng dụng tự dùng `VERCEL_URL` (trên Vercel) hoặc `http://localhost:3000`. |

---

## Lệnh phát triển & Kiểm thử

```bash
# Chạy môi trường phát triển (Next.js dev server)
npm run dev

# Kiểm tra kiểu tĩnh TypeScript
npm run typecheck

# Kiểm tra chất lượng mã nguồn với ESLint
npm run lint

# Chạy toàn bộ bộ kiểm thử một lần (Vitest + React Testing Library)
npm run test

# Chạy kiểm thử ở chế độ theo dõi thay đổi (watch mode)
npm run test:watch

# Build phiên bản production
npm run build

# Khởi chạy bản production sau khi build
npm run start
```

### Phạm vi kiểm thử tự động

Bộ kiểm thử gồm **11 tệp test (54 test cases)** bao phủ các mảng trọng yếu:
- **Kiểm định dữ liệu giáo trình (`data-validation.test.ts`):** Xác thực toàn bộ chủ đề, từ vựng, ngữ pháp, bài học, quiz, bài tập và nội dung audio bằng Zod; kiểm tra không tồn tại ký tự Giản thể thuần túy, không trùng lặp từ vựng và 100% đường dẫn tệp MP3 SGK đều tồn tại trên đĩa.
- **Động cơ học tập (`review-and-quiz.test.ts`, `exercise-engine.test.ts`, `game-engine.test.ts`, `pronunciation-engine.test.ts`):** Kiểm tra lịch giãn cách SRS 2 mức & 4 mức, chọn đáp án nhiễu MCQ, quy đổi thanh điệu Pinyin, chấm bài tập 5 dạng, tính combo game và thuật toán đối chiếu phát âm LCS.
- **Lưu trữ, Âm thanh & Sao lưu (`storage-service.test.ts`, `audio-service.test.ts`, `backup.test.ts`):** Xử lý lỗi JSON/hết dung lượng `LocalStorage`, ưu tiên giọng `zh-TW`, xuất/nhập và hợp nhất sao lưu JSON.
- **Giao diện tương tác (`components.test.tsx`, `quiz-game.test.tsx`, `speaking-studio.test.tsx`):** Kiểm tra Flashcard, VocabularyReviewSession, ListeningTrackPlayer, LessonExerciseWorksheet, chọn phông chữ toàn cục, Quiz Game, Speaking Studio và hộp thoại xác nhận nhập sao lưu.

---

## Lưu ý về Âm thanh, Giọng nói & LocalStorage

- **Web Speech API (`zh-TW`):** Chất lượng phát âm TTS và khả năng có sẵn giọng tiếng Trung Đài Loan phụ thuộc vào trình duyệt và hệ điều hành. Bạn có thể kiểm tra trực tiếp giọng đọc đang được nhận diện tại trang **Cài đặt (`/settings`)**; ở chế độ *Tự động*, ứng dụng ưu tiên phát tệp MP3 cục bộ trước khi chuyển sang TTS.
- **Luyện đọc (`/speaking`):** Tính năng nhận diện giọng nói sử dụng `SpeechRecognition` (`zh-TW`), hoạt động ổn định nhất trên **Google Chrome**, **Microsoft Edge** và **Safari** (một số trình duyệt di động có thể hạn chế kết nối nhận diện). Khi không khả dụng, ứng dụng tự mở chế độ nhập liệu bằng micro bàn phím để vẫn chấm điểm chính xác.
- **Lưu trữ `LocalStorage`:** Tiến độ học (`hanzipath:progress`), cài đặt (`hanzipath:settings`), phiên bản lược đồ (`hanzipath:schema-version`), tùy chọn nhạc nền (`hanzipath.ambient_bgm`) và nháp bài tập chỉ lưu trên trình duyệt hiện tại. Nên dùng tính năng **Xuất sao lưu JSON** định kỳ trong mục **Cài đặt** để bảo toàn dữ liệu khi đổi thiết bị hoặc dọn bộ nhớ trình duyệt.

---

## Triển khai (Deployment)

Ứng dụng sử dụng **Next.js App Router** và có thể triển khai trực tiếp lên **Vercel** hoặc bất kỳ máy chủ Node.js nào hỗ trợ `next build` và `next start`.

Kiểm tra đầy đủ trước khi phát hành:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

---

## Tài liệu tham khảo trong kho mã

- [DESIGN.md](./DESIGN.md) — Hệ thống thiết kế *Jade & Parchment* (bảng màu, typography, bố cục, chuẩn tương phản và thành phần UI).
- [PRODUCT.md](./PRODUCT.md) — Tầm nhìn sản phẩm, đối tượng người học và các ràng buộc kiến trúc của HanziPath.
