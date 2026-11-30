import { TOPICS } from "./topics";
import { A1_VOCABULARY } from "./vocabulary/a1";
import { A2_VOCABULARY } from "./vocabulary/a2";
import { A1_GRAMMAR } from "./grammar/a1";
import { A2_GRAMMAR } from "./grammar/a2";
import { LESSONS } from "./lessons";
import { QUIZZES } from "./quizzes";
import {
  ALL_AUDIO_TRACK_CONTENTS,
  getAudioTrackContent,
} from "./audio-contents";
import {
  ALL_LESSON_EXERCISES,
  getExerciseSetByLessonId,
} from "./exercises";
import {
  buildCompleteTextbookVocabulary,
  enrichLessonsWithFullVocabulary,
} from "./vocabulary/merge-textbook-vocab";
import { SLIDE_SUPPLEMENT_VOCABULARY } from "./vocabulary/slide-supplements";
import type { GrammarItem, Lesson, Quiz, TocflLevel, Topic, VocabularyItem } from "@/types";

export const ALL_VOCABULARY: VocabularyItem[] = buildCompleteTextbookVocabulary(
  [...A1_VOCABULARY, ...A2_VOCABULARY, ...SLIDE_SUPPLEMENT_VOCABULARY],
  LESSONS,
  ALL_AUDIO_TRACK_CONTENTS
);
export const ALL_GRAMMAR: GrammarItem[] = [...A1_GRAMMAR, ...A2_GRAMMAR];
export const ALL_TOPICS: Topic[] = TOPICS;
export const ALL_LESSONS: Lesson[] = enrichLessonsWithFullVocabulary(
  LESSONS,
  ALL_VOCABULARY
);
export const ALL_QUIZZES: Quiz[] = QUIZZES;

const vocabMap = new Map(ALL_VOCABULARY.map((item) => [item.id, item]));
const grammarMap = new Map(ALL_GRAMMAR.map((item) => [item.id, item]));
const lessonMap = new Map(ALL_LESSONS.map((item) => [item.id, item]));
const topicMap = new Map(ALL_TOPICS.map((item) => [item.id, item]));
const quizByLessonMap = new Map(ALL_QUIZZES.map((item) => [item.lessonId, item]));

export function getVocabularyById(id: string): VocabularyItem | undefined {
  return vocabMap.get(id);
}

export function getGrammarById(id: string): GrammarItem | undefined {
  return grammarMap.get(id);
}

export function getLessonById(id: string): Lesson | undefined {
  return lessonMap.get(id);
}

export function getTopicById(id: string): Topic | undefined {
  return topicMap.get(id);
}

export function getQuizByLessonId(lessonId: string): Quiz | undefined {
  return quizByLessonMap.get(lessonId);
}

export function getTopicsByLevel(level?: TocflLevel): Topic[] {
  if (!level) return ALL_TOPICS;
  return ALL_TOPICS.filter((topic) => topic.level === level);
}

export function getVocabularyByLessonId(lessonId: string): VocabularyItem[] {
  const lesson = getLessonById(lessonId);
  if (!lesson) return [];
  return lesson.vocabularyIds
    .map((id) => getVocabularyById(id))
    .filter((item): item is VocabularyItem => Boolean(item));
}

export function getGrammarByLessonId(lessonId: string): GrammarItem[] {
  const lesson = getLessonById(lessonId);
  if (!lesson) return [];
  return lesson.grammarIds
    .map((id) => getGrammarById(id))
    .filter((item): item is GrammarItem => Boolean(item));
}

export {
  A1_VOCABULARY,
  A2_VOCABULARY,
  A1_GRAMMAR,
  A2_GRAMMAR,
  TOPICS,
  LESSONS,
  QUIZZES,
  ALL_AUDIO_TRACK_CONTENTS,
  getAudioTrackContent,
  ALL_LESSON_EXERCISES,
  getExerciseSetByLessonId,
};
