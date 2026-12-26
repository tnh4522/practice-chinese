# HanziPath

[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

A local-first **Traditional Chinese (正體中文)** self-study studio designed for Vietnamese learners preparing for **TOCFL Band A (A1–A2)** in a Taiwanese Mandarin context, built around the complete 15-lesson ***A Course in Contemporary Chinese 1* (當代中文課程第一冊 / Giáo trình Đương Đại 1)** curriculum.

> **Architecture at a Glance:** Zero backend · Zero remote database · Zero authentication · Zero AI dependencies · **100% Traditional Chinese**. All curriculum content is statically bundled and schema-validated, while learner progress, preferences, drafts, and review schedules live in browser `LocalStorage` with Zod-validated JSON export and import.

---

## Table of Contents

- [Curriculum Coverage](#curriculum-coverage)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Application Routes](#application-routes)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Scripts & Automated Testing](#scripts--automated-testing)
- [Audio, Speech & LocalStorage Notes](#audio-speech--localstorage-notes)
- [Deployment](#deployment)
- [Related Documentation](#related-documentation)

---

## Curriculum Coverage

All static learning data under `data/` is validated by **Zod** and verified in CI/unit tests to guarantee **zero Simplified-only characters**, **zero duplicate vocabulary entries**, and **zero broken lesson or MP3 references**:

| Content Area | Volume | Details |
| :--- | :--- | :--- |
| **Lessons & Topics** | **15 lessons** | TOCFL A1: Lessons 1–7 · TOCFL A2: Lessons 8–15 (*Contemporary Chinese 1*) |
| **Traditional Vocabulary** | **612 entries** | **348 A1** + **264 A2**, deduplicated and variant-normalized from core lists, textbook audio tracks, and slide supplements |
| **Textbook Dialogues** | **30 dialogues** | Speaker-labeled Traditional Chinese lines with Pinyin, Vietnamese translations, and synced audio |
| **Core Grammar Points** | **30 patterns** | **14 A1** + **16 A2** with structural formulas, Vietnamese explanations, playable examples, and common-mistake callouts |
| **Textbook Listening Audio** | **140 MP3 tracks** | `01-01.mp3` through `15-11.mp3`, paired with **110 structured track content payloads** (transcripts, vocabulary, and drills) |
| **5-Part Exercise Worksheets** | **15 sets · 495 questions** | 33 self-graded questions per lesson with automatic draft saving and post-submission review |
| **Lesson Quizzes** | **15 quizzes · 90 questions** | Multiple-choice, translation, fill-in-the-blank, and listening comprehension (≥ 70% pass threshold) |

---

## Key Features

### 1. Study Dashboard (`/`)
- Daily study-goal tracker, real-time TOCFL A1/A2 mastery breakdown, due-review counter, and next-lesson recommendation computed strictly from persisted local state.
- Interactive 15-lesson textbook shelf with level filtering and recent study session history.

### 2. Traditional Chinese Vocabulary Bank (`/vocabulary`, `/vocabulary/[id]`)
- Instant search across **612 vocabulary entries** by Traditional Chinese characters, tone-marked or tone-less Pinyin, Vietnamese meaning, and topic tags.
- Multi-facet filtering by TOCFL level (`A1` / `A2`), lesson/topic, and learning status (`New`, `Learning`, `Known`).
- Dedicated detail pages featuring part-of-speech labels, audio playback, example sentences, and Taiwan-specific usage notes.

### 3. 4-Level SRS Review & Due Queue (`/vocabulary/review`, `/review`)
- **4-Level Spaced Repetition (SRS):** Interactive 4-option multiple-choice review with adaptive scheduling (**Again** 10m · **Hard** · **Good** · **Easy** up to 14 days), plus one-click **Mastered** and **Bookmark** toggles.
- **Similarity-Ranked Distractors:** MCQ options are scored and selected by shared Hanzi characters, semantic tags, topic, part of speech, TOCFL level, and meaning length to avoid trivial guesses; selecting the right answer automatically pronounces the target word.
- **Flexible Due Queue (`/review`):** Switch seamlessly between **SRS Multiple-Choice** and **2-Sided Flashcard** review (*Again* → 10 minutes; *Known* → 1 → 3 → 7 days), accompanied by an upcoming review schedule.

### 4. Interactive Flashcards (`/flashcards`)
- Study by individual lesson/topic or the full deck, with an optional filter for unmastered cards only.
- 2-sided flip cards with shuffle and full keyboard navigation (`Space` to flip, `1`/`2` to rate, `←`/`→` to step through cards).

### 5. Elementary Grammar Reference (`/grammar`, `/grammar/[id]`)
- **30 essential A1–A2 grammar patterns** with highlighted syntax templates, clear Vietnamese explanations, playable Traditional Chinese example sentences, and common-error notes.

### 6. Listening Studio, Dialogues & Quizzes (`/practice`, `/practice/[lessonId]`)
- Local HTML5 MP3 player for all **140 textbook tracks** with playback speed controls (`0.8×`, `1.0×`, `1.2×`), dynamically syncing each track with its dialogue transcript, vocabulary list, or grammar drill below the player.
- Integrated per-lesson **Quizzes** (90 questions total) that persist completion status and best scores.

### 7. Speaking Studio & Pronunciation Grading (`/speaking`)
- Taiwanese Mandarin (`zh-TW`) speech recognition powered by the browser **Web Speech API (`SpeechRecognition`)**.
- Character-by-character grading using **LCS (Longest Common Subsequence)** alignment with automatic Simplified-to-Traditional normalization and Taiwan variant equivalence (`台/臺`, `裡/里`, `麵/面`, etc.).
- **4 practice modes:** *Vocabulary*, *Dialogue*, *Example Sentences*, and *Free Reading*, with a keyboard-dictation / manual input fallback on browsers without native `SpeechRecognition` support.

### 8. 5-Part Self-Graded Exercise Worksheets (`/exercises`, `/exercises/[lessonId]`)
Each of the 15 worksheets contains **33 standardized questions** across five sections:
1. **Vocabulary & Pinyin (10):** Type Pinyin (numeric tones such as `ni3 hao3` automatically normalize to standard tone marks) and choose the matching Traditional characters.
2. **Fill in the Blank (5):** Context-based completion with Ruby Pinyin annotations.
3. **Sentence Ordering (5):** Reorder word tokens into grammatical sentences (supports multiple valid word orders).
4. **Bidirectional Translation (10):** Vietnamese → Chinese (5) and Chinese → Vietnamese (5).
5. **Reading Comprehension (3):** Short Traditional Chinese passages with comprehension questions.

Work-in-progress answers are **auto-saved as drafts** in `LocalStorage`, graded with detailed explanations, and remain accessible for post-submission review.

### 9. Vocabulary Quiz Games (`/game`)
Four reflex-training mini-games configurable by scope (*All*, *TOCFL A1*, *TOCFL A2*, or any single lesson), backed by a **×1 → ×2 → ×3 combo multiplier**, synthesized **Web Audio API** feedback sounds, and persisted personal records:
- **Speed Sprint (`speed_sprint`):** 60s · 3 lives · mixed Hanzi ↔ Vietnamese & Pinyin prompts.
- **Audio Dash (`audio_dash`):** 10 rounds · listen to spoken prompts and identify the matching Traditional Chinese characters.
- **Pair Match (`pair_match`):** Timed 6-pair or 8-pair matching board (Hanzi–Vietnamese or Hanzi–Pinyin).
- **Hanzi Meaning (`hanzi_meaning`):** 60s · Pinyin hidden · pure character recognition.

### 10. Progress Analytics, Personalization & JSON Backup (`/progress`, `/settings`)
- **Honest Local Analytics (`/progress`):** Vocabulary mastery by level, completed lessons and worksheets, total study time, and the latest 100 study sessions.
- **5 Selectable Traditional Chinese Typefaces (`data-zh-font`):** `Noto Sans TC`, `Noto Serif TC`, `LXGW WenKai TC`, `Cactus Classical Serif`, and `Chocolate Classical Sans`, applied globally in real time.
- **Display & Audio Controls:** Light (*Warm Paper*), Dark (*Night Jade*), and System themes; global Pinyin toggle; configurable daily goals (5–60 min); audio mode selection (*Auto MP3 → TTS*, *Local MP3 only*, *Web Speech API*), speech rate (`0.6×–1.4×`), live `zh-TW` voice detection, and an optional **relaxing instrumental BGM toggle** in navigation (automatically suppressed during Listening, Speaking, and Game sessions).
- **Portable JSON Backup:** Export and import `.json` backups (up to 2 MB) validated against versioned **Zod** schemas, featuring a pre-import summary preview and both **Replace** and **Smart Merge** (retaining stronger word mastery and highest scores) modes.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | [Next.js 16.4](https://nextjs.org/) (App Router, `cacheComponents`, `partialPrefetching`, Turbopack) |
| **UI & Language** | [React 19.3](https://react.dev/) (with `ViewTransition`), [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling & Icons** | [Tailwind CSS 4](https://tailwindcss.com/) (`@tailwindcss/turbopack`), CSS Design Tokens, [Lucide React](https://lucide.dev/) |
| **Typography** | `Baloo 2`, `Be Vietnam Pro`, and 5 Traditional CJK fonts (`Noto Sans TC`, `Noto Serif TC`, `LXGW WenKai TC`, `Cactus Classical Serif`, `Chocolate Classical Sans`) |
| **Validation & State** | [Zod 4](https://zod.dev/), React Context (`useProgress`), browser `LocalStorage` |
| **Audio & Speech** | HTML5 Audio (local MP3s), Web Speech API (`speechSynthesis` & `SpeechRecognition`, `zh-TW`-first), Web Audio API |
| **Testing & Linting** | [Vitest 5](https://vitest.dev/), React Testing Library, jsdom, ESLint 10 (`eslint-config-next`) |

---

## Application Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Study dashboard, daily goal progress, A1–A2 overview, and 15-lesson shelf |
| `/vocabulary` | Searchable, filterable 612-word Traditional Chinese vocabulary bank |
| `/vocabulary/[id]` | Detailed vocabulary entry with audio, examples, and Taiwan usage notes |
| `/vocabulary/review` | 4-level SRS multiple-choice study and review session |
| `/flashcards` | 2-sided flashcard studio by lesson/topic with keyboard shortcuts |
| `/grammar` | Browsable list of 30 TOCFL A1–A2 grammar points |
| `/grammar/[id]` | Grammar pattern breakdown, playable examples, and common-mistake notes |
| `/practice` | Hub for all 15 listening lessons, dialogues, and quizzes |
| `/practice/[lessonId]` | Per-lesson workspace with synced SGK MP3 player, dialogues, and quiz |
| `/speaking` | Speaking studio with `zh-TW` speech recognition and LCS pronunciation grading |
| `/exercises` | Hub for all 15 five-part self-graded exercise worksheets (495 questions) |
| `/exercises/[lessonId]` | 33-question interactive worksheet with auto-saved drafts and answer review |
| `/game` | 4-mode vocabulary quiz game arcade with combo scoring and high scores |
| `/review` | Due-review queue supporting both SRS multiple-choice and flashcard modes |
| `/progress` | Local progress analytics and recent study activity log |
| `/settings` | Display, 5 CJK font options, audio preferences, and JSON backup/restore |
| `/backup` | Redirects to `/settings` |
| `/about` | Project overview and curriculum philosophy |

---

## Project Structure

```text
├── app/                         # Next.js App Router pages, layouts, metadata & states
│   ├── (learning)/              # vocabulary, flashcards, grammar, practice, speaking,
│   │                            # exercises, game, review, progress, settings, backup
│   └── about/                   # About page
├── components/                  # Domain-organized UI components
│   ├── audio/                   # AudioButton, AudioSettings
│   ├── common/                  # ConfirmDialog, CustomSelect, Pagination, ProgressBar, states
│   ├── dashboard/               # DashboardView (overview & 15-lesson shelf)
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
├── data/                        # Static Contemporary Chinese 1 dataset (TOCFL A1–A2)
│   ├── audio-contents/          # 110 structured content payloads mapped to SGK MP3 tracks
│   ├── exercises/               # 15 five-part lesson exercise sets (495 questions)
│   ├── grammar/                 # 30 grammar items (a1.ts, a2.ts)
│   ├── lessons/                 # 15 lessons, 30 dialogues, and 140 SGK audio track entries
│   ├── quizzes/                 # 15 lesson quizzes (90 questions)
│   ├── vocabulary/              # Core A1/A2 lists, slide supplements & deduplicating merger
│   ├── topics.ts                # 15 curriculum topics
│   └── index.ts                 # Unified data accessors
├── features/                    # Pure domain logic decoupled from UI
│   ├── audio/                   # Local MP3 & zh-TW Web Speech orchestration
│   ├── backup/                  # JSON export, Zod validation, and Replace/Merge import
│   ├── learning/                # Review/SRS, Quiz, Exercise, and Game engines
│   ├── progress/                # Progress aggregation service
│   ├── speaking/                # LCS pronunciation evaluator & Web Speech client
│   └── storage/                 # LocalStorage wrapper, keys, and schema migrations
├── hooks/                       # React hooks (useProgress, useAudio, useLocalStorage)
├── lib/                         # Constants, Zod schemas, date/text utils, audio & draft helpers
├── public/                      # 140 SGK MP3 tracks, workbook audio assets, and ambient BGM
├── styles/                      # CSS design tokens (Jade & Parchment + Dark Mode)
├── tests/                       # 11 test suites (54 unit & component tests)
├── types/                       # TypeScript domain interfaces
├── DESIGN.md                    # UI design system specification
└── PRODUCT.md                   # Product scope, principles, and constraints
```

---

## Getting Started

### Prerequisites

- **Node.js** LTS or newer (verified with **Node.js v26** and **npm 11**).

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/tnh4522/practice-chinese.git
cd practice-chinese

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Environment Variables

No environment variables are required to run locally. For production deployments, you may optionally configure:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL used for Next.js `metadataBase` (OpenGraph/SEO). Falls back to `VERCEL_URL` on Vercel, or `http://localhost:3000` locally. |

---

## Scripts & Automated Testing

```bash
# Start Next.js development server
npm run dev

# Run static TypeScript type checking
npm run typecheck

# Run ESLint across the repository
npm run lint

# Run the full test suite once (Vitest + Testing Library)
npm run test

# Run tests in interactive watch mode
npm run test:watch

# Build for production
npm run build

# Serve the production build
npm run start
```

### Test Suite Coverage

The repository includes **11 test files (54 test cases)** covering:
- **Static Curriculum Integrity (`data-validation.test.ts`):** Validates every topic, vocabulary item, grammar point, lesson, quiz, exercise set, and audio content record with Zod; enforces zero Simplified-only characters, zero duplicate vocabulary entries, and verifies every referenced SGK MP3 file exists on disk.
- **Learning Engines (`review-and-quiz.test.ts`, `exercise-engine.test.ts`, `game-engine.test.ts`, `pronunciation-engine.test.ts`):** Covers 2-level & 4-level SRS intervals, MCQ distractor generation, numeric Pinyin tone conversion, 5-part worksheet grading, combo multipliers, and LCS spoken-reading alignment.
- **Persistence, Audio & Backups (`storage-service.test.ts`, `audio-service.test.ts`, `backup.test.ts`):** Verifies graceful handling of corrupted JSON or quota errors in `LocalStorage`, `zh-TW` voice prioritization, and Replace/Merge JSON backup restoration.
- **Interactive UI Components (`components.test.tsx`, `quiz-game.test.tsx`, `speaking-studio.test.tsx`):** Tests flashcards, SRS review sessions, track-synced audio playback, worksheet grading and answer keys, global CJK font switching, all four quiz game modes, speaking studio fallbacks, and backup import confirmation dialogs.

---

## Audio, Speech & LocalStorage Notes

- **Web Speech TTS (`zh-TW`):** Text-to-speech voice availability and quality depend on the browser and operating system. Live `zh-TW` voice detection is shown in **Settings (`/settings`)**, and *Auto* mode prioritizes local MP3 files whenever available.
- **Speaking Studio (`/speaking`):** Browser `SpeechRecognition` (`zh-TW`) works best on **Google Chrome**, **Microsoft Edge**, and **Safari**. On unsupported browsers or restricted mobile WebKit environments, the studio automatically surfaces a keyboard-dictation input fallback so pronunciation grading remains usable.
- **Browser-Local Storage (`LocalStorage`):** Progress (`hanzipath:progress`), settings (`hanzipath:settings`), schema version (`hanzipath:schema-version`), ambient music preference (`hanzipath.ambient_bgm`), and exercise drafts are stored solely on the current browser. Export a `.json` backup periodically from `/settings` before clearing site data or switching devices.

---

## Deployment

HanziPath is built on the Next.js App Router and can be deployed directly to **Vercel** or any Node.js host supporting `next build` and `next start`.

Recommended pre-deployment verification:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

---

## Related Documentation

- [DESIGN.md](./DESIGN.md) — *Jade & Parchment* design system specification (palette, typography, layout, elevation, and component guidelines).
- [PRODUCT.md](./PRODUCT.md) — Product positioning, learner profile, operating constraints, and UX principles.
