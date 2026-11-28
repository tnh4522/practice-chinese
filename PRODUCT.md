# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Vietnamese learners self-studying Traditional Chinese (正體中文) for Taiwan context and TOCFL Band A (levels A1–A2), following *Giáo trình Đương Đại 1* (當代中文課程第一冊, Lessons 1–15). Learners study across desktop browsers and mobile devices in focused daily sessions (5–60 minutes).

## Product Purpose

HanziPath makes structured, self-paced Traditional Chinese learning accessible to Vietnamese learners without accounts, subscriptions, or server dependencies. Success means a learner can immediately open any of the 15 lessons, look up vocabulary with Pinyin and Taiwanese usage notes, practice with 2-sided flashcards and spaced-repetition review, study grammar patterns with common-mistake notes, listen to textbook MP3 audio tracks alongside dialogues, complete 5-part self-graded exercises and lesson quizzes, and back up/restore their progress safely via JSON.

## Positioning

A local-first, zero-account Traditional Chinese (Taiwan / TOCFL A1–A2) study studio tailored specifically for Vietnamese learners using *Giáo trình Đương Đại 1*, pairing real textbook MP3 audio (`zh-TW`) and 5-part self-graded worksheets with browser-local spaced repetition and JSON portability.

## Operating Context

- **Architecture:** Next.js App Router (`16.4.6`), React `19.3.0`, Tailwind CSS v4 (`@tailwindcss/turbopack`), static content stored in `data/`, client-side persistence via `LocalStorage` with Zod-validated JSON import/export.
- **Audio:** Local textbook MP3 recordings in `public/Giáo Trình Đương Đại 1/` paired with Web Speech API (`zh-TW` preferred).
- **No backend / No login / No database / No AI / No payment tiers.** All progress metrics, daily study goals, and review queues are computed strictly from real local learner state.

## Capabilities and Constraints

- **15 Lessons (A1: Lessons 1–7, A2: Lessons 8–15):** Dialogues, objectives, MP3 tracks, quizzes (90 questions total), and 5-part self-graded exercise worksheets (33 questions per lesson, 495 total).
- **150 Vocabulary items & 30 Grammar points:** Searchable by Traditional Chinese, Pinyin (with or without tone marks), and Vietnamese meaning; global Pinyin visibility toggle and 5 selectable Traditional Chinese typefaces (`data-zh-font`).
- **Spaced Repetition & Flashcards:** 2-sided flashcard deck with keyboard shortcuts (`Space`, `1`/`2`, `←`/`→`), shuffle, and review intervals (10 minutes for "Chưa nhớ", 1 → 3 → 7 days for "Đã nhớ").
- **Constraint:** Preserve all existing routes, `data-zh-font` switching, light/dark/system theme switching, `LocalStorage` keys/schemas, audio playback behavior, and existing test assertions/accessibility labels.

## Brand Commitments

- **Name:** HanziPath (`Phồn thể · TOCFL A1–A2`).
- **Visual Direction (User-confirmed):** Inspired by `https://andychinese.vn/` — Warm Rice-Paper Cream (`#fbf8f0`) + Deep Jade Forest (`#183f37`) + Emerald Jade (`#2e7d4f`) + Seal Gold (`#b8955a` / `#d9a441`), `Baloo 2` display headings + `Be Vietnam Pro` UI body + `Noto Sans TC` / `Noto Serif TC` CJK typography, fixed left vertical Sidebar navigation + Top search header on desktop + Mobile bottom bar, and 3D textbook-cover cards for curriculum lessons while keeping standard TOCFL pedagogical terminology.

## Evidence on Hand

- `data/lessons/index.ts`, `data/vocabulary/a1.ts`, `data/vocabulary/a2.ts`, `data/grammar/a1.ts`, `data/grammar/a2.ts`, `data/quizzes/index.ts`, `data/exercises/`, `data/audio-contents/`
- `public/Giáo Trình Đương Đại 1/` (MP3 audio tracks and PDFs)
- `tests/unit/` and `tests/components/components.test.tsx` (35 passing tests)

## Product Principles

1. **Immediate study entry:** Learners land directly in a clear, actionable study overview without login gates or marketing fluff.
2. **Taiwanese Traditional clarity:** Traditional Chinese characters are always primary, supported by toggleable Pinyin, Vietnamese explanations, and Taiwan-specific notes.
3. **Calm, scholarly craft:** Tactile book-like surfaces, crisp hairline borders, generous breathing room, and fast, distraction-free study interactions.
4. **Honest local state:** Never invent progress counts, rankings, or cloud sync claims; keep data persistence and JSON backup transparent.

## Accessibility & Inclusion

- Minimum `44px` touch targets for primary interactive controls, high-contrast text (`>= 4.5:1`), visible `:focus-visible` outlines, semantic landmarks, and keyboard-operable flashcards and filters.
