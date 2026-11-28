import type { ExerciseOption, RubySegment } from "@/types";

export type SegmentTuple = readonly [string] | readonly [string, string];

export function rs(items: readonly SegmentTuple[]): RubySegment[] {
  return items.map(([text, pinyin]) => (pinyin ? { text, pinyin } : { text }));
}

export function opt3(
  a: readonly [string, string],
  b: readonly [string, string],
  c: readonly [string, string]
): [ExerciseOption, ExerciseOption, ExerciseOption] {
  return [
    { id: "A", label: a[0], pinyin: a[1] },
    { id: "B", label: b[0], pinyin: b[1] },
    { id: "C", label: c[0], pinyin: c[1] },
  ];
}

export function opt4(
  a: readonly [string, string],
  b: readonly [string, string],
  c: readonly [string, string],
  d: readonly [string, string]
): [ExerciseOption, ExerciseOption, ExerciseOption, ExerciseOption] {
  return [
    { id: "A", label: a[0], pinyin: a[1] },
    { id: "B", label: b[0], pinyin: b[1] },
    { id: "C", label: c[0], pinyin: c[1] },
    { id: "D", label: d[0], pinyin: d[1] },
  ];
}
