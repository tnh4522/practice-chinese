import { ALL_LESSONS, ALL_VOCABULARY, getVocabularyByLessonId } from "@/data";
import type { TocflLevel } from "@/types";

export type SpeakingCategory = "vocabulary" | "dialogue" | "example";
export type SpeakingScope = "ALL" | TocflLevel | string;

export interface SpeakingPrompt {
  id: string;
  category: SpeakingCategory;
  lessonId: string;
  lessonTitle: string;
  level: TocflLevel;
  traditional: string;
  pinyin: string;
  vietnamese: string;
  speaker?: string;
  audioSrc?: string;
}

export interface CharMatchResult {
  char: string;
  status: "match" | "mismatch";
}

export interface PronunciationEvaluation {
  targetTraditional: string;
  recognizedRaw: string;
  recognizedTraditional: string;
  accuracy: number;
  matchedCount: number;
  totalCount: number;
  passed: boolean;
  feedbackLevel: "excellent" | "good" | "needs_practice";
  feedbackMessage: string;
  charResults: CharMatchResult[];
}

/**
 * Unambiguous Simplified -> Traditional map for display normalization and matching.
 */
const SIMPLIFIED_TO_TRADITIONAL: Record<string, string> = {
  万: "萬",
  与: "與",
  专: "專",
  业: "業",
  东: "東",
  丝: "絲",
  两: "兩",
  严: "嚴",
  丧: "喪",
  个: "個",
  丰: "豐",
  临: "臨",
  为: "為",
  丽: "麗",
  举: "舉",
  么: "麼",
  义: "義",
  乌: "烏",
  乐: "樂",
  乔: "喬",
  习: "習",
  乡: "鄉",
  书: "書",
  买: "買",
  乱: "亂",
  争: "爭",
  于: "於",
  亏: "虧",
  亚: "亞",
  产: "產",
  亲: "親",
  亿: "億",
  仅: "僅",
  从: "從",
  仓: "倉",
  仪: "儀",
  们: "們",
  价: "價",
  众: "眾",
  优: "優",
  会: "會",
  伟: "偉",
  传: "傳",
  伤: "傷",
  伦: "倫",
  伪: "偽",
  体: "體",
  余: "餘",
  侧: "側",
  侨: "僑",
  俩: "倆",
  储: "儲",
  儿: "兒",
  党: "黨",
  兰: "蘭",
  关: "關",
  兴: "興",
  养: "養",
  兼: "兼",
  兽: "獸",
  内: "內",
  册: "冊",
  写: "寫",
  军: "軍",
  农: "農",
  决: "決",
  况: "況",
  准: "準",
  凉: "涼",
  减: "減",
  凤: "鳳",
  凭: "憑",
  击: "擊",
  则: "則",
  刚: "剛",
  创: "創",
  删: "刪",
  别: "別",
  剑: "劍",
  剧: "劇",
  剩: "剩",
  剪: "剪",
  功: "功",
  务: "務",
  动: "動",
  努: "努",
  劳: "勞",
  势: "勢",
  勋: "勳",
  区: "區",
  医: "醫",
  华: "華",
  协: "協",
  单: "單",
  卖: "賣",
  卫: "衛",
  却: "卻",
  厂: "廠",
  压: "壓",
  厌: "厭",
  厕: "廁",
  县: "縣",
  参: "參",
  双: "雙",
  叔: "叔",
  变: "變",
  叙: "敘",
  号: "號",
  吗: "嗎",
  听: "聽",
  员: "員",
  周: "週",
  响: "響",
  哑: "啞",
  哪: "哪",
  问: "問",
  启: "啟",
  喷: "噴",
  团: "團",
  园: "園",
  围: "圍",
  国: "國",
  图: "圖",
  圆: "圓",
  场: "場",
  坏: "壞",
  坚: "堅",
  块: "塊",
  培: "培",
  报: "報",
  涂: "塗",
  声: "聲",
  处: "處",
  备: "備",
  够: "夠",
  头: "頭",
  夸: "誇",
  夹: "夾",
  夺: "奪",
  奋: "奮",
  奖: "獎",
  奥: "奧",
  妈: "媽",
  孙: "孫",
  学: "學",
  宁: "寧",
  宝: "寶",
  实: "實",
  宽: "寬",
  宾: "賓",
  对: "對",
  寻: "尋",
  导: "導",
  寿: "壽",
  将: "將",
  尔: "爾",
  尘: "塵",
  尝: "嘗",
  尴: "尷",
  尬: "尬",
  层: "層",
  属: "屬",
  岁: "歲",
  岛: "島",
  帅: "帥",
  师: "師",
  帐: "帳",
  带: "帶",
  帮: "幫",
  并: "並",
  广: "廣",
  庄: "莊",
  庆: "慶",
  庙: "廟",
  开: "開",
  异: "異",
  弃: "棄",
  张: "張",
  弥: "彌",
  弯: "彎",
  弹: "彈",
  强: "強",
  归: "歸",
  当: "當",
  录: "錄",
  德: "德",
  忆: "憶",
  态: "態",
  总: "總",
  恶: "惡",
  惊: "驚",
  懒: "懶",
  托: "托",
  承: "承",
  扰: "擾",
  择: "擇",
  挤: "擠",
  挥: "揮",
  换: "換",
  摆: "擺",
  敌: "敵",
  数: "數",
  断: "斷",
  无: "無",
  时: "時",
  晒: "曬",
  暂: "暫",
  术: "術",
  机: "機",
  杂: "雜",
  权: "權",
  条: "條",
  来: "來",
  杨: "楊",
  极: "極",
  构: "構",
  标: "標",
  样: "樣",
  桥: "橋",
  梦: "夢",
  检: "檢",
  楼: "樓",
  欢: "歡",
  欧: "歐",
  毕: "畢",
  气: "氣",
  汉: "漢",
  汤: "湯",
  没: "沒",
  浅: "淺",
  测: "測",
  济: "濟",
  渐: "漸",
  湾: "灣",
  满: "滿",
  灯: "燈",
  灵: "靈",
  点: "點",
  烂: "爛",
  烦: "煩",
  热: "熱",
  爱: "愛",
  爷: "爺",
  独: "獨",
  猫: "貓",
  猪: "豬",
  现: "現",
  电: "電",
  画: "畫",
  畅: "暢",
  疗: "療",
  瘦: "瘦",
  皱: "皺",
  盘: "盤",
  确: "確",
  磁: "磁",
  礼: "禮",
  离: "離",
  种: "種",
  积: "積",
  称: "稱",
  税: "稅",
  稳: "穩",
  穷: "窮",
  竞: "競",
  笔: "筆",
  简: "簡",
  算: "算",
  类: "類",
  糊: "糊",
  紧: "緊",
  红: "紅",
  约: "約",
  级: "級",
  纪: "紀",
  纯: "純",
  纳: "納",
  纸: "紙",
  纷: "紛",
  纽: "紐",
  线: "線",
  练: "練",
  组: "組",
  细: "細",
  终: "終",
  绍: "紹",
  经: "經",
  结: "結",
  给: "給",
  统: "統",
  继: "繼",
  续: "續",
  维: "維",
  绿: "綠",
  编: "編",
  网: "網",
  罗: "羅",
  罚: "罰",
  联: "聯",
  聪: "聰",
  肠: "腸",
  胜: "勝",
  脚: "腳",
  脸: "臉",
  苏: "蘇",
  苹: "蘋",
  药: "藥",
  蓝: "藍",
  虽: "雖",
  虫: "蟲",
  补: "補",
  装: "裝",
  裤: "褲",
  见: "見",
  观: "觀",
  规: "規",
  视: "視",
  觉: "覺",
  计: "計",
  订: "訂",
  认: "認",
  讨: "討",
  让: "讓",
  记: "記",
  讲: "講",
  许: "許",
  论: "論",
  设: "設",
  访: "訪",
  证: "證",
  评: "評",
  识: "識",
  诉: "訴",
  词: "詞",
  试: "試",
  诗: "詩",
  话: "話",
  该: "該",
  详: "詳",
  语: "語",
  误: "誤",
  说: "說",
  请: "請",
  读: "讀",
  课: "課",
  谁: "誰",
  调: "調",
  谈: "談",
  谢: "謝",
  谨: "謹",
  贝: "貝",
  负: "負",
  财: "財",
  责: "責",
  质: "質",
  购: "購",
  贴: "貼",
  贵: "貴",
  费: "費",
  贺: "賀",
  资: "資",
  赢: "贏",
  赶: "趕",
  跃: "躍",
  车: "車",
  轨: "軌",
  轻: "輕",
  较: "較",
  载: "載",
  输: "輸",
  辞: "辭",
  办: "辦",
  边: "邊",
  达: "達",
  运: "運",
  还: "還",
  这: "這",
  进: "進",
  远: "遠",
  连: "連",
  迟: "遲",
  适: "適",
  选: "選",
  邮: "郵",
  邻: "鄰",
  酱: "醬",
  针: "針",
  钢: "鋼",
  钱: "錢",
  铁: "鐵",
  银: "銀",
  错: "錯",
  锅: "鍋",
  长: "長",
  门: "門",
  闪: "閃",
  闭: "閉",
  间: "間",
  闻: "聞",
  阳: "陽",
  阴: "陰",
  际: "際",
  陆: "陸",
  陈: "陳",
  随: "隨",
  难: "難",
  需: "需",
  静: "靜",
  顶: "頂",
  顺: "順",
  须: "須",
  预: "預",
  领: "領",
  题: "題",
  颜: "顏",
  风: "風",
  飞: "飛",
  饭: "飯",
  饮: "飲",
  饺: "餃",
  饼: "餅",
  馆: "館",
  马: "馬",
  骑: "騎",
  骗: "騙",
  鱼: "魚",
  鲜: "鮮",
  鸡: "雞",
  鸭: "鴨",
  麦: "麥",
  黄: "黃",
  齐: "齊",
  龙: "龍",
  咸: "鹹",
  龄: "齡",
};

