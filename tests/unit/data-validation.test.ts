import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALL_AUDIO_TRACK_CONTENTS,
  ALL_GRAMMAR,
  ALL_LESSONS,
  ALL_LESSON_EXERCISES,
  ALL_QUIZZES,
  ALL_TOPICS,
  ALL_VOCABULARY,
  getAudioTrackContent,
  getExerciseSetByLessonId,
  getGrammarById,
  getVocabularyById,
} from "@/data";
import { A1_VOCABULARY } from "@/data/vocabulary/a1";
import { A2_VOCABULARY } from "@/data/vocabulary/a2";
import { SLIDE_SUPPLEMENT_VOCABULARY } from "@/data/vocabulary/slide-supplements";
import {
  audioTrackContentSchema,
  grammarItemSchema,
  lessonExerciseSetSchema,
  lessonSchema,
  quizSchema,
  topicSchema,
  vocabularyItemSchema,
} from "@/lib/validators";

// Strictly Simplified-only characters whose Traditional forms are different
const TRUE_SIMPLIFIED_ONLY = Array.from(
  new Set([
    "学", "国", "语", "说", "请", "问", "谢", "没", "关", "系", "欢", "认", "识",
    "谁", "吗", "这", "个", "们", "师", "脑", "话", "机", "铁", "车", "饭",
    "买", "卖", "贵", "钱", "块", "点", "钟", "号", "气", "热", "听", "乐", "书",
    "视", "医", "药", "头", "觉", "准", "备", "飞", "护", "帮", "让", "给",
    "还", "虽", "为", "来", "较", "经", "过", "对", "见", "馆", "东", "场", "张",
    "课", "习", "练", "运", "动", "岁", "两", "电", "网", "邮", "银", "卫", "纸",
    "账", "鸡", "鱼", "虾", "饱", "饿", "阴", "风", "云", "船", "街", "楼", "间",
    "厅", "厨", "厕", "桌", "门", "灯", "笔", "词", "试", "题", "错",
    "读", "写", "讲", "谈", "爱", "记", "礼", "送", "借", "换", "丢",
    "坏", "进", "开", "闭", "骑", "烧", "兴", "难", "紧",
    "担", "满", "旧", "长", "宽", "轻", "远", "咸", "酸", "红", "黄",
    "蓝", "绿", "样", "类", "双", "条", "页", "篇", "声", "调", "画", "响", "节",
    "庆", "圣", "诞", "码", "时", "刚", "总", "许", "约", "该", "须", "愿", "够",
    "会", "简", "体", "繁", "湾", "面",
  ])
);

// Characters where Simplified happens to match another valid Traditional character (e.g. 面 in 裡面/外面/見面, 麵 is used for noodles)
const CONTEXT_ALLOWED_TRADITIONAL = new Set(["面"]);
const CHECKED_SIMPLIFIED = TRUE_SIMPLIFIED_ONLY.filter(
  (ch) => !CONTEXT_ALLOWED_TRADITIONAL.has(ch)
);

