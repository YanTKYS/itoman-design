// 一覧と各試作で共用する固定の比較条件。入力値はURLから受け取らない。
const comparisonViews = {
  portal: "市民向けポータル",
  apply: "電子申請",
  office: "庁内業務",
  dashboard: "行政ダッシュボード",
};
const scenarios = [
  {
    id: "article",
    target: '[data-post="0"]',
    view: "portal",
    name: "記事から申請へ",
    condition: "「ごみ・資源」で絞り込み、6月26日の資源回収日の案内を展開。",
    point: "本文と申請への入口の位置を比べます。",
  },
  {
    id: "category",
    view: "portal",
    name: "分野で探す",
    condition: "「子育て」の記事2件を表示。本文は閉じた状態。",
    point: "分野の目印と、記事の探し方を比べます。",
  },
  {
    id: "error",
    view: "apply",
    name: "入力不備を直す",
    condition:
      "ごみ・資源の案内からオンライン相談へ。機器は未選択、人数は範囲外の6人。7月6日14時で検証済み。",
    point: "エラーの位置と修正の順序を比べます。",
  },
  {
    id: "review",
    view: "apply",
    name: "申請内容を確認",
    condition: "ごみ・資源、窓口、本館1階、7月6日14時、2人で確認中。",
    point: "控えの読み方と修正への戻り方を比べます。",
  },
  {
    id: "revision",
    view: "apply",
    name: "確認後に修正",
    condition:
      "確認後に「ごみ・資源／窓口／本館1階」から「子育て／オンライン／パソコン」へ変更。7月6日14時・2人は共通。",
    point: "必須欄の入れ替わりを比べます。",
    note: "シリーンカーは直近の確認との差も表示します。",
  },
  {
    id: "pending",
    target: '[data-case="S-6019"]',
    view: "office",
    name: "未処理の詳細",
    condition: "96件のうち未処理で絞り込み、受付 S-6019 の詳細を展開。",
    point: "担当と状態の読み方、反映するまでの手順を比べます。",
  },
  {
    id: "search",
    view: "office",
    name: "複数の受付を照合",
    condition: "「オンライン」で全状態を検索。先頭ページを表示。",
    point: "受付番号、時刻、担当を見渡せる範囲を比べます。",
  },
  {
    id: "quarter",
    view: "dashboard",
    name: "3か月の内訳",
    condition: "4〜6月に受け付けた54件を集計。完了は19件。",
    point: "全体と分野別の内訳の関係を比べます。",
  },
  {
    id: "updated",
    view: "dashboard",
    name: "状態を反映した後",
    condition: "S-6019 を未処理から完了に変更し、4〜6月を再集計。完了は20件。",
    point: "件数と完了率を比べます。",
    note: "シリーンカーは読み込み時からの増減も表示します。",
  },
];