/**
 * Context-dependent Simplified -> Traditional variants (e.g. 面 -> 面 or 麵, 台 -> 台 or 臺)
 * used during character equivalence comparison so valid readings are not penalized.
 */
const SIMPLIFIED_VARIANT_EQUIVALENTS: Record<string, string[]> = {
  台: ["台", "臺"],
  臺: ["臺", "台"],
  面: ["面", "麵"],
  麵: ["麵", "面"],
  里: ["里", "裡"],
  裡: ["裡", "里"],
  后: ["后", "後"],
  後: ["後", "后"],
  发: ["发", "發", "髮"],
  發: ["發", "发"],
  髮: ["髮", "发"],
  干: ["干", "乾"],
  乾: ["乾", "干"],
  系: ["系", "係"],
  係: ["係", "系"],
  只: ["只", "隻"],
  隻: ["隻", "只"],
  复: ["复", "複", "復"],
  複: ["複", "复"],
  復: ["復", "复"],
  历: ["歷", "曆"],
  歷: ["歷", "历"],
  曆: ["曆", "历"],
  钟: ["鐘", "鍾"],
  鐘: ["鐘", "钟"],
  游: ["游", "遊"],
  遊: ["遊", "游"],
  制: ["制", "製"],
  製: ["製", "制"],
  表: ["表", "錶"],
  錶: ["錶", "表"],
  松: ["松", "鬆"],
  鬆: ["鬆", "松"],
  脏: ["髒", "臟"],
  髒: ["髒", "脏"],
  臟: ["臟", "脏"],
  几: ["几", "幾"],
  幾: ["幾", "几"],
  采: ["采", "採"],
  採: ["採", "采"],
  尽: ["盡", "儘"],
  盡: ["盡", "尽"],
  划: ["划", "劃"],
  劃: ["劃", "划"],
  伙: ["伙", "夥"],
  夥: ["夥", "伙"],
  云: ["云", "雲"],
  雲: ["雲", "云"],
};

