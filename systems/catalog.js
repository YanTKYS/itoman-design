// 一覧と比較画面の両方で使う、統一デザインシステムの概要
const civicSystems = [
  {
    id: "blue",
    name: "青紋",
    en: "Seimon",
    principle: "次の一手を、青で示す。",
    overview:
      "市魚タマンの青い紋を、進む方向の目印に。今いる場所と次に押すボタンを同じ青で示します。",
    palette: ["#064aaf", "#142e50", "#e8f2ff", "#40c5ca"],
  },
  {
    id: "hedge",
    name: "花垣",
    en: "Hanagaki",
    principle: "用件のまとまりで探す。",
    overview:
      "ブーゲンビレアの垣根のように、関連する情報をひとつの面に集めます。大きな選択面のどこからでも操作できます。",
    palette: ["#97254d", "#174936", "#ffede5", "#e96a69"],
  },
  {
    id: "horizon",
    name: "真壁の地平",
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
  {
    id: "alley",
    name: "スージグヮー",
    original: "o-suji",
    image: "../assets/opus/suji.svg",
    secondWave: true,
    principle: "今いる場所から、続きを始める。",
    overview:
      "石垣と赤瓦の路地を歩くように進む個別案。青紋の順路をさらに戻りやすくするため、選んだ内容と最近開いた受付を道しるべにしました。",
    palette: ["#96351e", "#382c22", "#f3ebdb", "#d3b385"],
  },
  {
    id: "knot",
    name: "大綱",
    original: "o-tsuna",
    image: "../assets/opus/tsuna.svg",
    secondWave: true,
    principle: "片方を残して、結び直す。",
    overview:
      "糸満大綱引で二本の綱を一本にするように、用件と時刻を結ぶ個別案。菊畑の灯りの交点とは違い、片方の条件だけを替えたり、共通する条件をたどったりできます。",
    palette: ["#ac301c", "#211c16", "#f6f0e2", "#d0a344"],
  },
  {
    id: "market",
    name: "まちの店先",
    original: "a63-market",
    image: "../assets/astra63/market.webp",
    secondWave: true,
    principle: "読んだ案内を、相談のそばに。",
    overview:
      "糸満の公設市場の軒先で尋ねるように、記事から相談を選ぶ個別案。祈りの丘のように説明から操作へ進んだ後も、元の記事と今の相談先の両方を確かめられます。",
    palette: ["#006351", "#173c30", "#fff6df", "#e67846"],
  },
  {
    id: "glass",
    name: "琉球ガラスの器",
    original: "g4n-ryukyuglass",
    image: "../assets/gemini4neon/ryukyuglass.svg",
    secondWave: true,
    principle: "操作の結果と、残りを映す。",
    overview:
      "琉球ガラスの気泡と光彩を映した個別案の即時プレビューを継承。真壁の地平の控えに加え、選択や展開のたびに、全体のどこまで進んだかを輪と数字で示します。",
    palette: ["#006379", "#103848", "#eefaf9", "#f3be47"],
  },
  {
    id: "auction",
    name: "朝せりの札",
    original: "a63-auction",
    image: "../assets/astra63/auction.webp",
    secondWave: true,
    principle: "札と控えを、符号で照らし合わせる。",
    overview:
      "糸満漁港北区の朝せりに着想を得た番号札と伝票の個別案。真壁の地平の列を目で追う代わりに、用件と時間を示す短い符号で控えと受付を照合できます。",
    palette: ["#063e98", "#112d58", "#e8f0fa", "#db4424"],
  },
  {
    id: "stand",
    name: "道の駅の彩り",
    exploration: true,
    image: "stand.svg",
    principle: "比べたい項目を、手前に並べる。",
    overview:
      "道の駅いとまんには新鮮な野菜や海産物が集まります。その品ぞろえから、候補を一度に見渡せる台を考えました。真壁の地平の固定した列に加え、比べる人が判断材料を選び直せます。",
    palette: ["#823354", "#382637", "#fff7e9", "#ed7734"],
  },
  {
    id: "casebook",
    name: "うみふぞー",
    exploration: true,
    image: "casebook.svg",
    principle: "用件を替えても、作業を分けて保つ。",
    overview:
      "糸満海人工房・資料館が紹介する「うみふぞー」は水密性の高いタバコケースです。中身を守る性質を、用件別に途中の選択を保つ仕組みに見立てました。スージグヮーの履歴に対し、今開いている複数の対象を扱います。",
    palette: ["#075966", "#0c313f", "#e3f1ef", "#f5bd62"],
  },
  {
    id: "traces",
    name: "シリーンカー",
    exploration: true,
    image: "traces.svg",
    principle: "前の内容を残し、変化を読む。",
    overview:
      "字糸満の井泉シリーンカーには、釣瓶の上げ下げで擦り減った縁石の窪みがあります。石に残る跡から、変更前の情報を残す表示を考えました。琉球ガラスの器が示す現在値に、変更の起点と影響を添えます。",
    palette: ["#38578a", "#253657", "#f1f3fa", "#53b8be"],
  },
  {
    id: "watch",
    name: "照屋の石獅子",
    exploration: true,
    image: "watch.svg",
    principle: "先に確かめる一件に、視線を向ける。",
    overview:
      "照屋の石獅子は火返しとして八重瀬岳を向いています。その視線に着想を得て、注意が必要な箇所に向かう目印を設けました。青紋の決まった順路と異なり、内容や状態に応じて優先する対象を変えます。",
    palette: ["#9d331e", "#302b24", "#f7f4ec", "#f6c34e"],
  },
  {
    id: "relay",
    name: "水揚げの先へ",
    exploration: true,
    image: "relay.svg",
    principle: "誰が何を受け取り、次に何をするか。",
    overview:
      "糸満で水揚げされるマグロは、仲買人が競り落とし、加工を経て食卓に届きます。担い手の移り変わりを、確認内容と担当を一緒に渡す設計に翻訳しました。ガジュマルの窓口別分類に、前後の役割を加えます。",
    palette: ["#203d74", "#192f50", "#fff2ef", "#e76e56"],
  },
];
