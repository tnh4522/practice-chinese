# HanziPath
## Bản thiết kế kỹ thuật và kế hoạch triển khai

**Phiên bản:** 1.0  
**Phạm vi:** MVP học tiếng Trung phồn thể TOCFL A1–A2  
**Ngôn ngữ giao diện:** Tiếng Việt  
**Ngôn ngữ học:** Tiếng Trung phồn thể (正體中文), phát âm Đài Loan (zh-TW)  
**Kiến trúc:** Next.js App Router + TypeScript  
**Lưu trữ:** LocalStorage + Export/Import JSON  
**Backend / Database / AI:** Không sử dụng

---

# 1. Tổng quan sản phẩm

## 1.1. Tầm nhìn

HanziPath là website tự học tiếng Trung phồn thể theo định hướng Đài Loan, tập trung vào người học Việt Nam ở trình độ sơ cấp. Sản phẩm cung cấp lộ trình từ vựng, mẫu câu, ngữ pháp và bài luyện tập theo cấp độ TOCFL A1–A2.

MVP ưu tiên trải nghiệm học tập cá nhân, chạy trực tiếp trên trình duyệt, không yêu cầu tài khoản hoặc máy chủ backend. Dữ liệu tiến độ được lưu trên thiết bị của người học và có thể sao lưu/khôi phục bằng tệp JSON.

## 1.2. Mục tiêu

- Học từ vựng tiếng Trung phồn thể theo chủ đề và cấp độ.
- Ghi nhớ từ qua flashcard, pinyin, nghĩa tiếng Việt và ví dụ.
- Nghe phát âm bằng tệp MP3 có sẵn hoặc trình đọc giọng nói của trình duyệt.
- Học cấu trúc ngữ pháp và mẫu câu cơ bản.
- Luyện tập bằng câu hỏi trắc nghiệm, ghép nghĩa và điền từ.
- Theo dõi tiến độ học tập ngay trên thiết bị.
- Xuất/nhập dữ liệu học tập để sao lưu hoặc chuyển thiết bị.

## 1.3. Đối tượng người dùng

- Người Việt Nam bắt đầu học tiếng Trung phồn thể.
- Người học theo định hướng sử dụng tiếng Trung tại Đài Loan.
- Người chuẩn bị nền tảng TOCFL Band A, trọng tâm A1–A2.
- Người muốn tự học mà không cần đăng ký tài khoản.

## 1.4. Nguyên tắc thiết kế

1. **Traditional Chinese first:** nội dung hiển thị bằng chữ phồn thể; không tự động chuyển sang giản thể.
2. **Taiwan pronunciation:** ưu tiên pinyin và giọng đọc `zh-TW`.
3. **Vietnamese-friendly:** giải thích, hướng dẫn và nghĩa từ bằng tiếng Việt.
4. **Offline-friendly:** các tính năng cốt lõi hoạt động không cần backend.
5. **Progressive learning:** bài học ngắn, có ôn tập và phản hồi tức thời.
6. **Data portability:** người dùng có thể xuất và nhập dữ liệu cá nhân.
7. **Content accuracy:** từ vựng, pinyin, nghĩa và ví dụ cần được kiểm tra trước khi phát hành.

---

# 2. Phạm vi MVP

## 2.1. Tính năng trong phạm vi

| Nhóm | Tính năng | Mô tả |
|---|---|---|
| Dashboard | Tổng quan học tập | Cấp độ, số từ đã học, tiến độ và bài học gần đây |
| Learning path | Lộ trình A1–A2 | Danh sách cấp độ, chủ đề và bài học |
| Vocabulary | Từ vựng | Chữ phồn thể, pinyin, nghĩa tiếng Việt, loại từ, ví dụ |
| Flashcards | Thẻ ghi nhớ | Lật thẻ, đánh dấu đã biết/chưa nhớ, chuyển thẻ |
| Listening | Phát âm | MP3 cục bộ và TTS `zh-TW` |
| Grammar | Ngữ pháp | Cấu trúc, giải thích tiếng Việt, ví dụ |
| Practice | Bài luyện tập | Trắc nghiệm, chọn nghĩa, điền từ |
| Review | Ôn tập | Ôn lại từ chưa nhớ hoặc đã đến hạn |
| Progress | Tiến độ | Thống kê bài học và từ vựng |
| Settings | Cài đặt | Tùy chọn giao diện, âm thanh và dữ liệu |
| Data | Sao lưu | Export/Import JSON |

## 2.2. Không thuộc phạm vi MVP

- Đăng nhập, đăng ký và đồng bộ nhiều thiết bị.
- Backend, API server và database.
- Hệ thống quản trị nội dung trực tuyến.
- AI chatbot, AI tutor hoặc sinh bài tập bằng AI.
- Thanh toán, gói thành viên và quảng cáo.
- Bảng xếp hạng, mạng xã hội hoặc học nhóm.
- Chấm điểm phát âm tự động.
- Hệ thống thi thử TOCFL đầy đủ theo cấu trúc đề chính thức.

Các tính năng trên chỉ nên xem xét sau khi MVP được kiểm thử và có nhu cầu thực tế.

---

# 3. Kiến trúc tổng thể

## 3.1. Công nghệ đề xuất

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Framework | Next.js App Router | Routing, rendering và tổ chức ứng dụng |
| Language | TypeScript | Kiểm soát kiểu dữ liệu |
| UI | React | Xây dựng giao diện component |
| Styling | Tailwind CSS | Thiết kế responsive |
| Icons | Lucide React | Biểu tượng giao diện |
| Validation | Zod | Kiểm tra dữ liệu import và dữ liệu runtime |
| Persistence | LocalStorage | Lưu tiến độ và cài đặt |
| Audio | HTMLAudioElement | Phát tệp MP3 |
| TTS | Web Speech API | Đọc tiếng Trung bằng `zh-TW` |
| Testing | Vitest + Testing Library | Unit và component tests |
| E2E | Playwright | Kiểm thử luồng người dùng |
| Deployment | Static hosting hoặc Vercel | Triển khai frontend |

Có thể thay đổi thư viện UI hoặc testing tùy môi trường dự án, nhưng không thay đổi nguyên tắc không backend và không database.

## 3.2. Sơ đồ kiến trúc

