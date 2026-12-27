import { z } from "zod";
import { CURRENT_SCHEMA_VERSION } from "./constants";

export const tocflLevelSchema = z.enum(["A1", "A2"]);

export const partOfSpeechSchema = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "measure_word",
  "particle",
  "other",
]);

export const vocabularyExampleSchema = z.object({
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  vietnamese: z.string().min(1),
  audioSrc: z.string().min(1).optional(),
});

export const vocabularyItemSchema = z.object({
  id: z.string().min(1),
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  vietnamese: z.string().min(1),
  partOfSpeech: partOfSpeechSchema,
  level: tocflLevelSchema,
  topicId: z.string().min(1),
  examples: z.array(vocabularyExampleSchema).min(1),
  audioSrc: z.string().min(1).optional(),
  taiwanNote: z.string().optional(),
  tags: z.array(z.string()),
});

export const topicSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  traditionalName: z.string().min(1),
  level: tocflLevelSchema,
  description: z.string().min(1),
  order: z.number().int().positive(),
});

export const audioTrackCategorySchema = z.enum([
  "dialogue",
  "vocabulary",
  "grammar",
  "exercise",
]);

export const audioTrackVocabularyEntrySchema = z.object({
  number: z.number().int().positive(),
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  partOfSpeech: z.string().min(1).optional(),
  vietnamese: z.string().min(1),
});

export const audioTrackGrammarExampleSchema = z.object({
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  vietnamese: z.string().min(1),
});

export const audioTrackGrammarGroupSchema = z.object({
  heading: z.string().min(1).optional(),
  examples: z.array(audioTrackGrammarExampleSchema).min(1),
});

export const audioTrackContentSchema = z
  .object({
    trackId: z.string().min(1),
    lessonId: z.string().min(1),
    category: z.enum(["vocabulary", "grammar", "exercise"]),
    title: z.string().min(1),
    summary: z.string().min(1).optional(),
    vocabulary: z.array(audioTrackVocabularyEntrySchema).optional(),
    grammarGroups: z.array(audioTrackGrammarGroupSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.category === "vocabulary" &&
      (!data.vocabulary || data.vocabulary.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Vocabulary track content must contain at least one entry.",
        path: ["vocabulary"],
      });
    }
    if (
      (data.category === "grammar" || data.category === "exercise") &&
      (!data.grammarGroups || data.grammarGroups.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Grammar or exercise track content must contain at least one group.",
        path: ["grammarGroups"],
      });
    }
  });

export const audioTrackSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  src: z.string().min(1),
  category: audioTrackCategorySchema.optional(),
  durationHint: z.string().optional(),
});

export const dialogueLineSchema = z.object({
  speaker: z.string().min(1),
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  vietnamese: z.string().min(1),
});

export const lessonDialogueSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  audioSrc: z.string().min(1).optional(),
  lines: z.array(dialogueLineSchema).min(1),
});

export const lessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  traditionalTitle: z.string().min(1),
  description: z.string().min(1),
  level: tocflLevelSchema,
  topicId: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  vocabularyIds: z.array(z.string().min(1)).min(1),
  grammarIds: z.array(z.string().min(1)),
  quizIds: z.array(z.string().min(1)),
  dialogues: z.array(lessonDialogueSchema).optional(),
  audioTracks: z.array(audioTrackSchema).optional(),
  estimatedMinutes: z.number().int().positive(),
  order: z.number().int().positive(),
});

export const grammarExampleSchema = z.object({
  traditional: z.string().min(1),
  pinyin: z.string().min(1),
  vietnamese: z.string().min(1),
  audioSrc: z.string().min(1).optional(),
});

export const grammarItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: tocflLevelSchema,
  explanation: z.string().min(1),
  pattern: z.string().min(1),
  examples: z.array(grammarExampleSchema).min(1),
  notes: z.array(z.string().min(1)).optional(),
  lessonIds: z.array(z.string().min(1)).optional(),
});

export const questionTypeSchema = z.enum([
  "multiple_choice",
  "translation",
  "fill_blank",
  "listening",
]);

export const quizOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  pinyin: z.string().optional(),
});

export const quizQuestionSchema = z.object({
  id: z.string().min(1),
  type: questionTypeSchema,
  prompt: z.string().min(1),
  promptTraditional: z.string().optional(),
  promptPinyin: z.string().optional(),
  promptAudioSrc: z.string().optional(),
  promptSpeechText: z.string().optional(),
  options: z.array(quizOptionSchema).optional(),
  correctAnswer: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  explanation: z.string().min(1),
  vocabularyId: z.string().optional(),
});

export const quizSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: tocflLevelSchema,
  lessonId: z.string().min(1),
  questions: z.array(quizQuestionSchema).min(1),
});

export const vocabularyProgressSchema = z.object({
  vocabularyId: z.string().min(1),
  status: z.enum(["new", "learning", "known"]),
  correctCount: z.number().int().nonnegative(),
  incorrectCount: z.number().int().nonnegative(),
  knownStreak: z.number().int().nonnegative().default(0),
  bookmarked: z.boolean().optional(),
  mastered: z.boolean().optional(),
  lastReviewedAt: z.string().optional(),
  nextReviewAt: z.string().optional(),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean(),
  bestScore: z.number().min(0).max(100).optional(),
  attempts: z.number().int().nonnegative(),
  completedAt: z.string().optional(),
  lastAttemptAt: z.string().optional(),
});

export const studySessionSchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1),
  durationSeconds: z.number().nonnegative(),
  learnedCount: z.number().int().nonnegative(),
  reviewedCount: z.number().int().nonnegative(),
  activityType: z
    .enum(["flashcards", "quiz", "review", "vocabulary", "exercises", "speaking"])
    .optional(),
});

