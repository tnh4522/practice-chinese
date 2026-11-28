import type { LessonExerciseSet } from "@/types";
import { EXERCISES_01_05 } from "./lessons-01-05";
import { EXERCISES_06_10 } from "./lessons-06-10";
import { EXERCISES_11_15 } from "./lessons-11-15";

export const ALL_LESSON_EXERCISES: LessonExerciseSet[] = [
  ...EXERCISES_01_05,
  ...EXERCISES_06_10,
  ...EXERCISES_11_15,
];

const EXERCISE_BY_LESSON_MAP = new Map<string, LessonExerciseSet>(
  ALL_LESSON_EXERCISES.map((item) => [item.lessonId, item])
);

export function getExerciseSetByLessonId(lessonId: string): LessonExerciseSet | undefined {
  return EXERCISE_BY_LESSON_MAP.get(lessonId);
}