```text
┌──────────────────────────────────────────────────────┐
│                    User Browser                      │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │                 Next.js App                     │  │
│  │                                                │  │
│  │  App Router                                    │  │
│  │   ├── Pages / Layouts                          │  │
│  │   └── Client Components                        │  │
│  │                                                │  │
│  │  Feature Modules                               │  │
│  │   ├── Vocabulary                               │  │
│  │   ├── Flashcards                                │  │
│  │   ├── Grammar                                   │  │
│  │   ├── Practice                                  │  │
│  │   ├── Review                                    │  │
│  │   └── Progress                                  │  │
│  │                                                │  │
│  │  Core Services                                 │  │
│  │   ├── Storage Service                          │  │
│  │   ├── Audio Service                            │  │
│  │   ├── Import / Export                          │  │
│  │   └── Learning Engine                          │  │
│  └────────────────────────────────────────────────┘  │
│                         │                            │
│            ┌────────────┴────────────┐                │
│            │                         │                │
│      Static Content             Browser APIs          │
│      JSON / MP3                 LocalStorage          │
│                                Web Speech API        │
│                                Audio API              │
└──────────────────────────────────────────────────────┘
```

## 3.3. Nguyên tắc Server Components và Client Components

Sử dụng Server Components mặc định cho các trang và phần giao diện không cần tương tác hoặc truy cập browser API.

Sử dụng Client Components khi cần:

- `useState`, `useEffect` hoặc event handlers.
- Truy cập LocalStorage.
- Phát âm thanh hoặc sử dụng Web Speech API.
- Tương tác flashcard, quiz và bộ lọc.
- Đọc/ghi tệp JSON từ trình duyệt.

Không truy cập `window`, `document`, `localStorage` hoặc `speechSynthesis` trong quá trình render Server Component.

## 3.4. Luồng khởi tạo ứng dụng

1. Render layout và nội dung tĩnh.
2. Client khởi tạo storage service.
3. Đọc dữ liệu tiến độ từ LocalStorage.
4. Kiểm tra schema và version dữ liệu.
5. Nếu dữ liệu không tồn tại, tạo trạng thái mặc định.
6. Hiển thị dashboard và tiến độ.
7. Khi người dùng thao tác, cập nhật state.
8. Ghi thay đổi vào LocalStorage theo cơ chế có kiểm soát.

---

# 4. Cấu trúc source code

Cấu trúc đề xuất:

```text
hanzipath/
├── public/
│   ├── audio/
│   │   ├── vocabulary/
│   │   ├── sentences/
│   │   └── grammar/
│   ├── images/
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── loading.tsx
│   │   ├── not-found.tsx
│   │   ├── (learning)/
│   │   │   ├── vocabulary/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── flashcards/page.tsx
│   │   │   ├── grammar/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── practice/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [lessonId]/page.tsx
│   │   │   ├── review/page.tsx
│   │   │   ├── progress/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   └── about/page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppSidebar.tsx
│   │   │   ├── MobileNavigation.tsx
│   │   │   └── PageContainer.tsx
│   │   ├── common/
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── LoadingState.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   ├── vocabulary/
│   │   │   ├── VocabularyCard.tsx
│   │   │   ├── VocabularyList.tsx
│   │   │   ├── VocabularyFilters.tsx
│   │   │   └── VocabularyDetail.tsx
│   │   ├── flashcards/
│   │   │   ├── Flashcard.tsx
│   │   │   ├── FlashcardSession.tsx
│   │   │   └── FlashcardControls.tsx
│   │   ├── audio/
│   │   │   ├── AudioButton.tsx
│   │   │   └── AudioSettings.tsx
│   │   ├── grammar/
│   │   │   ├── GrammarCard.tsx
│   │   │   └── ExampleSentence.tsx
│   │   ├── practice/
│   │   │   ├── QuizSession.tsx
│   │   │   ├── MultipleChoiceQuestion.tsx
│   │   │   ├── FillBlankQuestion.tsx
│   │   │   └── QuizResult.tsx
│   │   └── progress/
│   │       ├── ProgressOverview.tsx
│   │       └── StudyActivity.tsx
│   │
│   ├── features/
│   │   ├── learning/
│   │   │   ├── learning-engine.ts
│   │   │   └── review-engine.ts
│   │   ├── storage/
│   │   │   ├── storage-service.ts
│   │   │   ├── storage-keys.ts
│   │   │   └── migrations.ts
│   │   ├── audio/
│   │   │   └── audio-service.ts
│   │   ├── backup/
│   │   │   ├── export-data.ts
│   │   │   └── import-data.ts
│   │   └── progress/
│   │       └── progress-service.ts
│   │
│   ├── data/
│   │   ├── levels/
│   │   │   ├── a1.json
│   │   │   └── a2.json
│   │   ├── vocabulary/
│   │   ├── grammar/
│   │   ├── lessons/
│   │   └── quizzes/
│   │
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   ├── useProgress.ts
│   │   └── useAudio.ts
│   │
│   ├── lib/
│   │   ├── constants.ts
│   │   ├── utils.ts
│   │   ├── date.ts
│   │   └── validators.ts
│   │
│   ├── types/
│   │   ├── vocabulary.ts
│   │   ├── lesson.ts
│   │   ├── grammar.ts
│   │   ├── quiz.ts
│   │   ├── progress.ts
│   │   └── settings.ts
│   │
│   └── styles/
│       └── tokens.css
│
├── tests/
│   ├── unit/
│   ├── components/
│   └── e2e/
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── next.config.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

### Quy tắc tổ chức

- `app/`: routing, layouts và page composition.
- `components/`: UI component có thể tái sử dụng.
- `features/`: logic nghiệp vụ, không phụ thuộc trực tiếp vào page.
- `data/`: nội dung học tập tĩnh.
- `types/`: kiểu dữ liệu dùng chung.
- `hooks/`: React hooks dùng chung.
- `lib/`: tiện ích thuần và constants.
- `tests/`: unit, component và end-to-end tests.

Không đặt toàn bộ logic học tập trong `page.tsx`. Page chỉ nên kết hợp component và gọi hook/service phù hợp.

---

# 5. Thiết kế routing và điều hướng

## 5.1. Bản đồ route

| Route | Trang | Mục đích |
|---|---|---|
| `/` | Dashboard | Tổng quan và tiếp tục học |
| `/vocabulary` | Từ vựng | Tìm kiếm, lọc từ |
| `/vocabulary/[id]` | Chi tiết từ | Nghĩa, pinyin, ví dụ và audio |
| `/flashcards` | Flashcards | Ôn từ bằng thẻ |
| `/grammar` | Ngữ pháp | Danh sách chủ điểm |
| `/grammar/[id]` | Chi tiết ngữ pháp | Giải thích và ví dụ |
| `/practice` | Luyện tập | Chọn bài luyện |
| `/practice/[lessonId]` | Phiên luyện tập | Làm câu hỏi |
| `/review` | Ôn tập | Từ cần ôn |
| `/progress` | Tiến độ | Thống kê học tập |
| `/settings` | Cài đặt | Âm thanh, dữ liệu, giao diện |
| `/about` | Giới thiệu | Thông tin sản phẩm |

## 5.2. Điều hướng chính

Desktop:
- Sidebar trái: Dashboard, Từ vựng, Flashcards, Ngữ pháp, Luyện tập, Ôn tập, Tiến độ.
- Header: logo, tìm kiếm nhanh, cài đặt.
- Khu vực nội dung: giới hạn chiều rộng để dễ đọc.

Mobile:
- Navigation dưới cùng hoặc menu thu gọn.
- Nút thao tác lớn, vùng chạm tối thiểu khoảng 44 × 44 px.
- Flashcard và quiz hiển thị một cột.
- Không để bảng rộng gây tràn màn hình.

## 5.3. Luồng người dùng chính

```text
Dashboard
   │
   ├── Chọn lộ trình A1/A2
   │      └── Chọn chủ đề
   │             └── Học từ vựng
   │                    ├── Nghe phát âm
   │                    ├── Xem ví dụ
   │                    └── Đánh dấu đã học
   │
   ├── Flashcards
   │      └── Đánh giá mức độ ghi nhớ
   │
   ├── Luyện tập
   │      └── Làm bài → Kết quả → Cập nhật tiến độ
   │
   └── Ôn tập
          └── Ôn từ đến hạn