export const exerciseProgressSchema = z.object({
  lessonId: z.string().min(1),
  bestScore: z.number().min(0).max(100),
  lastScore: z.number().min(0).max(100),
  attempts: z.number().int().nonnegative(),
  completed: z.boolean(),
  lastAttemptAt: z.string().min(1),
});

export const rubySegmentSchema = z.object({
  text: z.string().min(1),
  pinyin: z.string().optional(),
});

export const exerciseOptionSchema = z.object({
  id: z.enum(["A", "B", "C", "D"]),
  label: z.string().min(1),
  pinyin: z.string().optional(),
});

export const lessonExerciseSetSchema = z.object({
  id: z.string().min(1),
  lessonId: z.string().min(1),
  lessonNumber: z.number().int().positive(),
  title: z.string().min(1),
  traditionalTitle: z.string().min(1),
  level: tocflLevelSchema,
  part1WritePinyin: z
    .array(
      z.object({
        id: z.string().min(1),
        traditional: z.string().min(1),
        correctPinyin: z.string().min(1),
        acceptedPinyins: z.array(z.string().min(1)).optional(),
        meaning: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part1ChooseHanzi: z
    .array(
      z.object({
        id: z.string().min(1),
        meaningPrompt: z.string().min(1),
        options: z.tuple([
          exerciseOptionSchema,
          exerciseOptionSchema,
          exerciseOptionSchema,
        ]),
        correctAnswer: z.enum(["A", "B", "C"]),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part2FillBlank: z
    .array(
      z.object({
        id: z.string().min(1),
        segmentsBefore: z.array(rubySegmentSchema),
        segmentsAfter: z.array(rubySegmentSchema),
        options: z.tuple([
          exerciseOptionSchema,
          exerciseOptionSchema,
          exerciseOptionSchema,
          exerciseOptionSchema,
        ]),
        correctAnswer: z.enum(["A", "B", "C", "D"]),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part3SentenceOrder: z
    .array(
      z.object({
        id: z.string().min(1),
        tokens: z.array(rubySegmentSchema).min(2),
        correctSentence: z.string().min(1),
        acceptedSentences: z.array(z.string().min(1)).optional(),
        pinyin: z.string().min(1),
        vietnamese: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part4ViToZh: z
    .array(
      z.object({
        id: z.string().min(1),
        vietnamese: z.string().min(1),
        correctChinese: z.string().min(1),
        acceptedAnswers: z.array(z.string().min(1)).optional(),
        pinyin: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part4ZhToVi: z
    .array(
      z.object({
        id: z.string().min(1),
        segments: z.array(rubySegmentSchema).min(1),
        traditional: z.string().min(1),
        pinyin: z.string().min(1),
        sampleVietnamese: z.string().min(1),
        acceptedAnswers: z.array(z.string().min(1)).optional(),
        keywordGroups: z.array(z.array(z.string().min(1)).min(1)).min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  part5Passage: z.object({
    segments: z.array(rubySegmentSchema).min(1),
    plainTraditional: z.string().min(1),
    plainPinyin: z.string().min(1),
    vietnameseTranslation: z.string().min(1),
  }),
  part5Questions: z
    .array(
      z.object({
        id: z.string().min(1),
        promptSegments: z.array(rubySegmentSchema).min(1),
        promptTraditional: z.string().min(1),
        promptPinyin: z.string().min(1),
        options: z.tuple([
          exerciseOptionSchema,
          exerciseOptionSchema,
          exerciseOptionSchema,
          exerciseOptionSchema,
        ]),
        correctAnswer: z.enum(["A", "B", "C", "D"]),
        explanation: z.string().min(1),
      })
    )
    .min(1),
});

export const gameBestRecordSchema = z.object({
  bestScore: z.number().nonnegative(),
  maxCombo: z.number().int().nonnegative(),
  bestTimeSeconds: z.number().nonnegative().optional(),
  gamesPlayed: z.number().int().nonnegative(),
  lastPlayedAt: z.string().min(1),
});

export const userProgressSchema = z.object({
  vocabulary: z.record(z.string(), vocabularyProgressSchema),
  lessons: z.record(z.string(), lessonProgressSchema),
  exercises: z.record(z.string(), exerciseProgressSchema).optional(),
  gameStats: z.record(z.string(), gameBestRecordSchema).optional(),
  sessions: z.array(studySessionSchema),
  totalStudySeconds: z.number().nonnegative(),
  updatedAt: z.string().min(1),
});

export const chineseFontSchema = z
  .enum([
    "noto-sans",
    "noto-serif",
    "wenkai",
    "cactus-serif",
    "chocolate-sans",
  ])
  .catch("noto-sans");

export const userSettingsSchema = z.object({
  audioEnabled: z.boolean(),
  preferredAudioMode: z.enum(["mp3", "tts", "auto"]),
  neuralVoice: z
    .enum([
      "zh-TW-HsiaoChenNeural",
      "zh-TW-HsiaoYuNeural",
      "zh-TW-YunJheNeural",
    ])
    .optional(),
  speechRate: z.number().min(0.5).max(1.8),
  showPinyin: z.boolean(),
  dailyGoalMinutes: z.number().int().min(5).max(180),
  theme: z.enum(["light", "dark", "system"]),
  chineseFont: chineseFontSchema.default("noto-sans"),
});

export const hanziPathBackupSchema = z.object({
  app: z.literal("HanziPath"),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string().min(1),
  progress: userProgressSchema,
  settings: userSettingsSchema,
});

export function isSupportedSchemaVersion(version: number): boolean {
  return Number.isInteger(version) && version >= 1 && version <= CURRENT_SCHEMA_VERSION;
}
