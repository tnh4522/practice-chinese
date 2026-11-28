---
name: HanziPath
description: Warm scholarly rice-paper, deep jade forest, and imperial seal gold design system for self-studying Traditional Chinese (TOCFL A1–A2).
colors:
  paper: "#fbf8f0"
  paper-alt: "#f3efe2"
  card: "#fffdf8"
  primary: "#183f37"
  primary-dark: "#0b3e3a"
  jade: "#2e7d4f"
  jade-soft: "#e3f1ec"
  gold: "#8a5f0c"
  gold-border: "#b8955a"
  gold-light: "#f3dda8"
  gold-soft: "#fff8e6"
  seal: "#a32a1f"
  muted: "#4a6354"
typography:
  display:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "3.375rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.25
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  hanzi:
    fontFamily: "Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.5
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
  card-surface:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: HanziPath

## Overview

**Creative North Star: "The Jade & Parchment Study Room"**

HanziPath pairs warm scholarly rice-paper surfaces with deep jade-forest ink and measured seal-gold accents, inspired by modern Taiwanese-Vietnamese language academies. The interface feels calm, readable, and tactile—turning 15 lessons of *Giáo trình Đương Đại 1* into a structured, sunlit study desk rather than a generic SaaS dashboard.

Primary headings use rounded geometric display typography (`Baloo 2`) paired with crisp Vietnamese body copy (`Be Vietnam Pro`) and user-selectable Traditional Chinese typefaces (`Noto Sans TC`, `Noto Serif TC`, `LXGW WenKai TC`, `Cactus Classical Serif`, `Chocolate Classical Sans`).

**Key Characteristics:**
- Warm rice-paper ground (`#fbf8f0`) with elevated cream-white cards (`#fffdf8`) and jade-tinted hairline borders.
- Fixed left vertical sidebar (`256px`) on desktop with clean single-line navigation items, top search header (`68px`), and bottom tab navigation on mobile.
- Tactile 3D textbook-cover cards (`book-cover`) with gold bookmark ribbons and subtle page-edge depth for the 15-lesson curriculum shelf.
- Complete dark mode (`html[data-theme="dark"]`) rendered in deep night-jade (`#0d1a17`) with luminous emerald and warm gold accents.

## Colors

The palette balances warm parchment clarity with deep forest-jade contrast (`>= 4.5:1` for body and muted copy) and restrained gold/vermilion semantic accents.

### Primary
- **Deep Jade Forest** (`#183f37`): Primary ink, solid buttons, dark feature banners, and footer surface.
- **Deepest Jade** (`#0b3e3a`): Hover and gradient terminal shade for primary CTAs.

### Secondary
- **Emerald Jade** (`#2e7d4f`): Highlighted hero phrases, Pinyin readings, active navigation indicators, and "Đã nhớ" mastery progress.
- **Soft Jade Mist** (`#e3f1ec`): Band A1 summary banner, completion pills, and text selection background.

### Tertiary
- **Imperial Seal Gold** (`#8a5f0c` / border `#b8955a` / soft `#fff8e6`): 1px CTA hairline rings, textbook bookmark ribbons, Taiwan usage callouts, and segmented filter tracks.
- **Vermilion Seal** (`#a32a1f`): Due-review notification badges, "Chưa nhớ" action borders, and error alerts.

### Neutral
- **Warm Rice-Paper** (`#fbf8f0`): Main page ground.
- **Soft Parchment** (`#f3efe2`): Nested input and preview panel grounds.
- **Elevated Cream** (`#fffdf8`): Primary card and sticky header surface.
- **Sage Slate** (`#4a6354`): Secondary labels, subtitles, and metadata.

**The Restrained Gold Rule.** Gold accents (`#b8955a`, `#f3dda8`, `#fff8e6`) act strictly as hairline framing, bookmark ribbons, and dark-banner CTAs—never as large bright text fills on light paper.

## Typography

**Display Font:** `Baloo 2` (weights 500–800, Latin & Vietnamese)
**Body Font:** `Be Vietnam Pro` (weights 400–700, Latin & Vietnamese)
**CJK Script Font:** User-selectable via `data-zh-font` (`Noto Sans TC` default)

**Character:** Friendly, approachable Vietnamese headings paired with legible, balanced body prose and crisp Traditional Chinese character forms.