const STRIP_PUNCTUATION_REGEX =
  /[\s,，.。?？!！、:：;；"'“”‘’「」『』()（）【】\[\]—\-·…~～《》<>]/g;

export function normalizeToTraditional(text: string): string {
  let result = "";
  for (const ch of text) {
    result += SIMPLIFIED_TO_TRADITIONAL[ch] ?? ch;
  }
  return result;
}

export function stripChinesePunctuation(text: string): string {
  return text.replace(STRIP_PUNCTUATION_REGEX, "").trim();
}

export function areChineseCharsEquivalent(a: string, b: string): boolean {
  if (a === b) return true;
  const normA = SIMPLIFIED_TO_TRADITIONAL[a] ?? a;
  const normB = SIMPLIFIED_TO_TRADITIONAL[b] ?? b;
  if (normA === normB) return true;

  const variantsA = SIMPLIFIED_VARIANT_EQUIVALENTS[a];
  if (variantsA && variantsA.includes(b)) return true;

  const variantsB = SIMPLIFIED_VARIANT_EQUIVALENTS[b];
  if (variantsB && variantsB.includes(a)) return true;

  return false;
}

/**
 * Aligns target characters against recognized characters using LCS so missed
 * or extra characters do not cascade into false mismatches on later words.
 */
export function evaluateSpokenReading(
  targetTraditional: string,
  recognizedRaw: string
): PronunciationEvaluation {
  const recognizedNormalizedFull = normalizeToTraditional(recognizedRaw.trim());
  const targetClean = stripChinesePunctuation(targetTraditional);
  const recognizedClean = stripChinesePunctuation(recognizedNormalizedFull);

  const targetChars = Array.from(targetClean);
  const recognizedChars = Array.from(recognizedClean);

  const n = targetChars.length;
  const m = recognizedChars.length;

  if (n === 0) {
    return {
      targetTraditional,
      recognizedRaw,
      recognizedTraditional: recognizedNormalizedFull,
      accuracy: 0,
      matchedCount: 0,
      totalCount: 0,
      passed: false,
      feedbackLevel: "needs_practice",
      feedbackMessage: "Không có nội dung mẫu để đối chiếu.",
      charResults: [],
    };
  }

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array<number>(m + 1).fill(0)
  );

  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      if (areChineseCharsEquivalent(targetChars[i - 1], recognizedChars[j - 1])) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matchedIndices = new Set<number>();
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (areChineseCharsEquivalent(targetChars[i - 1], recognizedChars[j - 1])) {
      matchedIndices.add(i - 1);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }

  const charResults: CharMatchResult[] = targetChars.map((ch, idx) => ({
    char: ch,
    status: matchedIndices.has(idx) ? "match" : "mismatch",
  }));

  const matchedCount = matchedIndices.size;
  const accuracy = Math.round((matchedCount / n) * 100);
  const passed = accuracy >= 70;

  let feedbackLevel: PronunciationEvaluation["feedbackLevel"] = "needs_practice";
  let feedbackMessage =
    "Thử nghe lại audio mẫu rồi đọc chậm, rõ thanh điệu hơn nhé.";
  if (accuracy >= 90) {
    feedbackLevel = "excellent";
    feedbackMessage = "Xuất sắc! Phát âm của bạn được nhận diện rất rõ ràng.";
  } else if (accuracy >= 70) {
    feedbackLevel = "good";
    feedbackMessage =
      "Tốt lắm! Bạn đã đọc đúng phần lớn câu, chú ý các chữ đánh dấu đỏ.";
  } else if (recognizedClean.length === 0) {
    feedbackMessage =
      "Chưa nghe rõ giọng nói tiếng Trung. Hãy thử nói gần micro hơn hoặc giữ nút thu lâu hơn một chút.";
  }

  return {
    targetTraditional,
    recognizedRaw,
    recognizedTraditional: recognizedNormalizedFull,
    accuracy,
    matchedCount,
    totalCount: n,
    passed,
    feedbackLevel,
    feedbackMessage,
    charResults,
  };
}

