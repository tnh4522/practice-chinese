import type { GrammarItem } from "@/types";

export const A1_GRAMMAR: GrammarItem[] = [
  {
    id: "dd1-gram-01",
    title: "Bài 1 · Câu hỏi với 嗎 (ma) và câu hỏi chính phản V-不-V",
    level: "A1",
    pattern: "Câu trần thuật + 嗎？ · Chủ ngữ + Động từ + 不 + Động từ⋯⋯？",
    explanation:
      "Trong Bài 1 Đương Đại 1, có hai cách đặt câu hỏi Có/Không phổ biến: đặt trợ từ 「嗎」 ở cuối câu khẳng định, hoặc lặp lại động từ/tính từ theo dạng khẳng định + 「不」 + khẳng định (A-not-A).",
    examples: [
      {
        traditional: "請問你是陳月美小姐嗎？",
        pinyin: "qǐngwèn nǐ shì Chén Yuèměi xiǎojiě ma?",
        vietnamese: "Xin hỏi bạn có phải là cô Trần Nguyệt Mỹ không?",
      },
      {
        traditional: "你喜不喜歡臺灣？",
        pinyin: "nǐ xǐ bu xǐhuan Táiwān?",
        vietnamese: "Bạn có thích Đài Loan không?",
      },
    ],
    notes: [
      "Không dùng 「嗎」 khi trong câu đã dùng dạng chính phản A-not-A (không nói *「你喝不喝茶嗎？」).",
      "Với động từ hai âm tiết như 喜歡, dạng chính phản thường là 「喜不喜歡」.",
    ],
    lessonIds: ["dd1-lesson-01"],
  },
  {
    id: "dd1-gram-02",
    title: "Bài 1 · Phó từ mức độ 很 (hěn) và câu hỏi tỉnh lược với 呢 (ne)",
    level: "A1",
    pattern: "Chủ ngữ + 很 + Tính từ · A⋯⋯，B 呢？",
    explanation:
      "Trước tính từ vị ngữ thường dùng 「很」 để câu tự nhiên (mang tính nối kết hơn là nhấn mạnh 'rất'). Trợ từ 「呢」 dùng ở cuối câu để hỏi ngược lại dựa trên ngữ cảnh vừa nói ('Còn ... thì sao?').",
    examples: [
      {
        traditional: "烏龍茶很好喝。",
        pinyin: "Wūlóng chá hěn hǎohē.",
        vietnamese: "Trà Ô Long rất ngon.",
      },
      {
        traditional: "我們喜歡喝咖啡，你們呢？",
        pinyin: "wǒmen xǐhuan hē kāfēi, nǐmen ne?",
        vietnamese: "Chúng tôi thích uống cà phê, còn các bạn thì sao?",
      },
    ],
    notes: [
      "Không dùng 「是」 nối trực tiếp với tính từ (tránh nói *「茶是很好喝」).",
    ],
    lessonIds: ["dd1-lesson-01"],
  },
  {
    id: "dd1-gram-03",
    title: "Bài 2 · Trợ từ sở hữu/định ngữ 的 (de) và phó từ 都 (dōu)",
    level: "A1",
    pattern: "Định ngữ + 的 + Danh từ · Chủ ngữ số nhiều + 都 + Vị ngữ",
    explanation:
      "「的」 biểu thị quan hệ sở hữu ('của') hoặc nối định ngữ miêu tả với danh từ trung tâm (có thể lược bỏ trước danh từ người thân như 我媽媽). 「都」 nghĩa là 'đều', luôn đứng trước động từ hoặc tính từ.",
    examples: [
      {
        traditional: "你們家的房子很漂亮。",
        pinyin: "nǐmen jiā de fángzi hěn piàoliang.",
        vietnamese: "Căn nhà của gia đình bạn rất đẹp.",
      },
      {
        traditional: "我家人都很喜歡照相。",
        pinyin: "wǒ jiārén dōu hěn xǐhuan zhàoxiàng.",
        vietnamese: "Người nhà tôi đều rất thích chụp ảnh.",
      },
    ],
    notes: [
      "「都」 luôn đứng trước vị ngữ, không đứng trước chủ ngữ.",
    ],
    lessonIds: ["dd1-lesson-02"],
  },
  {
    id: "dd1-gram-04",
    title: "Bài 2 · Sở hữu với 有 / 沒有 và lượng từ 個 (gè), 張 (zhāng)",
    level: "A1",
    pattern: "Chủ ngữ + 有 / 沒有 + (Số từ + 個/張) + Danh từ",
    explanation:
      "「有」 chỉ sự sở hữu ('có'), phủ định luôn là 「沒有」. Lượng từ 「個」 dùng cho người/vật nói chung, còn 「張」 dùng cho vật phẳng như ảnh (照片), giấy, bàn.",
    examples: [
      {
        traditional: "你有沒有兄弟姊妹？",
        pinyin: "nǐ yǒu méiyǒu xiōngdì jiěmèi?",
        vietnamese: "Bạn có anh chị em không?",
      },
      {
        traditional: "陳小姐有五張照片。",
        pinyin: "Chén xiǎojiě yǒu wǔ zhāng zhàopiàn.",
        vietnamese: "Cô Trần có 5 tấm ảnh.",
      },
    ],
    notes: [
      "Tuyệt đối không dùng 「不有」; phủ định của 有 bắt buộc là 「沒有」.",
    ],
    lessonIds: ["dd1-lesson-02"],
  },
  {
    id: "dd1-gram-05",
    title: "Bài 3 · Vị trí từ chỉ thời gian và cấu trúc 去 + Động từ (đi làm gì)",
    level: "A1",
    pattern: "(Thời gian) + Chủ ngữ + (Thời gian) + 去 + Động từ + Tân ngữ",
    explanation:
      "Từ chỉ thời gian (明天, 週末, 今天晚上) đứng trước chủ ngữ hoặc ngay sau chủ ngữ, luôn đứng trước động từ. Cấu trúc 「去 + VP」 diễn tả đi đâu để làm việc gì.",
    examples: [
      {
        traditional: "明天是週末，我們去踢足球。",
        pinyin: "míngtiān shì zhōumò, wǒmen qù tī zúqiú.",
        vietnamese: "Ngày mai là cuối tuần, chúng ta đi đá bóng nhé.",
      },
      {
        traditional: "週末我常去游泳。",
        pinyin: "zhōumò wǒ cháng qù yóuyǒng.",
        vietnamese: "Cuối tuần tôi thường đi bơi.",
      },
    ],
    notes: [
      "Từ phủ định, động từ năng nguyện (想, 要) và phó từ (常, 也, 都) đặt trước 「去」.",
    ],
    lessonIds: ["dd1-lesson-03"],
  },
  {
    id: "dd1-gram-06",
    title: "Bài 3 · Trật tự phó từ 也 / 都 / 常 và trợ từ đề nghị 吧 (ba)",
    level: "A1",
    pattern: "Chủ ngữ + 也 + 都 + 常 + Động từ · Câu đề nghị + 吧！",
    explanation:
      "Khi kết hợp nhiều phó từ, thứ tự chuẩn là 「也」 → 「都」 → 「常」. Trợ từ 「吧」 ở cuối câu dùng để đưa ra lời rủ rê hoặc đề nghị nhẹ nhàng ('nhé, đi').",
    examples: [
      {
        traditional: "他們也都常看電影。",
        pinyin: "tāmen yě dōu cháng kàn diànyǐng.",
        vietnamese: "Họ cũng đều thường đi xem phim.",
      },
      {
        traditional: "好，我們去吃越南菜吧！",
        pinyin: "hǎo, wǒmen qù chī Yuènán cài ba!",
        vietnamese: "Được, chúng ta đi ăn món Việt Nam nhé!",
      },
    ],
    notes: [
      "「也」 luôn đứng trước 「都」 (nói 也都, không nói *都也).",
    ],
    lessonIds: ["dd1-lesson-03"],
  },
  {
    id: "dd1-gram-07",
    title: "Bài 4 · Lượng từ 塊, 杯, 支, 種 và giới từ giúp đỡ 幫 (bāng)",
    level: "A1",
    pattern: "Số từ + 塊 / 杯 / 支 / 種 + Danh từ · 請幫我 + Động từ",
    explanation:
      "Bài 4 giới thiệu các lượng từ mua sắm: 「塊」 (đồng tiền), 「杯」 (ly), 「支」 (chiếc điện thoại/bút), 「種」 (loại). 「幫 + Người + Động từ」 nghĩa là làm việc gì giúp ai đó.",
    examples: [
      {
        traditional: "請問這支手機多少錢？",
        pinyin: "qǐngwèn zhè zhī shǒujī duōshǎo qián?",
        vietnamese: "Xin hỏi chiếc điện thoại này bao nhiêu tiền?",
      },
      {
        traditional: "請幫我把包子微波一下。",
        pinyin: "qǐng bāng wǒ bǎ bāozi wéibō yíxià.",
        vietnamese: "Làm ơn hâm giúp tôi bánh bao bằng lò vi sóng.",
      },
    ],
    notes: [
      "Khi đã rõ danh từ chính, có thể dùng cụm 「⋯⋯的」 lược bỏ danh từ (vd: 我要新的，不要舊的).",
    ],
    lessonIds: ["dd1-lesson-04"],
  },
  {
    id: "dd1-gram-08",
    title: "Bài 4 · Cấu trúc 太⋯⋯了 (quá) và động từ năng nguyện 能 (néng)",
    level: "A1",
    pattern: "太 + Tính từ + 了 · Chủ ngữ + 能 / 不能 + Động từ",
    explanation:
      "「太 + Tính từ + 了」 biểu thị mức độ vượt quá mong muốn hoặc rất cao ('quá... rồi'). 「能」 chỉ khả năng khách quan hoặc điều kiện cho phép làm gì.",
    examples: [
      {
        traditional: "這支手機太貴了。",
        pinyin: "zhè zhī shǒujī tài guì le.",
        vietnamese: "Chiếc điện thoại này đắt quá rồi.",
      },
      {
        traditional: "新手機可以上網，舊的不能上網。",
        pinyin: "xīn shǒujī kěyǐ shàngwǎng, jiù de bù néng shàngwǎng.",
        vietnamese: "Điện thoại mới vào mạng được, cái cũ thì không vào được.",
      },
    ],
    notes: [
      "Khi khen ngợi bằng 太⋯⋯了 (như 太好了!) không mang nghĩa tiêu cực, nhưng với tính từ như 貴, 遠, 辣 thường mang nghĩa chê nhẹ.",
    ],
    lessonIds: ["dd1-lesson-04"],
  },
  {
    id: "dd1-gram-09",
    title: "Bài 5 · Diễn tả mức độ hơi không vừa ý với 有一點 (yǒuyìdiǎn)",
    level: "A1",
    pattern: "Chủ ngữ + 有一點 + Tính từ",
    explanation:
      "「有一點」 đứng TRƯỚC tính từ để diễn tả sự đánh giá hơi tiêu cực hoặc chưa hài lòng nhẹ ('hơi ... một chút').",
    examples: [
      {
        traditional: "菜很好吃，可是有一點辣。",
        pinyin: "cài hěn hǎochī, kěshì yǒuyìdiǎn là.",
        vietnamese: "Món ăn rất ngon, nhưng hơi cay một chút.",
      },
      {
        traditional: "這支手機有一點貴。",
        pinyin: "zhè zhī shǒujī yǒuyìdiǎn guì.",
        vietnamese: "Chiếc điện thoại này hơi đắt một chút.",
      },
    ],
    notes: [
      "Phân biệt với 「一點」 (đặt sau tính từ/động từ): 有一點貴 (đứng trước tính từ) vs 吃一點 (đứng sau động từ).",
    ],
    lessonIds: ["dd1-lesson-05"],
  },
  {
    id: "dd1-gram-10",
    title: "Bài 5 · Bổ ngữ trình độ 得 (de) và kỹ năng học được 會 (huì)",
    level: "A1",
    pattern: "Động từ + (Tân ngữ + Động từ) + 得 + (很 / 不) + Tính từ · 會 + Động từ",
    explanation:
      "「得」 đặt sau động từ để đánh giá mức độ/trình độ thực hiện hành động. Nếu động từ mang tân ngữ (như 做飯, 說中文), phải lặp lại động từ trước 「得」. 「會」 chỉ kỹ năng cần học mới biết.",
    examples: [
      {
        traditional: "你做飯做得怎麼樣？我做得不好。",
        pinyin: "nǐ zuòfàn zuò de zěnmeyàng? wǒ zuò de bù hǎo.",
        vietnamese: "Bạn nấu cơm thế nào? Tôi nấu không ngon.",
      },
      {
        traditional: "我還會做很好吃的甜點。",
        pinyin: "wǒ hái huì zuò hěn hǎochī de tiándiǎn.",
        vietnamese: "Tôi còn biết làm món tráng miệng rất ngon nữa.",
      },
    ],
    notes: [
      "Không nói *「我做飯得很好」; phải lặp động từ: 「我做飯做得很好」.",
    ],
    lessonIds: ["dd1-lesson-05"],
  },
  {
    id: "dd1-gram-11",
    title: "Bài 6 · Vị trí với 在 (zài) và câu tồn tại 有 (yǒu)",
    level: "A1",
    pattern: "A + 在 + B (phương hướng) · Địa điểm + 有 + Danh từ",
    explanation:
      "「在」 chỉ vị trí của chủ thể ('ở tại'). Khi muốn nói 'ở nơi nào đó có cái gì tồn tại', đặt Địa điểm ở đầu câu rồi dùng 「有」.",
    examples: [
      {
        traditional: "他們學校在花蓮的山上。",
        pinyin: "tāmen xuéxiào zài Huālián de shānshang.",
        vietnamese: "Trường của họ ở trên núi tại Hoa Liên.",
      },
      {
        traditional: "學校前面有海，後面有山。",
        pinyin: "xuéxiào qiánmiàn yǒu hǎi, hòumiàn yǒu shān.",
        vietnamese: "Phía trước trường có biển, phía sau có núi.",
      },
    ],
    notes: [
      "Không dùng 是 trong câu tồn tại kiểu tiếng Việt; dùng Địa điểm + 有 + Danh từ.",
    ],
    lessonIds: ["dd1-lesson-06"],
  },
  {
    id: "dd1-gram-12",
    title: "Bài 6 · Động từ lặp lại V(一)V và vị trí diễn ra hành động",
    level: "A1",
    pattern: "Chủ ngữ + 在 + Địa điểm + Động từ · Động từ + (一) + Động từ",
    explanation:
      "Cụm 「在 + Địa điểm」 diễn tả nơi diễn ra hành động luôn đứng TRƯỚC động từ chính. Lặp lại động từ (như 看看, 逛逛, 想想) làm câu nhẹ nhàng, mang ý 'thử / một chút'.",
    examples: [
      {
        traditional: "這裡的學生在學校外面買東西。",
        pinyin: "zhèlǐ de xuéshēng zài xuéxiào wàimiàn mǎi dōngxi.",
        vietnamese: "Sinh viên ở đây mua đồ ở bên ngoài trường.",
      },
      {
        traditional: "我們週末一起去看看吧。",
        pinyin: "wǒmen zhōumò yìqǐ qù kànkan ba.",
        vietnamese: "Cuối tuần chúng ta cùng đi xem thử nhé.",
      },
    ],
    notes: [
      "Tránh đặt địa điểm ở cuối câu như tiếng Việt (*買東西在外面).",
    ],
    lessonIds: ["dd1-lesson-06"],
  },
  {
    id: "dd1-gram-13",
    title: "Bài 7 · Thời gian + Địa điểm và cấu trúc 從⋯⋯到⋯⋯",
    level: "A1",
    pattern: "Thời gian + 在 + Địa điểm + Động từ · 從 + A + 到 + B",
    explanation:
      "Khi có cả Thời gian và Địa điểm, Thời gian luôn đứng trước Địa điểm và cả hai đứng trước động từ. 「從 A 到 B」 diễn tả khoảng thời gian hoặc quãng đường từ A đến B.",
    examples: [
      {
        traditional: "我九點二十分在大安KTV見面。",
        pinyin: "wǒ jiǔ diǎn èrshí fēn zài Dà'ān KTV jiànmiàn.",
        vietnamese: "Tôi gặp mặt lúc 9 giờ 20 tại KTV Đại An.",
      },
      {
        traditional: "從早上七點到中午十二點最便宜。",
        pinyin: "cóng zǎoshang qī diǎn dào zhōngwǔ shí'èr diǎn zuì piányi.",
        vietnamese: "Từ 7 giờ sáng đến 12 giờ trưa là rẻ nhất.",
      },
    ],
    notes: [
      "Luôn nhớ trật tự: Chủ ngữ + Thời gian + Ở đâu + Làm gì.",
    ],
    lessonIds: ["dd1-lesson-07"],
  },
  {
    id: "dd1-gram-14",
    title: "Bài 7 · Hành động đang diễn ra 在 / 正在 và xin phép 可以 (kěyǐ)",
    level: "A1",
    pattern: "Chủ ngữ + 在 / 正在 + Động từ · 可以 + Động từ + 嗎？",
    explanation:
      "Đặt 「在」 hoặc 「正在」 trước động từ để chỉ việc đang diễn ra ngay lúc nói. 「可以」 dùng để xin phép hoặc hỏi khả năng được phép làm gì.",
    examples: [
      {
        traditional: "如玉，你在吃飯嗎？",
        pinyin: "Rúyù, nǐ zài chīfàn ma?",
        vietnamese: "Như Ngọc, cậu đang ăn cơm à?",
      },
      {
        traditional: "我有空可以去看看嗎？",
        pinyin: "wǒ yǒukòng kěyǐ qù kànkan ma?",
        vietnamese: "Khi nào rảnh tôi có thể đến xem thử không?",
      },
    ],
    notes: [
      "Không dùng thêm 了 ở cuối câu đang dùng 在/正在 chỉ hiện tại tiếp diễn.",
    ],
    lessonIds: ["dd1-lesson-07"],
  },
];