```

---

# 6. Thiết kế UI/UX: Taiwanese Culture – Traditional

## 6.1. Định hướng thị giác

Phong cách lấy cảm hứng từ văn hóa thị giác Đài Loan: tối giản, ấm áp, thân thiện, kết hợp chất liệu giấy, typography rõ ràng và điểm nhấn màu truyền thống.

Tránh biến giao diện thành một trang du lịch hoặc sử dụng quá nhiều họa tiết trang trí. Tính dễ đọc và khả năng học tập phải được ưu tiên.

## 6.2. Bảng màu đề xuất

| Token | Màu | Ứng dụng |
|---|---|---|
| `--color-primary` | `#B84A3A` | Nút chính, trạng thái nổi bật |
| `--color-primary-dark` | `#87372D` | Hover, active |
| `--color-ink` | `#292722` | Nội dung chính |
| `--color-paper` | `#F7F3EA` | Nền tổng thể |
| `--color-card` | `#FFFEFA` | Thẻ nội dung |
| `--color-jade` | `#47796B` | Trạng thái hoàn thành |
| `--color-gold` | `#C69B50` | Điểm nhấn |
| `--color-muted` | `#817D73` | Nội dung phụ |
| `--color-border` | `#E6DFD2` | Viền và phân cách |

Các màu cần được kiểm tra tương phản để đảm bảo khả năng đọc, đặc biệt với chữ nhỏ.

## 6.3. Typography

- Tiếng Việt: Inter, system sans-serif hoặc font tương đương.
- Chữ Hán: Noto Sans TC hoặc font CJK hỗ trợ phồn thể.
- Pinyin: dùng font sans-serif dễ phân biệt dấu thanh.
- Tiêu đề có thể dùng serif nhẹ để tạo cảm giác học thuật, nhưng nội dung bài học nên dùng sans-serif.

Ví dụ CSS:

```css
:root {
  --font-ui: Inter, "Noto Sans", sans-serif;
  --font-cjk: "Noto Sans TC", "PingFang TC", sans-serif;
}

.hanzi {
  font-family: var(--font-cjk);
  line-height: 1.5;
  font-feature-settings: "kern";
}
```

## 6.4. Các thành phần giao diện

### Dashboard

- Lời chào và mục tiêu học tập trong ngày.
- Thẻ tiến độ A1/A2.
- Nút “Tiếp tục học”.
- Chủ đề đang học.
- Từ cần ôn tập.
- Hoạt động học gần đây.

### Vocabulary card

- Chữ phồn thể nổi bật.
- Pinyin có dấu thanh.
- Nghĩa tiếng Việt.
- Nút nghe phát âm.
- Nhãn cấp độ và chủ đề.
- Ví dụ ngắn.

### Flashcard

Mặt trước:
- Chữ Hán.
- Nút phát âm.

Mặt sau:
- Pinyin.
- Nghĩa tiếng Việt.
- Ví dụ.
- Nút đánh giá “Chưa nhớ” và “Đã nhớ”.

### Grammar card

- Tên cấu trúc.
- Công thức.
- Giải thích tiếng Việt.
- Ví dụ tiếng Trung phồn thể.
- Dịch nghĩa.
- Lưu ý lỗi thường gặp.

### Quiz

- Tiến trình câu hỏi.
- Câu hỏi và lựa chọn rõ ràng.
- Phản hồi đúng/sai.
- Giải thích đáp án.
- Tổng kết sau bài.

## 6.5. Responsive breakpoints

| Breakpoint | Thiết bị | Bố cục |
|---|---|---|
| `< 640px` | Mobile | Một cột, navigation thu gọn |
| `640–1023px` | Tablet | Sidebar thu gọn hoặc top navigation |
| `>= 1024px` | Desktop | Sidebar và nội dung chính |

---

# 7. Thiết kế dữ liệu và TypeScript schema

## 7.1. Nguyên tắc

- Nội dung học tập là dữ liệu tĩnh, version-controlled trong repository.
- Tiến độ và cài đặt là dữ liệu cá nhân, lưu trong LocalStorage.
- Dữ liệu import phải được validate trước khi ghi.
- Có `schemaVersion` để hỗ trợ thay đổi cấu trúc dữ liệu.
- Mỗi bản ghi có ID ổn định, không phụ thuộc vị trí trong mảng.

## 7.2. Vocabulary

```ts
export type TocflLevel = "A1" | "A2";

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "pronoun"
  | "measure_word"
  | "particle"
  | "other";

export interface VocabularyExample {
  traditional: string;
  pinyin: string;
  vietnamese: string;
  audioSrc?: string;
}

export interface VocabularyItem {
  id: string;
  traditional: string;
  pinyin: string;
  vietnamese: string;
  partOfSpeech: PartOfSpeech;
  level: TocflLevel;
  topicId: string;
  examples: VocabularyExample[];
  audioSrc?: string;
  tags: string[];
}
```

Ví dụ dữ liệu:

```json
{
  "id": "a1-greeting-001",
  "traditional": "你好",
  "pinyin": "nǐ hǎo",
  "vietnamese": "Xin chào",
  "partOfSpeech": "other",
  "level": "A1",
  "topicId": "greetings",
  "examples": [
    {
      "traditional": "你好嗎？",
      "pinyin": "nǐ hǎo ma?",
      "vietnamese": "Bạn khỏe không?"
    }
  ],
  "audioSrc": "/audio/vocabulary/a1-ni-hao.mp3",
  "tags": ["greeting", "basic"]
}
```

