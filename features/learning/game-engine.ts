import { ALL_VOCABULARY, getVocabularyByLessonId } from "@/data";
import { toLocalDateKey } from "@/lib/date";
import type {
  GameBestRecord,
  GameModeKey,
  GameOption,
  GameQuestion,
  GameScope,
  PairMatchCard,
  SprintDirection,
  UserProgress,
  VocabularyItem,
} from "@/types";

export function shuffleItems<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getVocabularyPool(scope: GameScope): VocabularyItem[] {
  if (scope === "ALL") return ALL_VOCABULARY;
  if (scope === "A1" || scope === "A2") {
    return ALL_VOCABULARY.filter((item) => item.level === scope);
  }
  const lessonVocab = getVocabularyByLessonId(scope);
  return lessonVocab.length > 0 ? lessonVocab : ALL_VOCABULARY;
}

function pickDistractors(
  target: VocabularyItem,
  pool: VocabularyItem[],
  count = 3
): VocabularyItem[] {
  const searchPool = pool.length >= count + 1 ? pool : ALL_VOCABULARY;
  const candidates = searchPool.filter(
    (item) =>
      item.id !== target.id &&
      item.traditional !== target.traditional &&
      item.vietnamese !== target.vietnamese
  );

  const samePosOrLevel = shuffleItems(
    candidates.filter(
      (item) =>
        item.partOfSpeech === target.partOfSpeech || item.level === target.level
    )
  );
  const others = shuffleItems(
    candidates.filter(
      (item) =>
        item.partOfSpeech !== target.partOfSpeech && item.level !== target.level
    )
  );

  const chosen: VocabularyItem[] = [];
  const seenLabels = new Set<string>([target.traditional, target.vietnamese]);

  for (const candidate of [...samePosOrLevel, ...others]) {
    if (chosen.length >= count) break;
    if (
      seenLabels.has(candidate.traditional) ||
      seenLabels.has(candidate.vietnamese)
    ) {
      continue;
    }
    seenLabels.add(candidate.traditional);
    seenLabels.add(candidate.vietnamese);
    chosen.push(candidate);
  }

  return chosen;
}

function buildOption(
  item: VocabularyItem,
  mode: Exclude<SprintDirection, "mixed">
): GameOption {
  if (mode === "zh-to-vi") {
    return {
      id: item.id,
      label: item.vietnamese,
      isHanzi: false,
    };
  }
  if (mode === "zh-to-pinyin") {
    return {
      id: item.id,
      label: item.pinyin,
      isHanzi: false,
    };
  }
  return {
    id: item.id,
    label: item.traditional,
    subLabel: item.pinyin,
    isHanzi: true,
  };
}

export function generateSpeedSprintQuestions(
  pool: VocabularyItem[],
  count = 20,
  direction: SprintDirection = "mixed"
): GameQuestion[] {
  const sourcePool = pool.length > 0 ? pool : ALL_VOCABULARY;
  const selected: VocabularyItem[] = [];
  while (selected.length < count) {
    selected.push(...shuffleItems(sourcePool));
  }

  const directions: Exclude<SprintDirection, "mixed">[] = [
    "zh-to-vi",
    "vi-to-zh",
    "zh-to-pinyin",
  ];

  return selected.slice(0, count).map((target, index) => {
    const resolvedDir =
      direction === "mixed" ? directions[index % directions.length] : direction;
    const distractors = pickDistractors(target, sourcePool, 3);
    const options = shuffleItems([target, ...distractors]).map((item) =>
      buildOption(item, resolvedDir)
    );

    const promptIsHanzi = resolvedDir !== "vi-to-zh";
    return {
      id: `sprint-${index}-${target.id}`,
      vocabularyId: target.id,
      prompt: promptIsHanzi ? target.traditional : target.vietnamese,
      promptSubLabel:
        resolvedDir === "zh-to-vi" ? target.pinyin : undefined,
      promptIsHanzi,
      speechText: target.traditional,
      promptAudioSrc: target.audioSrc,
      meaningVi: target.vietnamese,
      pinyin: target.pinyin,
      traditional: target.traditional,
      options,
      correctOptionId: target.id,
    };
  });
}

export function generateHanziMeaningQuestions(
  pool: VocabularyItem[],
  count = 30
): GameQuestion[] {
  const sourcePool = pool.length > 0 ? pool : ALL_VOCABULARY;
  const selected: VocabularyItem[] = [];
  while (selected.length < count) {
    selected.push(...shuffleItems(sourcePool));
  }

  return selected.slice(0, count).map((target, index) => {
    const distractors = pickDistractors(target, sourcePool, 3);
    const options = shuffleItems([target, ...distractors]).map((item) =>
      buildOption(item, "zh-to-vi")
    );

    return {
      id: `hanzi-meaning-${index}-${target.id}`,
      vocabularyId: target.id,
      prompt: target.traditional,
      promptSubLabel: undefined,
      promptIsHanzi: true,
      speechText: target.traditional,
      promptAudioSrc: target.audioSrc,
      meaningVi: target.vietnamese,
      pinyin: target.pinyin,
      traditional: target.traditional,
      options,
      correctOptionId: target.id,
    };
  });
}

