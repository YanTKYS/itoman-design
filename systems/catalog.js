// 一覧と比較画面の両方で使う、統一デザインシステムの概要
const civicSystems = [
  {
    id: "blue",
    name: "青紋",
    hasPractical: true,
    en: "Seimon",
    principle: "次の一手を、青で示す。",
    overview:
      "市魚タマンの青い紋を、進む方向の目印に。今いる場所と次に押すボタンを同じ青で示します。",
    palette: ["#064aaf", "#142e50", "#e8f2ff", "#40c5ca"],
  },
  {
    id: "hedge",
    name: "花垣",
    hasPractical: true,
    en: "Hanagaki",
    principle: "用件のまとまりで探す。",
    overview:
      "ブーゲンビレアの垣根のように、関連する情報をひとつの面に集めます。大きな選択面のどこからでも操作できます。",
    palette: ["#97254d", "#174936", "#ffede5", "#e96a69"],
  },
  {
    id: "horizon",
    name: "真壁の地平",
    hasPractical: true,
    en: "Makabe",
    principle: "視線をそろえ、差を読む。",
    overview:
      "真壁公園から望む畑の畝と地平線を罫線に。項目や数字の位置をそろえて、条件を見比べやすくします。",
    palette: ["#963d19", "#27372e", "#f8f3e6", "#e3b247"],
  },
  {
    id: "lens",
    name: "ミーカガン",
    original: "o-megane",
    image: "../assets/opus/megane.svg",
    principle: "読む人が見え方を選ぶ。",
    overview:
      "糸満の海人の水中眼鏡から生まれた表示調整を、案内だけでなく入力欄や受付一覧にも広げました。青紋のように目印を固定せず、読む人が文字の大きさと明暗差を調整できます。",
    palette: ["#00636b", "#082d39", "#e8f7f6", "#4aa8ab"],
  },
  {
    id: "tree",
    name: "ガジュマル",
    original: "o-gaju",
    image: "../assets/opus/gajumaru.svg",
    principle: "用件から窓口へ、枝をたどる。",
    overview:
      "市の木ガジュマルの幹と枝を、相談内容と担当窓口の関係に重ねました。花垣では一件ずつ独立する情報を、ここでは同じ窓口の下に集めます。振り分けと引き継ぎに向く構造です。",
    palette: ["#255637", "#193528", "#f5f3e7", "#e8d98f"],
  },
  {
    id: "light",
    name: "菊畑の灯り",
    original: "a63-light",
    image: "../assets/astra63/light.webp",
    principle: "二つの条件を一度に選ぶ。",
    overview:
      "電照菊畑の畝と灯りから、条件の交点を操作する表を考えました。真壁の地平が行ごとの照合を重視するのに対し、こちらは同じ位置で希望枠を選び、予約の分布も読めます。",
    palette: ["#ffdf79", "#faf9ff", "#171931", "#a6a0f9"],
  },
  {
    id: "peace",
    name: "祈りの丘",
    original: "peace",
    image: "../assets/peace.webp",
    principle: "説明を読んでから、判断する。",
    overview:
      "摩文仁で平和について学ぶ道程に着想を得た、一つずつ立ち止まって読む構成です。青紋の番号や花垣の面の代わりに、文章のまとまりと余白で制度説明から判断へ導きます。",
    palette: ["#405e52", "#293c35", "#fffdf7", "#dba778"],
  },
  {
    id: "tide",
    name: "潮の輪郭",
    original: "shore",
    image: "../assets/shore.webp",
    principle: "時刻を起点に、予定をたどる。",
    overview:
      "米須山城海岸から大度海岸へ続く輪郭を、時間の流れを示す線に見立てました。真壁の地平の台帳とは異なり、同時刻の予定を束ねて前後のつながりを見せます。",
    palette: ["#484572", "#2b294a", "#f3f2fa", "#edb87d"],
  },
];
