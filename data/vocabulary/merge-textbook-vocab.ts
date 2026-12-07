import type {
  AudioTrackContent,
  Lesson,
  PartOfSpeech,
  VocabularyExample,
  VocabularyItem,
} from "@/types";

function normalizeTraditionalKey(raw: string): string {
  return raw.trim().replace(/臺/g, "台").replace(/姊/g, "姐");
}

function mapVietnamesePartOfSpeech(raw?: string): PartOfSpeech {
  const normalized = (raw ?? "").toLowerCase();
  if (normalized.includes("lượng từ")) return "measure_word";
  if (normalized.includes("đại từ")) return "pronoun";
  if (normalized.includes("trợ từ")) return "particle";
  if (normalized.includes("phó từ")) return "adverb";
  if (normalized.includes("tính từ")) return "adjective";
  if (normalized.includes("động từ")) return "verb";
  if (normalized.includes("danh từ")) return "noun";
  return "other";
}

function formatVietnameseMeaning(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function findExampleForWord(
  traditional: string,
  pinyin: string,
  vietnamese: string,
  lesson: Lesson,
  lessonTrackContents: AudioTrackContent[]
): VocabularyExample {
  if (lesson.dialogues) {
    for (const dialogue of lesson.dialogues) {
      for (const line of dialogue.lines) {
        if (line.traditional.includes(traditional)) {
          return {
            traditional: line.traditional,
            pinyin: line.pinyin,
            vietnamese: line.vietnamese,
            audioSrc: dialogue.audioSrc,
          };
        }
      }
    }
  }

  for (const content of lessonTrackContents) {
    if (!content.grammarGroups) continue;
    for (const group of content.grammarGroups) {
      for (const ex of group.examples) {
        if (ex.traditional.includes(traditional)) {
          return {
            traditional: ex.traditional,
            pinyin: ex.pinyin,
            vietnamese: ex.vietnamese,
          };
        }
      }
    }
  }

  return {
    traditional,
    pinyin,
    vietnamese: formatVietnameseMeaning(vietnamese),
  };
}

export function buildCompleteTextbookVocabulary(
  curatedVocabulary: VocabularyItem[],
  lessons: Lesson[],
  trackContents: AudioTrackContent[]
): VocabularyItem[] {
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const contentsByLesson = new Map<string, AudioTrackContent[]>();
  for (const content of trackContents) {
    const list = contentsByLesson.get(content.lessonId) ?? [];
    list.push(content);
    contentsByLesson.set(content.lessonId, list);
  }

  const seenTraditional = new Set<string>();
  const dedupedCurated: VocabularyItem[] = [];
  for (const item of curatedVocabulary) {
    const key = normalizeTraditionalKey(item.traditional);
    if (seenTraditional.has(key)) continue;
    seenTraditional.add(key);
    dedupedCurated.push(item);
  }

  const additions: VocabularyItem[] = [];

  for (const content of trackContents) {
    if (!content.vocabulary || content.vocabulary.length === 0) continue;
    const lesson = lessonById.get(content.lessonId);
    if (!lesson) continue;

    const lessonContents = contentsByLesson.get(lesson.id) ?? [];

    for (const entry of content.vocabulary) {
      const traditional = entry.traditional.trim();
      const traditionalKey = normalizeTraditionalKey(traditional);
      if (seenTraditional.has(traditionalKey)) continue;
      seenTraditional.add(traditionalKey);

      const example = findExampleForWord(
        traditional,
        entry.pinyin,
        entry.vietnamese,
        lesson,
        lessonContents
      );

      additions.push({
        id: `${content.trackId}-v${entry.number}`,
        traditional,
        pinyin: entry.pinyin.trim(),
        vietnamese: formatVietnameseMeaning(entry.vietnamese),
        partOfSpeech: mapVietnamesePartOfSpeech(entry.partOfSpeech),
        level: lesson.level,
        topicId: lesson.topicId,
        examples: [example],
        tags: [`bài ${lesson.order}`, "giáo trình đương đại 1"],
      });
    }
  }

  return [...dedupedCurated, ...additions];
}

export function enrichLessonsWithFullVocabulary(
  lessons: Lesson[],
  allVocabulary: VocabularyItem[]
): Lesson[] {
  const idsByTopic = new Map<string, string[]>();
  for (const vocab of allVocabulary) {
    const list = idsByTopic.get(vocab.topicId) ?? [];
    list.push(vocab.id);
    idsByTopic.set(vocab.topicId, list);
  }

  return lessons.map((lesson) => {
    const topicIds = idsByTopic.get(lesson.topicId) ?? [];
    const mergedIds = Array.from(new Set([...lesson.vocabularyIds, ...topicIds]));
    return {
      ...lesson,
      vocabularyIds: mergedIds,
    };
  });
}