## 7.3. Lesson

```ts
export interface Lesson {
  id: string;
  title: string;
  description: string;
  level: TocflLevel;
  topicId: string;
  vocabularyIds: string[];
  grammarIds: string[];
  quizIds: string[];
  estimatedMinutes: number;
  order: number;
}
```

## 7.4. Grammar

```ts
export interface GrammarExample {
  traditional: string;
  pinyin: string;
  vietnamese: string;
}

export interface GrammarItem {
  id: string;
  title: string;
  level: TocflLevel;
  explanation: string;
  pattern: string;
  examples: GrammarExample[];
  notes?: string[];
}
```

## 7.5. Quiz

```ts
export type QuestionType =
  | "multiple_choice"
  | "translation"
  | "fill_blank"
  | "listening";

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  promptAudioSrc?: string;
  options?: QuizOption[];
  correctAnswer: string;
  explanation: string;
  vocabularyId?: string;
}

export interface Quiz {
  id: string;
  title: string;
  level: TocflLevel;
  lessonId: string;
  questions: QuizQuestion[];
}
```

## 7.6. Progress

```ts
export type RecallRating = "again" | "known";

export interface VocabularyProgress {
  vocabularyId: string;
  status: "new" | "learning" | "known";
  correctCount: number;
  incorrectCount: number;
  lastReviewedAt?: string;
  nextReviewAt?: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestScore?: number;
  attempts: number;
  completedAt?: string;
}

export interface StudySession {
  id: string;
  date: string;
  durationSeconds: number;
  learnedCount: number;
  reviewedCount: number;
}

export interface UserProgress {
  vocabulary: Record<string, VocabularyProgress>;
  lessons: Record<string, LessonProgress>;
  sessions: StudySession[];
  totalStudySeconds: number;
  updatedAt: string;
}
```

## 7.7. Settings

```ts
export interface UserSettings {
  audioEnabled: boolean;
  preferredAudioMode: "mp3" | "tts" | "auto";
  speechRate: number;
  showPinyin: boolean;
  dailyGoalMinutes: number;
  theme: "light" | "dark" | "system";
}
```

## 7.8. Backup schema

```ts
export interface HanziPathBackup {
  app: "HanziPath";
  schemaVersion: number;
  exportedAt: string;
  progress: UserProgress;
  settings: UserSettings;
}
```

Không đưa toàn bộ nội dung từ vựng/giáo trình vào backup nếu dữ liệu đó đã được đóng gói trong ứng dụng. Backup MVP tập trung vào tiến độ và cài đặt cá nhân.

---

# 8. Learning Engine

## 8.1. Flashcard engine

Các hành động:

- `reveal()`: lật thẻ.
- `next()`: chuyển sang thẻ tiếp theo.
- `previous()`: quay lại thẻ trước.
- `markKnown()`: đánh dấu đã nhớ.
- `markAgain()`: đánh dấu cần ôn lại.
- `shuffle()`: xáo trộn bộ thẻ.
- `finishSession()`: kết thúc phiên học và lưu kết quả.

Quy tắc:
- Không đánh dấu đã nhớ chỉ vì người dùng đã mở thẻ.
- Chỉ cập nhật trạng thái khi người học chủ động đánh giá.
- Nếu đóng trang giữa phiên, tiến độ đã ghi nhận trước đó vẫn được giữ.

## 8.2. Quy tắc ôn tập MVP

MVP sử dụng lịch ôn tập đơn giản, dễ giải thích:

| Đánh giá | Lịch ôn tiếp theo |
|---|---|
| Chưa nhớ (`again`) | 10 phút |
| Đã nhớ lần đầu | 1 ngày |
| Đã nhớ lần tiếp theo | 3 ngày |
| Đã nhớ ổn định | 7 ngày |

Có thể mở rộng thuật toán sau này, nhưng không nên tuyên bố đây là thuật toán SRS chuẩn nếu chưa triển khai và kiểm chứng đầy đủ.

Ví dụ hàm tính lịch:

```ts
export function getNextReviewDate(
  rating: "again" | "known",
  knownStreak: number,
  now = new Date()
): Date {
  const minutes =
    rating === "again"
      ? 10
      : knownStreak <= 1
        ? 24 * 60
        : knownStreak === 2
          ? 3 * 24 * 60
          : 7 * 24 * 60;

  return new Date(now.getTime() + minutes * 60_000);
}
```

## 8.3. Quiz engine

Luồng thực hiện:

1. Tải quiz theo `lessonId`.
2. Khởi tạo câu hỏi hiện tại và đáp án.
3. Người học chọn đáp án.
4. Kiểm tra đáp án.
5. Hiển thị giải thích.
6. Chuyển câu tiếp theo.
7. Tính điểm.
8. Lưu attempts, best score và thời gian hoàn thành.

Công thức điểm cơ bản:

\[
Score = \frac{CorrectAnswers}{TotalQuestions} \times 100
\]

Nên lưu đáp án theo ID, không dựa vào vị trí phần tử.

## 8.4. Progress engine

Dashboard nên hiển thị tối thiểu:

- Tổng số từ đã học.
- Số từ đã nhớ.
- Số từ cần ôn.
- Số bài học hoàn thành.
- Tổng thời gian học.
- Tiến độ theo cấp độ.
- Hoạt động học gần đây.

Không tính từ “đã xem” là từ “đã nhớ”. Cần phân biệt rõ `learning` và `known`.

---

# 9. Audio Engine: MP3 và TTS

## 9.1. Chiến lược ưu tiên

1. Nếu có `audioSrc` hợp lệ và chế độ là MP3/auto, phát MP3.
2. Nếu không có MP3 hoặc người dùng chọn TTS, dùng Web Speech API.
3. Nếu không có voice `zh-TW`, hiển thị thông báo và cho phép thử voice khác.
4. Không tự động phát âm thanh khi tải trang.

## 9.2. Audio service

```ts
export type AudioMode = "mp3" | "tts" | "auto";

export interface SpeakOptions {
  text: string;
  lang?: string;
  rate?: number;
}

export function speakText({
  text,
  lang = "zh-TW",
  rate = 0.9
}: SpeakOptions): boolean {
  if (typeof window === "undefined") return false;
  if (!("speechSynthesis" in window)) return false;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;

  window.speechSynthesis.speak(utterance);
  return true;
}
```

## 9.3. Phát MP3

```ts
export async function playAudio(src: string): Promise<void> {
  const audio = new Audio(src);
  await audio.play();
}
```

Trong ứng dụng thực tế, nên quản lý một audio instance dùng chung để tránh nhiều âm thanh phát chồng lên nhau. Cần bắt lỗi `play()` vì trình duyệt có thể chặn autoplay hoặc từ chối phát.

