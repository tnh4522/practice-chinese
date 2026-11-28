import type { GrammarItem } from "@/types";

export const A2_GRAMMAR: GrammarItem[] = [
  {
    id: "dd1-gram-15",
    title: "Bài 8 · Hỏi phương thức 怎麼 (zěnme) và đi cùng với 跟 (gēn)",
    level: "A2",
    pattern: "怎麼 + Động từ？ · Chủ ngữ + 跟 + Ai + (一起) + Động từ",
    explanation:
      "「怎麼」 đứng trước động từ dùng để hỏi cách thức hoặc phương tiện di chuyển ('đi bằng gì / làm thế nào'). 「跟 A 一起 + V」 nghĩa là 'cùng làm gì với A'.",
    examples: [
      {
        traditional: "請問去臺南怎麼去？",
        pinyin: "qǐngwèn qù Táinán zěnme qù?",
        vietnamese: "Xin hỏi đi Đài Nam đi bằng cách nào?",
      },
      {
        traditional: "我要跟同學去參觀故宮博物院。",
        pinyin: "wǒ yào gēn tóngxué qù cānguān Gùgōng Bówùyuàn.",
        vietnamese: "Tôi định đi tham quan Bảo tàng Cố Cung cùng bạn học.",
      },
    ],
    notes: [
      "Khi phủ định, 「不」 đứng trước 「跟」 (vd: 我不跟他們去).",
    ],
    lessonIds: ["dd1-lesson-08"],
  },
  {
    id: "dd1-gram-16",
    title: "Bài 8 · Cấu trúc 又⋯⋯又⋯⋯ và câu so sánh với 比 / 比較",
    level: "A2",
    pattern: "又 + Tính từ 1 + 又 + Tính từ 2 · A + 比 + B + Tính từ",
    explanation:
      "「又 A 又 B」 diễn tả hai đặc điểm song song ('vừa A vừa B'). 「比較 + Tính từ」 dùng so sánh ngầm ('tương đối... hơn'), còn 「A 比 B + Tính từ」 so sánh trực tiếp giữa hai đối tượng.",
    examples: [
      {
        traditional: "坐高鐵又快又舒服。",
        pinyin: "zuò Gāotiě yòu kuài yòu shūfu.",
        vietnamese: "Đi tàu cao tốc vừa nhanh vừa thoải mái.",
      },
      {
        traditional: "騎機車比坐公車快嗎？",
        pinyin: "qí jīchē bǐ zuò gōngchē kuài ma?",
        vietnamese: "Chạy xe máy có nhanh hơn đi xe buýt không?",
      },
    ],
    notes: [
      "Trong câu so sánh dùng 「比」, không đặt 「很」 hay 「非常」 trước tính từ.",
    ],
    lessonIds: ["dd1-lesson-08"],
  },
  {
    id: "dd1-gram-17",
    title: "Bài 9 · Khoảng thời gian (Time-Duration) và cấu trúc ⋯⋯的時候",
    level: "A2",
    pattern: "Động từ + Khoảng thời gian (+ 的 + Danh từ) · (Mệnh đề) + 的時候",
    explanation:
      "Khoảng thời gian kéo dài của hành động đặt SAU động từ (hoặc chèn trước danh từ cùng 的). 「⋯⋯的時候」 đặt sau danh từ hoặc mệnh đề chỉ thời điểm ('khi / lúc...').",
    examples: [
      {
        traditional: "我們大概玩四、五天。",
        pinyin: "wǒmen dàgài wán sì, wǔ tiān.",
        vietnamese: "Chúng tôi đi chơi khoảng 4, 5 ngày.",
      },
      {
        traditional: "放假的時候，你常去旅行嗎？",
        pinyin: "fàngjià de shíhou, nǐ cháng qù lǚxíng ma?",
        vietnamese: "Lúc được nghỉ lễ, bạn có thường đi du lịch không?",
      },
    ],
    notes: [
      "Nếu động từ có tân ngữ (như 放假), khoảng thời gian đặt giữa động từ và tân ngữ với 的: 放五天的假.",
    ],
    lessonIds: ["dd1-lesson-09"],
  },
  {
    id: "dd1-gram-18",
    title: "Bài 9 · 有時候⋯⋯有時候⋯⋯ và câu điều kiện 要是⋯⋯就⋯⋯",
    level: "A2",
    pattern: "有時候⋯⋯，有時候⋯⋯ · 要是 + Điều kiện，就 + Kết quả",
    explanation:
      "「有時候⋯⋯有時候⋯⋯」 diễn tả thói quen thay đổi ('lúc thì... lúc thì...'). 「要是⋯⋯就⋯⋯」 là câu điều kiện giả định ('nếu ... thì ...').",
    examples: [
      {
        traditional: "有時候在家寫功課，有時候出去玩。",
        pinyin: "yǒu shíhou zài jiā xiě gōngkè, yǒu shíhou chūqù wán.",
        vietnamese: "Lúc thì ở nhà làm bài tập, lúc thì ra ngoài chơi.",
      },
      {
        traditional: "要是那時候我有空，就跟你們一起去。",
        pinyin: "yàoshi nà shíhou wǒ yǒukòng, jiù gēn nǐmen yìqǐ qù.",
        vietnamese: "Nếu lúc đó tôi rảnh thì tôi sẽ đi cùng các bạn.",
      },
    ],
    notes: [
      "「就」 luôn đứng ngay sau chủ ngữ của vế kết quả (không đứng trước chủ ngữ).",
    ],
    lessonIds: ["dd1-lesson-09"],
  },
  {
    id: "dd1-gram-19",
    title: "Bài 10 · Thử làm gì (V-V 看) và mệnh đề định ngữ với 的",
    level: "A2",
    pattern: "Động từ + Động từ + 看 · (Mệnh đề miêu tả) + 的 + Danh từ",
    explanation:
      "Lặp lại động từ kết hợp 「看」 (吃吃看, 試試看) nghĩa là 'làm thử xem sao'. Một mệnh đề hoàn chỉnh đặt trước 「的」 đóng vai trò định ngữ mô tả cho danh từ đứng sau.",
    examples: [
      {
        traditional: "給你一塊吃吃看。",
        pinyin: "gěi nǐ yí kuài chīchikan.",
        vietnamese: "Cho bạn một miếng ăn thử xem.",
      },
      {
        traditional: "穿紅衣服的這個是我女朋友。",
        pinyin: "chuān hóng yīfu de zhège shì wǒ nǚpéngyou.",
        vietnamese: "Người mặc áo đỏ này là bạn gái của tôi.",
      },
    ],
    notes: [
      "Nhớ quy tắc MPM: phần miêu tả dài đến đâu cũng đứng TRƯỚC 「的」 và danh từ chính.",
    ],
    lessonIds: ["dd1-lesson-10"],
  },
  {
    id: "dd1-gram-20",
    title: "Bài 10 · Trợ từ 了 cuối câu (đổi trạng thái) và 因為⋯⋯所以⋯⋯",
    level: "A2",
    pattern: "Câu + 了 · 因為 + Nguyên nhân，所以 + Kết quả",
    explanation:
      "「了」 đặt cuối câu báo hiệu tình huống mới đã thay đổi so với trước ('bây giờ đã ... rồi'). Cặp liên từ 「因為⋯⋯所以⋯⋯」 nối nguyên nhân và kết quả.",
    examples: [
      {
        traditional: "我以前不喜歡吃水果，現在很喜歡了。",
        pinyin: "wǒ yǐqián bù xǐhuan chī shuǐguǒ, xiànzài hěn xǐhuan le.",
        vietnamese: "Trước đây tôi không thích ăn trái cây, bây giờ thì rất thích rồi.",
      },
      {
        traditional: "因為現在去玩的人比較少，所以旅館不太貴。",
        pinyin: "yīnwèi xiànzài qù wán de rén bǐjiào shǎo, suǒyǐ lǚguǎn bú tài guì.",
        vietnamese: "Vì hiện tại ít người đi du lịch hơn nên khách sạn không đắt lắm.",
      },
    ],
    notes: [
      "Phủ định sau 「所以」 vẫn dùng 不 hoặc 沒 tùy ngữ cảnh thời gian.",
    ],
    lessonIds: ["dd1-lesson-10"],
  },
  {
    id: "dd1-gram-21",
    title: "Bài 11 · Mục đích với 來 (lái) và sớm hơn dự kiến với 就 (jiù)",
    level: "A2",
    pattern: "來 + Động từ · Thời gian ngắn / Ít + 就 + Động từ",
    explanation:
      "「來 + VP」 diễn tả đến làm gì (tương tự 去 + VP nhưng hướng về phía người nói). Phó từ 「就」 nhấn mạnh hành động diễn ra sớm, nhanh hoặc dễ hơn kỳ vọng.",
    examples: [
      {
        traditional: "林先生你好，我是來看房子的。",
        pinyin: "Lín xiānsheng nǐ hǎo, wǒ shì lái kàn fángzi de.",
        vietnamese: "Chào ông Lâm, tôi đến để xem nhà ạ.",
      },
      {
        traditional: "這間房間我明天就可以搬進來。",
        pinyin: "zhè jiān fángjiān wǒ míngtiān jiù kěyǐ bān jìnlái.",
        vietnamese: "Căn phòng này ngày mai tôi đã có thể dọn vào ngay được rồi.",
      },
    ],
    notes: [
      "「就」 luôn đứng trước động từ/động từ năng nguyện, không đứng đầu câu.",
    ],
    lessonIds: ["dd1-lesson-11"],
  },
  {
    id: "dd1-gram-22",
    title: "Bài 11 · Các cách dùng của 會 (huì) và lược bỏ danh từ lặp lại",
    level: "A2",
    pattern: "會 + Động từ (sẽ / biết) · 一間是套房，一間不是(套房)",
    explanation:
      "Ngoài nghĩa 'biết làm gì' (Bài 5), trong Bài 11 「會」 còn dùng để chỉ dự định hoặc khả năng xảy ra trong tương lai ('sẽ'). Khi danh từ đã rõ ở vế trước, vế sau thường lược bỏ danh từ.",
    examples: [
      {
        traditional: "今天我會去看看。",
        pinyin: "jīntiān wǒ huì qù kànkan.",
        vietnamese: "Hôm nay tôi sẽ qua xem thử.",
      },
      {
        traditional: "還有兩間空房間，一間是套房，一間不是。",
        pinyin: "hái yǒu liǎng jiān kōng fángjiān, yì jiān shì tàofáng, yì jiān bú shì.",
        vietnamese: "Còn hai phòng trống, một phòng khép kín, một phòng không phải.",
      },
    ],
    notes: [
      "Khi nói về việc chắc chắn sẽ làm/xảy ra trong tương lai gần, dùng 會 + V.",
    ],
    lessonIds: ["dd1-lesson-11"],
  },
  {
    id: "dd1-gram-23",
    title: "Bài 12 · Trình tự hành động 先⋯⋯再⋯⋯ và liên từ 以後",
    level: "A2",
    pattern: "先 + V1，再 + V2 · (Sự việc) + 以後，⋯⋯",
    explanation:
      "「先⋯⋯再⋯⋯」 diễn tả làm việc thứ nhất trước rồi mới làm việc tiếp theo ('trước tiên..., sau đó...'). 「以後」 đặt SAU sự việc hoặc mốc thời gian ('sau khi...').",
    examples: [
      {
        traditional: "我先在語言中心念一年，再念四年大學。",
        pinyin: "wǒ xiān zài yǔyán zhōngxīn niàn yì nián, zài niàn sì nián dàxué.",
        vietnamese: "Tôi học một năm ở trung tâm ngôn ngữ trước, rồi mới học bốn năm đại học.",
      },
      {
        traditional: "你回國以後，打算做什麼？",
        pinyin: "nǐ huíguó yǐhòu, dǎsuàn zuò shénme?",
        vietnamese: "Sau khi về nước, bạn dự định làm gì?",
      },
    ],
    notes: [
      "Lưu ý vị trí ngược tiếng Việt: 'Sau khi về nước' là 「回國以後」, đặt 以後 ở cuối cụm.",
    ],
    lessonIds: ["dd1-lesson-12"],
  },
  {
    id: "dd1-gram-24",
    title: "Bài 12 · Cấu trúc nhấn mạnh 是⋯⋯的 và tính từ ghép 好 / 難 + V",
    level: "A2",
    pattern: "Chủ ngữ + 是 + (Thời gian/Cách thức/Tác nhân) + V + 的 · 好 / 難 + V",
    explanation:
      "「是⋯⋯的」 dùng cho việc đã xảy ra để nhấn mạnh 'khi nào, ở đâu, do ai'. Kết hợp 「好 + V」 nghĩa là 'dễ làm / ngon', 「難 + V」 nghĩa là 'khó làm'.",
    examples: [
      {
        traditional: "我的學費是公司替我付的。",
        pinyin: "wǒ de xuéfèi shì gōngsī tì wǒ fù de.",
        vietnamese: "Học phí của tôi là do công ty trả giúp tôi đấy.",
      },
      {
        traditional: "這樣的工作在你們國家好找嗎？",
        pinyin: "zhèyàng de gōngzuò zài nǐmen guójiā hǎo zhǎo ma?",
        vietnamese: "Công việc như thế ở nước các bạn có dễ tìm không?",
      },
    ],
    notes: [
      "Phủ định của cấu trúc nhấn mạnh luôn đặt 「不」 trước 「是」: 不是⋯⋯的.",
    ],
    lessonIds: ["dd1-lesson-12"],
  },
  {
    id: "dd1-gram-25",
    title: "Bài 13 · Cấu trúc 一⋯⋯就⋯⋯ (vừa... liền...) và 了 hoàn thành",
    level: "A2",
    pattern: "一 + V1，就 + V2 · Chủ ngữ + Động từ + 了 + Tân ngữ",
    explanation:
      "「一 A 就 B」 diễn tả hành động B xảy ra ngay lập tức sau hành động A ('hễ / vừa ... là liền...'). Trợ từ 「了」 sau động từ xác nhận hành động đã hoàn tất.",
    examples: [
      {
        traditional: "明天我一下課，就去你們學校找你。",
        pinyin: "míngtiān wǒ yí xiàkè, jiù qù nǐmen xuéxiào zhǎo nǐ.",
        vietnamese: "Ngày mai vừa tan học là tôi đến trường bạn tìm bạn ngay.",
      },
      {
        traditional: "我已經訂了豬腳麵線和蛋。",
        pinyin: "wǒ yǐjīng dìng le zhūjiǎo miànxiàn hé dàn.",
        vietnamese: "Tôi đã đặt sẵn mì chân giò và trứng rồi.",
      },
    ],
    notes: [
      "Chú ý biến điệu của 一: đứng trước thanh 4 như 下 (xià) đọc là yí (yí xiàkè).",
    ],
    lessonIds: ["dd1-lesson-13"],
  },
  {
    id: "dd1-gram-26",
    title: "Bài 13 · Phân biệt 不 với 沒 và so sánh giống nhau 跟⋯⋯一樣",
    level: "A2",
    pattern: "不 (thói quen/ý muốn) vs 沒 (chưa xảy ra) · A + 跟 + B + 一樣 (+ Tính từ)",
    explanation:
      "「沒」 phủ định hành động chưa xảy ra trong quá khứ (không đi kèm 了); 「不」 phủ định thói quen hoặc ý chí. 「A 跟 B 一樣」 nghĩa là 'A giống với B'.",
    examples: [
      {
        traditional: "我沒去花蓮，我剛從臺東回來。",
        pinyin: "wǒ méi qù Huālián, wǒ gāng cóng Táidōng huílái.",
        vietnamese: "Tôi không đi Hoa Liên, tôi vừa từ Đài Đông về.",
      },
      {
        traditional: "我們過生日跟你們一樣，吃蛋糕。",
        pinyin: "wǒmen guò shēngrì gēn nǐmen yíyàng, chī dàngāo.",
        vietnamese: "Chúng tôi đón sinh nhật giống các bạn, ăn bánh kem.",
      },
    ],
    notes: [
      "Khi nói đã không làm gì trong quá khứ dùng 沒 + V (bỏ 了).",
    ],
    lessonIds: ["dd1-lesson-13"],
  },
  {
    id: "dd1-gram-27",
    title: "Bài 14 · Cấu trúc 了 kép (Double 了) và sắp xảy ra 快⋯⋯了",
    level: "A2",
    pattern: "V + 了 + Thời lượng (+ Tân ngữ) + 了 · 快 + V/Tính từ + 了",
    explanation:
      "Dùng hai chữ 「了」 (sau động từ và cuối câu) khi muốn nói hành động đã kéo dài được bao lâu cho đến hiện tại và vẫn đang tiếp tục. 「快⋯⋯了」 diễn tả việc sắp xảy ra.",
    examples: [
      {
        traditional: "我在臺灣住了半年多了。",
        pinyin: "wǒ zài Táiwān zhù le bàn nián duō le.",
        vietnamese: "Tôi đã sống ở Đài Loan hơn nửa năm rồi (và vẫn đang sống).",
      },
      {
        traditional: "颱風快要來了。",
        pinyin: "táifēng kuài yào lái le.",
        vietnamese: "Bão sắp đến nơi rồi.",
      },
    ],
    notes: [
      "Không dùng được câu hỏi chính phản với 快⋯⋯了.",
    ],
    lessonIds: ["dd1-lesson-14"],
  },
  {
    id: "dd1-gram-28",
    title: "Bài 14 · So sánh nhấn mạnh 更 (gèng) và phủ định so sánh 沒有",
    level: "A2",
    pattern: "A + 比 + B + 更 + Tính từ · A + 沒有 + B + (那麼) + Tính từ",
    explanation:
      "「更」 nghĩa là 'càng ... hơn nữa'. Khi muốn nói A không bằng B ở điểm nào, dùng cấu trúc 「A 沒有 B (那麼) + Tính từ」.",
    examples: [
      {
        traditional: "這次的颱風會比上次的更大。",
        pinyin: "zhè cì de táifēng huì bǐ shàng cì de gèng dà.",
        vietnamese: "Cơn bão lần này sẽ còn lớn hơn lần trước nữa.",
      },
      {
        traditional: "希望這次的沒有上次的那麼可怕。",
        pinyin: "xīwàng zhè cì de méiyǒu shàng cì de nàme kěpà.",
        vietnamese: "Hy vọng cơn bão lần này không đáng sợ như lần trước.",
      },
    ],
    notes: [
      "Lưu ý: 「沒有」 trong so sánh mang nghĩa 'không ... bằng', không phải 'không có'.",
    ],
    lessonIds: ["dd1-lesson-14"],
  },
  {
    id: "dd1-gram-29",
    title: "Bài 15 · Câu chữ 把 (bǎ) và hành động kế tiếp V 了⋯⋯就⋯⋯",
    level: "A2",
    pattern: "Chủ ngữ + 把 + Tân ngữ xác định + Động từ + 了 · V1 了⋯⋯就 + V2",
    explanation:
      "Câu chữ 「把」 đưa tân ngữ xác định lên trước động từ để nhấn mạnh sự tác động/xử lý hoàn tất đối với vật đó. 「V1 了⋯⋯就 + V2」 chỉ làm xong V1 rồi mới làm V2.",
    examples: [
      {
        traditional: "回去把藥吃了，多喝水，多休息。",
        pinyin: "huíqù bǎ yào chī le, duō hē shuǐ, duō xiūxi.",
        vietnamese: "Về nhà uống thuốc đi, uống nhiều nước và nghỉ ngơi nhiều vào.",
      },
      {
        traditional: "我吃了藥以後，睡得比昨天好。",
        pinyin: "wǒ chī le yào yǐhòu, shuì de bǐ zuótiān hǎo.",
        vietnamese: "Sau khi uống thuốc, tôi ngủ ngon hơn hôm qua.",
      },
    ],
    notes: [
      "Phủ định của câu chữ 把 dùng 沒 hoặc 別 đặt TRƯỚC chữ 把 (vd: 別把藥忘了).",
    ],
    lessonIds: ["dd1-lesson-15"],
  },
  {
    id: "dd1-gram-30",
    title: "Bài 15 · So sánh hành động với bổ ngữ 得 và 一點 (yìdiǎn)",
    level: "A2",
    pattern: "Động từ + 得 + 比 + B + Tính từ · Tính từ + 一點",
    explanation:
      "Để so sánh mức độ thực hiện hành động giữa hai thời điểm hoặc hai người, kết hợp bổ ngữ 「得」 với 「比」. 「Tính từ + 一點」 mang nghĩa khuyên nhủ hoặc mong muốn ('... hơn một chút').",
    examples: [
      {
        traditional: "你現在氣色比早上好一點了。",
        pinyin: "nǐ xiànzài qìsè bǐ zǎoshang hǎo yìdiǎn le.",
        vietnamese: "Sắc mặt của bạn bây giờ khá hơn hồi sáng một chút rồi.",
      },
      {
        traditional: "早一點睡覺，很快就會好。",
        pinyin: "zǎo yìdiǎn shuìjiào, hěn kuài jiù huì hǎo.",
        vietnamese: "Đi ngủ sớm một chút thì sẽ nhanh khỏe thôi.",
      },
    ],
    notes: [
      "Khi đưa ra lời khuyên ('sớm hơn chút', 'nhiều hơn chút'), dùng 早一點, 多喝一點.",
    ],
    lessonIds: ["dd1-lesson-15"],
  },
];