describe("Static Giáo Trình Đương Đại 1 Curriculum Validation", () => {
  it("validates all 15 topics, full textbook vocabulary, 30 grammar, 15 lessons, and 15 quizzes with Zod", () => {
    expect(ALL_TOPICS.length).toBe(15);
    expect(ALL_VOCABULARY.length).toBeGreaterThanOrEqual(500);
    expect(ALL_GRAMMAR.length).toBe(30);
    expect(ALL_LESSONS.length).toBe(15);
    expect(ALL_QUIZZES.length).toBe(15);

    for (const topic of ALL_TOPICS) {
      expect(() => topicSchema.parse(topic)).not.toThrow();
    }
    for (const vocab of ALL_VOCABULARY) {
      expect(() => vocabularyItemSchema.parse(vocab)).not.toThrow();
    }
    for (const grammar of ALL_GRAMMAR) {
      expect(() => grammarItemSchema.parse(grammar)).not.toThrow();
    }
    for (const lesson of ALL_LESSONS) {
      expect(() => lessonSchema.parse(lesson)).not.toThrow();
    }
    for (const quiz of ALL_QUIZZES) {
      expect(() => quizSchema.parse(quiz)).not.toThrow();
    }
    expect(ALL_AUDIO_TRACK_CONTENTS.length).toBe(110);
    for (const content of ALL_AUDIO_TRACK_CONTENTS) {
      expect(() => audioTrackContentSchema.parse(content)).not.toThrow();
    }
  });

  it("ensures unique IDs and zero dangling lesson/quiz/audio references", () => {
    const vocabIds = new Set(ALL_VOCABULARY.map((v) => v.id));
    expect(vocabIds.size).toBe(ALL_VOCABULARY.length);

    const grammarIds = new Set(ALL_GRAMMAR.map((g) => g.id));
    expect(grammarIds.size).toBe(ALL_GRAMMAR.length);

    const lessonIds = new Set(ALL_LESSONS.map((l) => l.id));
    expect(lessonIds.size).toBe(ALL_LESSONS.length);

    for (const lesson of ALL_LESSONS) {
      for (const vid of lesson.vocabularyIds) {
        expect(getVocabularyById(vid)).toBeDefined();
      }
      for (const gid of lesson.grammarIds) {
        expect(getGrammarById(gid)).toBeDefined();
      }
      for (const track of lesson.audioTracks ?? []) {
        expect(track.src).toContain("/Giáo Trình Đương Đại 1/3. File nghe SGK 1/");
        expect(track.src).not.toContain("00.mp3");
        expect(track.src).not.toContain("SBT");
        const filePath = path.join(process.cwd(), "public", track.src);
        expect(fs.existsSync(filePath)).toBe(true);

        const hasDialogue = (lesson.dialogues ?? []).some(
          (d) => d.audioSrc === track.src
        );
        const content = getAudioTrackContent(track.id);
        expect(hasDialogue || Boolean(content)).toBe(true);
        if (content) {
          expect(content.lessonId).toBe(lesson.id);
        }
      }
      for (const dlg of lesson.dialogues ?? []) {
        if (dlg.audioSrc) {
          const filePath = path.join(process.cwd(), "public", dlg.audioSrc);
          expect(fs.existsSync(filePath)).toBe(true);
        }
      }
    }

    // Verify all 140 SGK lesson MP3 files (01-01..15-11, excluding 00.mp3) are mapped
    const sgkDir = path.join(
      process.cwd(),
      "public",
      "Giáo Trình Đương Đại 1",
      "3. File nghe SGK 1"
    );
    const sgkMp3Files = fs
      .readdirSync(sgkDir)
      .filter((name) => name.endsWith(".mp3") && name !== "00.mp3")
      .sort();
    const referencedSrcs = new Set(
      ALL_LESSONS.flatMap((lesson) =>
        (lesson.audioTracks ?? []).map((track) => path.basename(track.src))
      )
    );
    expect(sgkMp3Files.length).toBe(140);
    expect(referencedSrcs.size).toBe(140);
    for (const file of sgkMp3Files) {
      expect(referencedSrcs.has(file)).toBe(true);
    }

    for (const quiz of ALL_QUIZZES) {
      expect(lessonIds.has(quiz.lessonId)).toBe(true);
      for (const q of quiz.questions) {
        if (q.vocabularyId) {
          expect(vocabIds.has(q.vocabularyId)).toBe(true);
        }
      }
    }

    // Validate all 15 lesson exercise sets (5 parts = 33 questions per lesson)
    expect(ALL_LESSON_EXERCISES.length).toBe(ALL_LESSONS.length);
    for (const lesson of ALL_LESSONS) {
      const exSet = getExerciseSetByLessonId(lesson.id);
      expect(exSet).toBeDefined();
    }
    for (const exSet of ALL_LESSON_EXERCISES) {
      expect(lessonExerciseSetSchema.parse(exSet)).toBeTruthy();
      expect(lessonIds.has(exSet.lessonId)).toBe(true);
      expect(exSet.part1WritePinyin.length).toBe(5);
      expect(exSet.part1ChooseHanzi.length).toBe(5);
      expect(exSet.part2FillBlank.length).toBe(5);
      expect(exSet.part3SentenceOrder.length).toBe(5);
      expect(exSet.part4ViToZh.length).toBe(5);
      expect(exSet.part4ZhToVi.length).toBe(5);
      expect(exSet.part5Questions.length).toBe(3);
    }
  });

  it("contains zero Simplified-only Chinese characters in learning content", () => {
    const texts: string[] = [];
    for (const v of ALL_VOCABULARY) {
      texts.push(v.traditional, ...v.examples.map((e) => e.traditional));
    }
    for (const g of ALL_GRAMMAR) {
      texts.push(g.pattern, ...g.examples.map((e) => e.traditional));
    }
    for (const qz of ALL_QUIZZES) {
      for (const q of qz.questions) {
        texts.push(q.prompt, q.promptSpeechText ?? "", q.correctAnswer);
        for (const opt of q.options ?? []) {
          texts.push(opt.label);
        }
      }
    }

    for (const lesson of ALL_LESSONS) {
      texts.push(lesson.traditionalTitle);
      for (const dlg of lesson.dialogues ?? []) {
        texts.push(dlg.title, ...dlg.lines.map((line) => line.traditional));
      }
    }
    for (const content of ALL_AUDIO_TRACK_CONTENTS) {
      texts.push(content.title, content.summary ?? "");
      for (const entry of content.vocabulary ?? []) {
        texts.push(entry.traditional);
      }
      for (const group of content.grammarGroups ?? []) {
        texts.push(
          group.heading ?? "",
          ...group.examples.map((example) => example.traditional)
        );
      }
    }

    for (const exSet of ALL_LESSON_EXERCISES) {
      texts.push(exSet.traditionalTitle, exSet.part5Passage.plainTraditional);
      for (const q of exSet.part1WritePinyin) {
        texts.push(q.traditional, q.explanation);
      }
      for (const q of exSet.part1ChooseHanzi) {
        texts.push(q.explanation, ...q.options.map((o) => o.label));
      }
      for (const q of exSet.part2FillBlank) {
        texts.push(
          ...q.segmentsBefore.map((s) => s.text),
          ...q.segmentsAfter.map((s) => s.text),
          ...q.options.map((o) => o.label),
          q.explanation
        );
      }
      for (const q of exSet.part3SentenceOrder) {
        texts.push(
          q.correctSentence,
          ...(q.acceptedSentences ?? []),
          ...q.tokens.map((t) => t.text),
          q.explanation
        );
      }
      for (const q of exSet.part4ViToZh) {
        texts.push(q.correctChinese, ...(q.acceptedAnswers ?? []), q.explanation);
      }
      for (const q of exSet.part4ZhToVi) {
        texts.push(q.traditional, ...q.segments.map((s) => s.text));
      }
      for (const q of exSet.part5Questions) {
        texts.push(
          q.promptTraditional,
          ...q.options.map((o) => o.label),
          q.explanation
        );
      }
    }

    const joined = texts.join("\n");
    const foundSimplified = CHECKED_SIMPLIFIED.filter((ch) =>
      joined.includes(ch)
    );
    expect(foundSimplified).toEqual([]);
  });

  it("contains zero duplicate vocabulary entries across curated sources and ALL_VOCABULARY", () => {
    const normVariant = (s: string) =>
      s.trim().replace(/臺/g, "台").replace(/姊/g, "姐");

    const curated = [...A1_VOCABULARY, ...A2_VOCABULARY, ...SLIDE_SUPPLEMENT_VOCABULARY];
    const curatedTradKeys = curated.map((v) => normVariant(v.traditional));
    expect(new Set(curatedTradKeys).size).toBe(curated.length);

    const allIds = ALL_VOCABULARY.map((v) => v.id);
    expect(new Set(allIds).size).toBe(ALL_VOCABULARY.length);

    const allTradKeys = ALL_VOCABULARY.map((v) => normVariant(v.traditional));
    expect(new Set(allTradKeys).size).toBe(ALL_VOCABULARY.length);

    for (const lesson of ALL_LESSONS) {
      expect(new Set(lesson.vocabularyIds).size).toBe(lesson.vocabularyIds.length);
    }
  });
});