## 9.4. Lưu ý TTS

- Chất lượng và danh sách voice phụ thuộc hệ điều hành/trình duyệt.
- `zh-TW` là ngôn ngữ ưu tiên nhưng không đảm bảo thiết bị nào cũng có voice phù hợp.
- Không thể cam kết giọng đọc TTS giống người bản xứ trên mọi thiết bị.
- MP3 được thu âm/kiểm duyệt là nguồn phát âm ổn định hơn.
- Tốc độ đọc cần cho phép điều chỉnh.

---

# 10. LocalStorage và quản lý dữ liệu

## 10.1. Storage keys

```ts
export const STORAGE_KEYS = {
  progress: "hanzipath:progress",
  settings: "hanzipath:settings",
  schemaVersion: "hanzipath:schema-version"
} as const;
```

## 10.2. Storage service

```ts
export function readStorage<T>(
  key: string,
  fallback: T
): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(
  key: string,
  value: T
): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
```

Đây là ví dụ tối giản. Phiên bản production cần validate dữ liệu đọc ra, xử lý quota exceeded và tránh ghi liên tục không cần thiết.

## 10.3. Các giới hạn cần xử lý

- LocalStorage có dung lượng giới hạn và khác nhau giữa trình duyệt.
- Người dùng có thể xóa dữ liệu trình duyệt.
- Dữ liệu không tự đồng bộ giữa các thiết bị.
- Chế độ riêng tư có thể có hành vi lưu trữ khác.
- Không lưu dữ liệu nhạy cảm.
- Không coi LocalStorage là nơi lưu trữ an toàn trước mã độc chạy cùng origin.

## 10.4. Export JSON

Quy trình:

1. Đọc progress và settings.
2. Tạo object backup có `schemaVersion`.
3. Serialize JSON.
4. Tạo Blob với MIME `application/json`.
5. Tạo URL tạm.
6. Tải tệp `hanzipath-backup-YYYY-MM-DD.json`.
7. Thu hồi object URL sau khi tải.

Ví dụ:

```ts
export function exportBackup(data: HanziPathBackup): void {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = `hanzipath-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  anchor.click();
  URL.revokeObjectURL(url);
}
```

## 10.5. Import JSON

Quy trình an toàn:

1. Người dùng chọn tệp JSON.
2. Kiểm tra kích thước tệp.
3. Parse JSON trong `try/catch`.
4. Validate schema bằng Zod.
5. Kiểm tra `app` và `schemaVersion`.
6. Nếu version cũ, chạy migration tương ứng.
7. Hiển thị bản xem trước dữ liệu.
8. Yêu cầu xác nhận ghi đè hoặc hợp nhất.
9. Ghi dữ liệu.
10. Thông báo kết quả.

Không ghi trực tiếp dữ liệu chưa validate vào LocalStorage.

### Chính sách import

MVP nên hỗ trợ hai lựa chọn:

- **Replace:** thay thế toàn bộ tiến độ và cài đặt hiện tại.
- **Merge:** hợp nhất theo ID, giữ dữ liệu tiến độ tốt hơn theo quy tắc được định nghĩa.

Nếu chưa triển khai merge đáng tin cậy, chỉ cung cấp Replace và ghi rõ cảnh báo trước khi thực hiện.

## 10.6. Versioning và migration

Ví dụ:

```ts
export const CURRENT_SCHEMA_VERSION = 1;