### Hierarchy
- **Display** (`800`, `3.375rem` desktop / `2.25rem` mobile, `line-height: 1.1`, `-0.02em` tracking): Home hero headline.
- **Headline** (`800`, `1.875rem`, `line-height: 1.25`): Section headings and page titles.
- **Title** (`700`, `1.125rem–1.25rem`, `line-height: 1.35`): Card titles and lesson names.
- **Body** (`400–500`, `1rem`, `line-height: 1.6`): Explanations, dialogues, and notes (65–75ch max measure).
- **Label** (`600–700`, `0.75rem–0.875rem`): Navigation sublabels, badges, pills, and tabular counters.

## Layout

Content sits inside a `lg:pl-64` shell alongside the fixed left sidebar (`256px`), centered within `max-w-6xl` (`1152px`) with `16px–32px` horizontal padding. Desktop pairs the left `AppSidebar` with a sticky `68px` search header (`AppHeader`) and dark-jade `AppFooter`; viewports below `1024px` expose a drawer menu and a 6-tab fixed `MobileNavigation` bar (`58px` minimum height per tab).

## Elevation & Depth

Surfaces rely primarily on tonal separation (`#fbf8f0` ground vs `#fffdf8` cards) and `1px` jade-tinted hairline borders (`rgba(24, 63, 55, 0.12)`), reinforced by subtle jade-tinted ambient shadows (`0 2px 8px rgba(24, 63, 55, 0.04), 0 6px 20px rgba(24, 63, 55, 0.03)`). Primary CTAs carry a `1px` gold hairline ring (`0 0 0 1px #b8955a`) and lift `-2px` on hover (`cubic-bezier(0.23, 1, 0.32, 1)`).

## Shapes

Cards use generous `24px` (`rounded-3xl`) outer corners paired with `16px` (`rounded-2xl`) nested preview containers and `12px` (`rounded-xl`) or full-pill (`rounded-full`) controls. Textbook covers use asymmetric spine-to-edge radii (`14px 18px 18px 14px`) with inset page-edge highlights.

## Components

### Buttons
- **Shape:** `16px` (`rounded-2xl`) for hero/major actions, full-pill (`rounded-full`) for card-level actions, minimum `40px–52px` touch height.
- **Primary (`.cta-jade`):** Deep jade gradient (`#1b594d` → `#0b3e3a`), `#fffdf8` text, `1px` `#b8955a` ring, subtle `-2px` hover lift.
- **Secondary:** `#fffdf8` or `#fbf8f0` ground with `rgba(24, 63, 55, 0.22)` border; borders shift to `--color-jade` on hover.

### Cards / Containers
- **Corner Style:** `24px` (`rounded-3xl`) for surface cards (`surface-card`, `surface-elevated`).
- **Textbook Cover Card (`.book-cover`):** Emerald (`A1`) or deep teal (`A2`) gradient cover with top-right gold ribbon, spine inset highlight, and right-edge stacked paper lines; gentle 3D perspective tilt on hover (`prefers-reduced-motion` respected).

### Navigation
- **Desktop Left Sidebar (`AppSidebar`):** Fixed `256px` rail with BrandLogo seal (`漢`), 8 clean single-line primary links with active soft-jade pill (`bg-[var(--color-jade-soft)]`), secondary links (`Cài đặt`, `Sao lưu`, `Giới thiệu`), and a gold-tinted progress summary box at the bottom.
- **Desktop Top Header (`AppHeader`):** Sticky `68px` utility bar with inline quick vocabulary search, theme toggle, and Settings button.

### Filter Tracks
- Segmented level/section tabs sit inside `#fff8e6` (`--color-gold-soft`) rounded pill trays with `1px` `#b8955a/30` borders; the active tab fills with `--color-primary` `#183f37` and white text.

## Do's and Don'ts

### Do:
- **Do** preserve `data-zh-font` switching and Traditional Chinese legibility (`line-height: 1.5`) across every Chinese character block.
- **Do** keep all progress numbers strictly bound to real LocalStorage state via `useProgress` with `tabular-nums`.
- **Do** maintain `>= 44px` touch targets and visible gold-ring `:focus-visible` outlines on interactive controls.

### Don't:
- **Don't** introduce login gates, fabricated leaderboards, or commercial subscription upsells.
- **Don't** mix Simplified Chinese characters into learning content or UI badges.
- **Don't** place bright saturated accents over inactive states or omit reduced-motion fallbacks on 3D cover tilts.
