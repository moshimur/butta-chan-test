// 文言の出典と選定の考え方は README.md に記載。
// 録音を交換するときは audio と audioLabel を一緒に更新する。
const templeSources = {
  pilgrimage: ["大日寺『初めての歩き遍路』（PDF）", "https://dainichiji-temple.com/pdf/arukikata.pdf"],
  sanuki: ["さぬき三十三観音霊場「ご本尊・ご真言」", "https://www.sanuki33.jp/shingon/"],
  anyoji: ["東方山安養寺「境内ご案内」十三仏", "https://www.anyouji.org/about/precincts/"],
  hoshoji: ["宝性寺「十三仏について」", "https://www.894.or.jp/buddan13"],
  engakuji: ["円覚寺「聖観音菩薩の御真言」", "https://www.engakuji.jp/buddhism/mantra/shokannon-shingon/"],
  shigisan: ["朝護孫子寺「ご本尊 毘沙門天王」", "https://www.sigisan.or.jp/hondo/"],
};
const mantras = [
  {
    category: "金銭", deity: "毘沙門天", reading: "おん べいしらまんだや そわか",
    caption: "暮らしの安泰と福徳を願う、守りの仏さま",
    tradition: "仏法を守る天部の尊格です。信貴山では福徳を授ける存在として信仰され、暮らしの安泰や商売繁盛も願われてきました。",
    pairing: "暮らしを支える福徳との縁から、お金についてのひとことにこの真言を選びました。",
    sources: ["shigisan", "pilgrimage"],
    audio: "./assets/audio/bishamonten.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["お金", "金銭", "金欠", "給料", "給与", "おかね", "貯金", "支払い", "家賃", "借金", "出費", "宝くじ", "生活費", "値上げ", "財布", "節約", "稼ぎ"],
  },
  {
    category: "怒り", deity: "不動明王", reading: "のうまく さんまんだ ばざらだん せんだ まかろしゃだ そわたや うんたらた かんまん",
    caption: "炎を背に、慈悲の心で人々を守る明王",
    tradition: "厳しい表情を見せる明王です。その姿には、煩悩を焼き払い、人を救うという慈悲のはたらきが表されています。",
    pairing: "怒りを口にした瞬間の熱さに、不動明王の炎の姿を重ねました。",
    sources: ["anyoji", "pilgrimage"],
    audio: "./assets/audio/fudo.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["怒", "腹が立", "腹立", "いらいら", "むかつ", "むかっ", "いらっ", "許せ", "ゆるせ", "理不尽", "ふざけ", "腹がた", "頭にき", "頭にく"],
  },
  {
    category: "疲労", deity: "薬師如来", reading: "おん ころころ せんだり まとうぎ そわか",
    caption: "疲れた心に寄り添う、安らぎの仏さま",
    tradition: "人々の心身の苦しみに寄り添う如来です。病の平癒や日々の安らぎを願う信仰と結びついています。",
    pairing: "「疲れた」とこぼしたときに思い浮かぶ安らぎから、薬師如来の真言を選びました。",
    sources: ["hoshoji", "sanuki"],
    audio: "./assets/audio/yakushi.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["疲", "つかれ", "だる", "しんど", "へとへと", "くたくた", "眠い", "ねむい", "寝不足", "残業", "休みたい", "やすみたい", "限界"],
  },
  {
    category: "不安", deity: "文殊菩薩", reading: "おん あらはしゃ のう",
    caption: "迷う心に智慧の光をともす菩薩",
    tradition: "智慧を象徴する菩薩です。仏教でいう智慧は、物事をありのままに見きわめる力と結びついています。",
    pairing: "先が見えず迷う気持ちに、物事を見通す智慧のイメージを重ねました。",
    sources: ["hoshoji", "pilgrimage"],
    audio: "./assets/audio/monju.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["不安", "心配", "しんぱい", "怖", "こわい", "迷っ", "迷う", "どうしよう", "緊張", "どきどき", "落ち着か", "そわそわ", "焦", "悩"],
  },
  {
    category: "願い", deity: "聖観音菩薩", reading: "おん あろりきゃ そわか",
    caption: "人々の声に耳を傾ける、慈悲の菩薩",
    tradition: "聖観音は観音菩薩の基本となるお姿です。観音菩薩は、人々の声に耳を傾け、苦しみに応じて救う慈悲の菩薩として信仰されています。",
    pairing: "そっと口にした願いに耳を傾ける姿を思い、選びました。分類に当てはまらない「ひとこと」にも、この真言が流れます。",
    sources: ["engakuji", "sanuki"],
    audio: "./assets/audio/kannon.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["願", "ねがい", "祈", "叶", "かなう", "かなえ", "合格", "ように", "なりたい", "ほしい", "欲しい", "したい", "会いたい", "夢", "たいな"],
  },
];

function classify(text) {
  const normalized = text.normalize("NFKC").toLowerCase().replace(/\s/g, "")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
  let best = null;
  let highScore = 0;
  for (const mantra of mantras) {
    const score = mantra.words.filter((word) => normalized.includes(word)).length;
    if (score > highScore) {
      highScore = score;
      best = mantra;
    }
  }
  return best ?? { ...mantras.find((item) => item.category === "願い"), category: "ひとこと" };
}