/**
 * Extracts speaking practice prompts from the curriculum filtered by scope & category.
 */
export function getSpeakingPrompts(
  scope: SpeakingScope,
  category: SpeakingCategory
): SpeakingPrompt[] {
  const lessons =
    scope === "ALL"
      ? ALL_LESSONS
      : scope === "A1" || scope === "A2"
        ? ALL_LESSONS.filter((lesson) => lesson.level === scope)
        : ALL_LESSONS.filter((lesson) => lesson.id === scope);

  const prompts: SpeakingPrompt[] = [];

  if (category === "dialogue") {
    for (const lesson of lessons) {
      for (const dialogue of lesson.dialogues ?? []) {
        dialogue.lines.forEach((line, idx) => {
          prompts.push({
            id: `${dialogue.id}-line-${idx + 1}`,
            category: "dialogue",
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            level: lesson.level,
            traditional: line.traditional,
            pinyin: line.pinyin,
            vietnamese: line.vietnamese,
            speaker: line.speaker,
            audioSrc: dialogue.audioSrc,
          });
        });
      }
    }
    return prompts;
  }

  const seenIds = new Set<string>();
  for (const lesson of lessons) {
    const lessonVocab = getVocabularyByLessonId(lesson.id);
    for (const vocab of lessonVocab) {
      if (category === "vocabulary") {
        if (seenIds.has(vocab.id)) continue;
        seenIds.add(vocab.id);
        prompts.push({
          id: `vocab-${vocab.id}`,
          category: "vocabulary",
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          level: lesson.level,
          traditional: vocab.traditional,
          pinyin: vocab.pinyin,
          vietnamese: vocab.vietnamese,
          audioSrc: vocab.audioSrc,
        });
      } else {
        vocab.examples.forEach((ex, idx) => {
          const id = `ex-${vocab.id}-${idx + 1}`;
          if (seenIds.has(id)) return;
          seenIds.add(id);
          prompts.push({
            id,
            category: "example",
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            level: lesson.level,
            traditional: ex.traditional,
            pinyin: ex.pinyin,
            vietnamese: ex.vietnamese,
            audioSrc: ex.audioSrc,
          });
        });
      }
    }
  }

  if (prompts.length === 0 && category === "vocabulary") {
    return ALL_VOCABULARY.slice(0, 20).map((vocab) => ({
      id: `vocab-${vocab.id}`,
      category: "vocabulary",
      lessonId: "dd1-lesson-01",
      lessonTitle: "Bài 1: Hoan nghênh bạn đến Đài Loan!",
      level: vocab.level,
      traditional: vocab.traditional,
      pinyin: vocab.pinyin,
      vietnamese: vocab.vietnamese,
      audioSrc: vocab.audioSrc,
    }));
  }

  return prompts;
}
