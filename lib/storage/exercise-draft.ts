"use client";

export interface ExerciseDraft {
  answers: Record<string, string>;
  orderSelections: Record<string, number[]>;
  manualOverrides: Record<string, boolean>;
  submitted: boolean;
  updatedAt: string;
}

const DRAFT_PREFIX = "hanzipath.exercise_draft.";

export function getExerciseDraftKey(lessonId: string): string {
  return `${DRAFT_PREFIX}${lessonId}`;
}

export function loadExerciseDraft(lessonId: string): ExerciseDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getExerciseDraftKey(lessonId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ExerciseDraft>;
    if (!parsed || typeof parsed !== "object") return null;

    return {
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? parsed.answers
          : {},
      orderSelections:
        parsed.orderSelections && typeof parsed.orderSelections === "object"
          ? parsed.orderSelections
          : {},
      manualOverrides:
        parsed.manualOverrides && typeof parsed.manualOverrides === "object"
          ? parsed.manualOverrides
          : {},
      submitted: Boolean(parsed.submitted),
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveExerciseDraft(
  lessonId: string,
  draft: Omit<ExerciseDraft, "updatedAt">
): void {
  if (typeof window === "undefined") return;
  try {
    const hasContent =
      draft.submitted ||
      Object.values(draft.answers).some((v) => v.trim().length > 0) ||
      Object.values(draft.orderSelections).some((arr) => arr.length > 0);

    if (!hasContent) {
      window.localStorage.removeItem(getExerciseDraftKey(lessonId));
      return;
    }

    const payload: ExerciseDraft = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      getExerciseDraftKey(lessonId),
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function clearExerciseDraft(lessonId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getExerciseDraftKey(lessonId));
  } catch {
    // Ignore
  }
}

export function countDraftAnswered(draft: ExerciseDraft | null): number {
  if (!draft) return 0;
  return Object.values(draft.answers).filter((v) => v.trim().length > 0).length;
}