export function migrateBackup(
  backup: unknown
): HanziPathBackup {
  // Validate the incoming structure first.
  // Apply explicit migrations for older schema versions.
  // Reject unsupported future versions.
  throw new Error("Implement migration based on validated schema");
}
```

Không tự động chấp nhận schema version mới hơn phiên bản ứng dụng hiện tại.

---

# 11. Kế hoạch nội dung TOCFL A1–A2

## 11.1. Nguyên tắc biên soạn

- Chữ Hán sử dụng phồn thể theo quy ước Đài Loan.
- Pinyin thống nhất cách viết và dấu thanh.
- Nghĩa tiếng Việt ngắn gọn, đúng ngữ cảnh.
- Ví dụ phải tự nhiên, phù hợp trình độ.
- Ghi rõ từ loại và chủ đề.
- Kiểm tra khác biệt từ vựng giữa Đài Loan và Trung Quốc đại lục khi có liên quan.
- Không tự nhận bộ nội dung là danh sách chính thức đầy đủ nếu chưa đối chiếu tài liệu TOCFL hiện hành.

## 11.2. Chủ đề A1 đề xuất

1. Chào hỏi và giới thiệu bản thân.
2. Quốc tịch và ngôn ngữ.
3. Gia đình.
4. Số đếm và tuổi.
5. Ngày tháng và thời gian.
6. Trường học và học tập.
7. Nghề nghiệp.
8. Đồ vật thường dùng.
9. Đồ ăn và thức uống.
10. Mua sắm và giá cả.
11. Địa điểm và phương hướng.
12. Hoạt động hằng ngày.
13. Sở thích.
14. Thời tiết cơ bản.

## 11.3. Chủ đề A2 đề xuất

1. Sinh hoạt và thói quen.
2. Giao thông và di chuyển.
3. Du lịch và đặt phòng.
4. Sức khỏe cơ bản.
5. Nhà ở và sinh hoạt.
6. Công việc và lịch trình.
7. Nhà hàng và gọi món.
8. Mua sắm mở rộng.
9. Hẹn gặp và kế hoạch.
10. So sánh và mô tả.
11. Kinh nghiệm đơn giản.
12. Nhu cầu và đề nghị.

## 11.4. Ngữ pháp sơ cấp

Một số nhóm cấu trúc cần có:

- Câu khẳng định, phủ định và nghi vấn.
- 是 và 不是.
- 有 và 沒有.
- 的.
- 在.
- 這、那、哪.
- 多少、幾.
- 了 ở ngữ cảnh cơ bản.
- 想、要、會、能、可以.
- 不 và 沒.
- Lượng từ phổ biến.
- Câu hỏi với 嗎 và từ để hỏi.
- Cấu trúc thời gian và địa điểm.
- So sánh cơ bản với 比.

Cần xác định thứ tự dạy dựa trên độ khó và nội dung bài học, không chỉ liệt kê ngữ pháp.

## 11.5. Cấu trúc một bài học

Mỗi bài học nên gồm:

1. Mục tiêu bài học.
2. 8–15 từ vựng trọng tâm.
3. 1–3 điểm ngữ pháp.
4. 3–5 câu ví dụ.
5. Audio nghe mẫu.
6. Flashcard ôn tập.
7. Quiz ngắn 5–10 câu.
8. Tóm tắt và trạng thái hoàn thành.

---

# 12. Thiết lập dự án

## 12.1. Yêu cầu môi trường

- Node.js phiên bản LTS đang được Next.js hỗ trợ.
- npm, pnpm hoặc yarn.
- Git.
- VS Code, WebStorm hoặc IDE tương đương.

## 12.2. Khởi tạo

```powershell
npx create-next-app@latest hanzipath
cd hanzipath
```

Khi được hỏi cấu hình, chọn:

- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: Yes
- App Router: Yes
- Import alias: `@/*`

Cài các thư viện cần thiết:

```powershell
npm install lucide-react zod
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
npm install -D playwright @playwright/test
```

Cấu hình script trong `package.json` phù hợp với phiên bản công cụ:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

Tên script lint có thể cần điều chỉnh theo cấu hình ESLint của phiên bản Next.js đang dùng.

## 12.3. Cấu hình Next.js

Nếu chỉ triển khai frontend tĩnh, có thể cân nhắc:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true
  }
};

export default nextConfig;
```

Lưu ý:
- Static export không hỗ trợ các tính năng cần server runtime.
- Không dùng Route Handlers hoặc Server Actions làm backend.
- Các route động cần có cấu hình generate params phù hợp.
- Kiểm tra tương thích của thư viện trước khi bật static export.
- Nếu deploy trên Vercel theo chế độ Next.js thông thường, có thể không cần `output: "export"`.

---

# 13. Workflow triển khai với Antigravity

## 13.1. Nguyên tắc làm việc

- Chia dự án thành các phase nhỏ.
- Mỗi phase có tiêu chí nghiệm thu.
- Không yêu cầu agent tạo toàn bộ ứng dụng trong một prompt duy nhất.
- Sau mỗi phase phải chạy typecheck, lint, test và build.
- Không để agent tự ý thêm backend, database hoặc AI.
- Nội dung tiếng Trung phải được kiểm tra thủ công.
- Ưu tiên component tái sử dụng và logic tách biệt.

## 13.2. AGENTS.md

Tạo file `AGENTS.md` ở thư mục gốc:

```md
# HanziPath Agent Instructions

## Product
Build HanziPath, a Vietnamese-friendly Traditional Chinese learning website
focused on TOCFL A1-A2 and Taiwan usage.

## Fixed constraints
- Next.js App Router
- TypeScript
- Traditional Chinese characters only for learning content
- Taiwan pronunciation preference: zh-TW
- No backend
- No database
- No authentication
- No AI features
- Persist user progress in LocalStorage
- Support JSON export/import

## Architecture
- Use Server Components by default.
- Use Client Components only for browser APIs and interactive UI.
- Keep business logic in feature/service modules.
- Keep static learning content under src/data.
- Keep shared TypeScript types under src/types.
- Do not put all application logic inside page components.

## UI
- Taiwanese Culture – Traditional visual direction.
- Responsive mobile-first layout.
- Clear Vietnamese explanations.
- Traditional Chinese typography must render correctly.
- Provide loading, empty, error and success states.

## Quality
Before completing a task:
1. Run typecheck.
2. Run lint.
3. Run relevant tests.
4. Run production build when appropriate.
5. Report changed files and known limitations.

## Data safety
- Validate imported JSON before writing.
- Include schemaVersion in backup files.
- Never silently overwrite user progress.
- Handle LocalStorage failures gracefully.
```

## 13.3. Workflow theo phase

| Phase | Công việc | Kết quả nghiệm thu |
|---|---|---|
| 0 | Phân tích yêu cầu, tạo project | Project chạy được |
| 1 | Design system và layout | Responsive shell hoàn chỉnh |
| 2 | Types và static data | Schema và dữ liệu mẫu |
| 3 | LocalStorage service | Đọc/ghi tiến độ ổn định |
| 4 | Vocabulary | Tìm kiếm, lọc và chi tiết từ |
| 5 | Audio | MP3 và TTS hoạt động |
| 6 | Flashcards | Học và đánh giá từ |
| 7 | Grammar | Danh sách và chi tiết ngữ pháp |
| 8 | Practice | Quiz và kết quả |
| 9 | Review và Progress | Ôn tập và dashboard |
| 10 | Backup/Restore | Export/Import JSON an toàn |
| 11 | QA và deployment | Build, test và triển khai |

---

# 14. Bộ prompt Antigravity

Các prompt dưới đây được thiết kế để thực hiện lần lượt. Sau mỗi prompt, yêu cầu agent báo cáo thay đổi và kết quả kiểm thử.

## Prompt 0 — Khởi tạo và phân tích

```text
You are the lead frontend engineer for HanziPath.

Read the product specification and AGENTS.md first.

HanziPath is a Traditional Chinese learning website for Vietnamese learners,
focused on TOCFL A1-A2 and Taiwan usage.

Fixed constraints:
- Next.js App Router
- TypeScript
- Tailwind CSS
- No backend
- No database
- No authentication
- No AI
- LocalStorage for user progress
- JSON export/import

Task:
1. Inspect the current repository.
2. Identify missing project configuration.
3. Create or refine the project structure.
4. Configure TypeScript, ESLint, Tailwind and path aliases.
5. Create a minimal working App Router application.
6. Add AGENTS.md if missing.
7. Run typecheck, lint and build.

Do not implement all product features yet.
Do not add unnecessary dependencies.
Report files changed, commands executed and remaining issues.
```

## Prompt 1 — Design system và layout

```text
Implement the HanziPath design system and responsive application shell.

Visual direction:
Taiwanese Culture – Traditional.
Use warm paper backgrounds, muted vermilion, jade green, ink-like text,
subtle borders and restrained decorative details.

Requirements:
- Responsive desktop sidebar.
- Mobile navigation.
- Header with HanziPath branding.
- Reusable page container.
- Typography suitable for Vietnamese and Traditional Chinese.
- Design tokens through CSS variables.
- Accessible focus states and sufficient contrast.
- Loading, empty and error state components.

Do not implement learning business logic.
Use reusable components and keep the code typed.
Run lint, typecheck and build.
```

## Prompt 2 — Types và static learning data

```text
Create the TypeScript domain models and static content layer.

Implement types for:
- Vocabulary
- Vocabulary examples
- Lessons
- Grammar
- Quiz and quiz questions
- User progress
- Study sessions
- User settings
- Backup JSON schema

Create a small, high-quality sample dataset for TOCFL A1:
- Greetings
- Self introduction
- Numbers
- Family
- Time

All Chinese learning content must use Traditional Chinese characters.
Use Taiwan-oriented vocabulary and zh-TW audio metadata where applicable.
Include stable IDs and Vietnamese translations.

Add runtime validation schemas with Zod.
Do not claim the sample dataset is a complete official TOCFL list.
Add tests for schema validation.
```

## Prompt 3 — LocalStorage service

```text
Implement the LocalStorage persistence layer.

Requirements:
- Typed read/write helpers.
- Safe JSON parsing.
- Default progress and settings.
- Schema version tracking.
- Graceful handling of unavailable LocalStorage and quota errors.
- No browser API access during server rendering.
- React hook for loading and updating progress.
- Avoid unnecessary writes.

Add unit tests for:
- Missing keys
- Valid data
- Invalid JSON
- Storage unavailable
- Write failures

Do not add a backend or database.
```

## Prompt 4 — Vocabulary module

```text
Implement the vocabulary learning module.

Pages:
- /vocabulary
- /vocabulary/[id]

Features:
- Search by Traditional Chinese, pinyin and Vietnamese meaning.
- Filter by TOCFL level and topic.
- Vocabulary cards.
- Detail view with examples.
- Mark vocabulary as learning or known.
- Responsive empty state.

Use static data from src/data and progress from the storage service.
Do not duplicate vocabulary data in components.
Add tests for search and filtering.
```

## Prompt 5 — Audio module

```text
Implement the audio service for HanziPath.

Requirements:
- Support local MP3 audio.
- Support browser Web Speech API.
- Prefer zh-TW voice.
- Configurable speech rate.
- Stop previous speech before starting another utterance.
- Handle missing voice and unsupported browser APIs.
- No autoplay.
- Provide accessible audio controls and feedback.

Use a reusable AudioButton component.
Add tests using mocked browser APIs.
Document browser-dependent TTS limitations.
```

## Prompt 6 — Flashcards

```text
Implement the flashcard learning experience.

Features:
- Select a vocabulary set by level and topic.
- Show Traditional Chinese on the front.
- Reveal pinyin, Vietnamese meaning and examples on the back.
- Play pronunciation.
- Mark as Again or Known.
- Next, previous and shuffle.
- Show session progress.
- Persist user decisions.

Use a simple review schedule:
Again: 10 minutes.
First successful recall: 1 day.
Second successful recall: 3 days.
Subsequent successful recall: 7 days.

Keep the scheduling logic in a pure service module.
Add unit tests for scheduling and state transitions.
```

## Prompt 7 — Grammar

```text
Implement the grammar module.

Routes:
- /grammar
- /grammar/[id]

Features:
- Filter grammar by A1/A2.
- Grammar cards.
- Pattern/formula.
- Vietnamese explanation.
- Traditional Chinese examples.
- Pinyin and Vietnamese translation.
- Common mistake notes.

Use static JSON/TypeScript content.
Ensure all examples use Traditional Chinese.
Do not generate unverified grammar content.
Add tests for filtering and detail lookup.
```

## Prompt 8 — Practice and quiz

```text
Implement the practice and quiz module.

Support:
- Multiple choice
- Vietnamese-to-Chinese meaning selection
- Fill in the blank
- Listening question when audio exists

Flow:
Start quiz -> answer -> feedback -> explanation -> next question -> result.

Requirements:
- Track current question.
- Prevent accidental double submission.
- Calculate score.
- Store attempts and best score.
- Provide retry action.
- Accessible feedback states.
- Responsive layout.

Keep quiz engine logic separate from UI.
Add tests for answer checking and score calculation.
```

## Prompt 9 — Review and progress dashboard

```text
Implement review and progress features.

Review:
- Show vocabulary whose nextReviewAt is due.
- Allow Again/Known rating.
- Show due count and session progress.

Progress:
- Total learned vocabulary.
- Known vocabulary.
- Vocabulary in learning state.
- Completed lessons.
- Study time.
- Recent study sessions.
- A1/A2 progress.

Use only persisted local data.
Do not invent or estimate activity.
Handle empty states for new users.
Add tests for progress aggregation.
```

## Prompt 10 — Export/Import JSON

```text
Implement safe JSON backup and restore.

Export:
- Include app identifier.
- Include schemaVersion.
- Include exportedAt.
- Include progress and settings.
- Download a dated JSON file.

Import:
- Validate file size.
- Parse safely.
- Validate with Zod.
- Check app identifier and schema version.
- Reject unsupported future versions.
- Support Replace mode.
- Show confirmation before replacing existing progress.
- Show clear success/error messages.

Do not write unvalidated data to LocalStorage.
Do not silently overwrite existing user data.
Add tests for valid, invalid and unsupported backup files.
```

## Prompt 11 — QA, hardening và deployment

```text
Perform a full QA pass for HanziPath.

Check:
- All routes.
- Desktop and mobile layouts.
- Traditional Chinese rendering.
- Search and filters.
- Flashcard state.
- Audio MP3 and TTS fallback.
- Quiz scoring.
- Progress persistence after refresh.
- JSON export/import.
- Empty and error states.
- Keyboard accessibility.

Run:
- TypeScript typecheck
- ESLint
- Unit tests
- Playwright E2E tests
- Production build

Fix issues found.
Do not add backend, database, authentication or AI.
Document deployment instructions and known limitations.
Provide a concise QA report.
```

---

# 15. Kiểm thử và tiêu chí nghiệm thu

## 15.1. Unit tests

Kiểm thử các logic thuần:

- Tìm kiếm và lọc từ vựng.
- Tính lịch ôn tập.
- Tính điểm quiz.
- Tổng hợp tiến độ.
- Validate backup.
- Migration schema.
- Xử lý dữ liệu mặc định.

## 15.2. Component tests

- Vocabulary card hiển thị đúng dữ liệu.
- Flashcard lật đúng trạng thái.
- Audio button phản hồi khi phát lỗi.
- Quiz hiển thị feedback chính xác.
- Import dialog yêu cầu xác nhận.
- Progress bar phản ánh đúng dữ liệu.

## 15.3. E2E tests

Các luồng bắt buộc:

1. Người dùng mở trang chủ lần đầu.
2. Chọn một bài học A1.
3. Xem từ vựng và nghe phát âm.
4. Học flashcard và đánh giá từ.
5. Làm một bài quiz.
6. Tải lại trang và xác nhận tiến độ còn nguyên.
7. Export backup.
8. Import backup vào trạng thái mới.
9. Kiểm tra dữ liệu sau restore.
10. Kiểm tra giao diện mobile.

## 15.4. Acceptance criteria

| Hạng mục | Điều kiện đạt |
|---|---|
| Routing | Tất cả route MVP hoạt động |
| UI | Responsive trên mobile/tablet/desktop |
| Traditional Chinese | Không hiển thị nhầm giản thể trong nội dung học |
| Vocabulary | Tìm kiếm và lọc chính xác |
| Audio | MP3 hoạt động; TTS có fallback phù hợp |
| Flashcards | Trạng thái được cập nhật đúng |
| Quiz | Chấm điểm và giải thích chính xác |
| Progress | Dữ liệu còn sau khi refresh |
| Backup | Export JSON hợp lệ |
| Restore | Import validate trước khi ghi |
| Quality | Typecheck, lint, test và build đạt |
| Constraints | Không có backend, database hoặc AI |

---

# 16. Kế hoạch sprint

Đề xuất triển khai theo sprint ngắn. Thời lượng thực tế phụ thuộc số lượng nội dung, chất lượng audio và mức độ hoàn thiện UI.

| Sprint | Nội dung | Deliverable |
|---|---|---|
| Sprint 1 | Setup, design system, layout, routing | Khung ứng dụng |
| Sprint 2 | Data schema, A1 sample data, storage | Nền tảng dữ liệu |
| Sprint 3 | Vocabulary, audio | Học từ vựng |
| Sprint 4 | Flashcards, review engine | Ôn từ |
| Sprint 5 | Grammar, quiz | Học và luyện tập |
| Sprint 6 | Dashboard, progress, backup | Theo dõi và sao lưu |
| Sprint 7 | QA, accessibility, deployment | MVP phát hành |

## 16.1. Ưu tiên triển khai

**P0 — Bắt buộc**
- App shell và routing.
- Nội dung A1 mẫu có chất lượng.
- Vocabulary.
- Flashcards.
- Audio.
- LocalStorage.
- Export/Import.
- Responsive UI.

**P1 — Nên có trong MVP**
- Grammar.
- Quiz.
- Review schedule.
- Progress dashboard.

**P2 — Để sau MVP**
- PWA/offline caching hoàn chỉnh.
- Import nhiều định dạng.
- Bộ lọc nâng cao.
- Thống kê chuyên sâu.
- Nội dung A2 mở rộng.

---

# 17. Deployment

## 17.1. Kiểm tra trước khi deploy

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

Nếu sử dụng Playwright:

```powershell
npx playwright install
npm run test:e2e
```

## 17.2. Triển khai

Các lựa chọn phù hợp:

- Vercel: triển khai Next.js trực tiếp.
- Static hosting: dùng khi cấu hình static export và xác nhận mọi route tương thích.
- GitHub Pages: chỉ nên dùng khi cấu hình static export, base path và routing đúng.

## 17.3. Lưu ý vận hành

- Không cần biến môi trường bí mật nếu ứng dụng không tích hợp dịch vụ bên ngoài.
- Không đưa dữ liệu cá nhân của người dùng lên repository.
- MP3 cần có quyền sử dụng phù hợp.
- Kiểm tra kích thước bundle và tổng dung lượng audio.
- Kiểm tra đường dẫn asset khi deploy dưới subpath.
- Có thể thêm PWA ở phase sau nếu cần trải nghiệm offline nâng cao.

---

# 18. Rủi ro và phương án xử lý

| Rủi ro | Tác động | Giải pháp |
|---|---|---|
| LocalStorage bị xóa | Mất tiến độ | Nhắc export backup định kỳ |
| Dung lượng lưu trữ hạn chế | Không ghi được dữ liệu | Chỉ lưu progress/settings; xử lý lỗi quota |
| TTS không có voice zh-TW | Không nghe được giọng mong muốn | MP3 fallback và thông báo |
| Nội dung sai phồn thể/pinyin | Học sai kiến thức | Quy trình kiểm duyệt nội dung |
| Import JSON lỗi | Hỏng dữ liệu hiện tại | Validate, preview, confirm và backup trước khi replace |
| Static export không hỗ trợ route cần server | Deploy lỗi | Giữ ứng dụng client-first và kiểm tra build |
| Audio quá nặng | Tải trang chậm | Nén MP3, tải theo nhu cầu |
| Giao diện nhiều chữ Hán | Khó đọc trên mobile | Điều chỉnh font-size, line-height và spacing |

---

# 19. Các quyết định kỹ thuật quan trọng

1. **Không backend:** phù hợp MVP cá nhân, giảm chi phí vận hành nhưng không hỗ trợ đồng bộ.
2. **LocalStorage:** đủ cho tiến độ học quy mô nhỏ; cần có backup.
3. **Static learning data:** nội dung được quản lý qua Git, dễ review và versioning.
4. **MP3 + TTS:** MP3 đảm bảo chất lượng; TTS bổ sung khả năng đọc linh hoạt.
5. **TypeScript + Zod:** kiểm soát cấu trúc dữ liệu và giảm lỗi import.
6. **Feature-based architecture:** dễ mở rộng mà không làm page component quá lớn.
7. **TOCFL A1–A2:** tập trung nội dung sơ cấp, không cố bao phủ toàn bộ kỳ thi ngay trong MVP.

---

# 20. Definition of Done

Một tính năng chỉ được xem là hoàn thành khi:

- Đúng yêu cầu nghiệp vụ.
- Có giao diện desktop và mobile.
- Có trạng thái loading, empty, error hoặc feedback phù hợp.
- Không có lỗi TypeScript.
- ESLint không báo lỗi liên quan.
- Có test cho logic quan trọng.
- Không truy cập browser API trong Server Component.
- Không thêm backend/database/AI ngoài phạm vi.
- Dữ liệu người dùng được lưu và phục hồi đúng.
- Nội dung tiếng Trung đã được kiểm tra.
- Có hướng dẫn sử dụng hoặc ghi chú nếu cần.

---

# 21. Kết luận

HanziPath MVP nên được triển khai theo hướng **client-first, content-driven và local-first**. Next.js App Router cùng TypeScript cung cấp nền tảng cấu trúc; dữ liệu học tập tĩnh được quản lý trong repository; LocalStorage giữ tiến độ; MP3 và Web Speech API đảm nhiệm phát âm; JSON backup bảo vệ dữ liệu người dùng.

Thứ tự triển khai khuyến nghị:

1. Hoàn thiện nền tảng dự án và design system.
2. Xây dựng schema và bộ nội dung A1 có kiểm duyệt.
3. Hoàn thiện vocabulary, audio và flashcards.
4. Bổ sung grammar, quiz và review.
5. Hoàn thiện dashboard, backup/restore.
6. Kiểm thử toàn diện và triển khai.

**Tiêu chí thành công của MVP:** người học có thể mở website, học từ vựng phồn thể, nghe phát âm, luyện tập, theo dõi tiến độ và sao lưu/khôi phục dữ liệu mà không cần tài khoản, backend hoặc database.