export function generateAudioDashQuestions(
  pool: VocabularyItem[],
  count = 10
): GameQuestion[] {
  const sourcePool = pool.length > 0 ? pool : ALL_VOCABULARY;
  const selected = shuffleItems(sourcePool).slice(
    0,
    Math.min(count, sourcePool.length)
  );

  return selected.map((target, index) => {
    const distractors = pickDistractors(target, sourcePool, 3);
    const options: GameOption[] = shuffleItems([target, ...distractors]).map(
      (item) => ({
        id: item.id,
        label: item.traditional,
        subLabel: item.pinyin,
        isHanzi: true,
      })
    );

    return {
      id: `audio-${index}-${target.id}`,
      vocabularyId: target.id,
      prompt: "Nghe phát âm và chọn chữ Phồn thể đúng",
      promptIsHanzi: false,
      speechText: target.traditional,
      promptAudioSrc: target.audioSrc,
      meaningVi: target.vietnamese,
      pinyin: target.pinyin,
      traditional: target.traditional,
      options,
      correctOptionId: target.id,
    };
  });
}

export function generatePairMatchBoard(
  pool: VocabularyItem[],
  pairCount = 6,
  pairType: "hanzi-vi" | "hanzi-pinyin" = "hanzi-vi"
): PairMatchCard[] {
  const sourcePool = pool.length >= pairCount ? pool : ALL_VOCABULARY;
  const chosen = shuffleItems(sourcePool).slice(0, pairCount);

  const cards: PairMatchCard[] = [];
  for (const item of chosen) {
    cards.push({
      id: `hanzi-${item.id}`,
      pairId: item.id,
      vocabularyId: item.id,
      text: item.traditional,
      subText: pairType === "hanzi-vi" ? item.pinyin : undefined,
      kind: "hanzi",
      speechText: item.traditional,
      audioSrc: item.audioSrc,
    });

    cards.push({
      id: `meaning-${item.id}`,
      pairId: item.id,
      vocabularyId: item.id,
      text: pairType === "hanzi-pinyin" ? item.pinyin : item.vietnamese,
      kind: "meaning",
      speechText: item.traditional,
      audioSrc: item.audioSrc,
    });
  }

  return shuffleItems(cards);
}

export function calculateComboMultiplier(combo: number): number {
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

export function calculatePointsForAnswer(
  isCorrect: boolean,
  currentCombo: number,
  basePoints = 100
): { points: number; nextCombo: number; multiplier: number } {
  if (!isCorrect) {
    return { points: 0, nextCombo: 0, multiplier: 1 };
  }
  const nextCombo = currentCombo + 1;
  const multiplier = calculateComboMultiplier(nextCombo);
  return {
    points: basePoints * multiplier,
    nextCombo,
    multiplier,
  };
}

export function recordGameResult(
  progress: UserProgress,
  mode: GameModeKey,
  params: {
    score: number;
    maxCombo: number;
    durationSeconds: number;
    reviewedCount: number;
    completedRound?: boolean;
  },
  now = new Date()
): UserProgress {
  const nowIso = now.toISOString();
  const prevRecord = progress.gameStats?.[mode];
  const safeDuration = Math.max(1, Math.round(params.durationSeconds));

  let bestTimeSeconds = prevRecord?.bestTimeSeconds;
  if (params.completedRound) {
    bestTimeSeconds =
      bestTimeSeconds !== undefined
        ? Math.min(bestTimeSeconds, safeDuration)
        : safeDuration;
  }

  const nextRecord: GameBestRecord = {
    bestScore: Math.max(prevRecord?.bestScore ?? 0, params.score),
    maxCombo: Math.max(prevRecord?.maxCombo ?? 0, params.maxCombo),
    ...(bestTimeSeconds !== undefined ? { bestTimeSeconds } : {}),
    gamesPlayed: (prevRecord?.gamesPlayed ?? 0) + 1,
    lastPlayedAt: nowIso,
  };

  const session = {
    id: `session-game-${mode}-${now.getTime()}`,
    date: toLocalDateKey(now),
    durationSeconds: safeDuration,
    learnedCount: 0,
    reviewedCount: params.reviewedCount,
    activityType: "quiz" as const,
  };

  return {
    ...progress,
    gameStats: {
      ...(progress.gameStats ?? {}),
      [mode]: nextRecord,
    },
    sessions: [session, ...progress.sessions].slice(0, 100),
    totalStudySeconds: progress.totalStudySeconds + safeDuration,
    updatedAt: nowIso,
  };
}
