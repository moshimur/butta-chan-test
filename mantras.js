// 文言の出典と選定の考え方は README.md に記載。
// 録音を交換するときは audio と audioLabel を一緒に更新する。
const mantras = [
  {
    category: "金銭", deity: "毘沙門天", reading: "おん べいしらまんだや そわか",
    audio: "./assets/audio/bishamonten.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["お金", "金銭", "金欠", "給料", "給与", "おかね", "貯金", "支払い", "家賃", "借金", "出費", "宝くじ", "生活費", "値上げ", "財布", "節約", "稼ぎ"],
  },
  {
    category: "怒り", deity: "不動明王", reading: "のうまく さんまんだ ばざらだん せんだ まかろしゃだ そわたや うんたらた かんまん",
    audio: "./assets/audio/fudo.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["怒", "腹が立", "腹立", "いらいら", "むかつ", "むかっ", "いらっ", "許せ", "ゆるせ", "理不尽", "ふざけ", "腹がた", "頭にき", "頭にく"],
  },
  {
    category: "疲労", deity: "薬師如来", reading: "おん ころころ せんだり まとうぎ そわか",
    audio: "./assets/audio/yakushi.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["疲", "つかれ", "だる", "しんど", "へとへと", "くたくた", "眠い", "ねむい", "寝不足", "残業", "休みたい", "やすみたい", "限界"],
  },
  {
    category: "不安", deity: "文殊菩薩", reading: "おん あらはしゃ のう",
    audio: "./assets/audio/monju.mp3", audioLabel: "仮音声・合成読み上げ",
    words: ["不安", "心配", "しんぱい", "怖", "こわい", "迷っ", "迷う", "どうしよう", "緊張", "どきどき", "落ち着か", "そわそわ", "焦", "悩"],
  },
  {
    category: "願い", deity: "聖観音菩薩", reading: "おん あろりきゃ そわか",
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
