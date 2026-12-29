"use strict";

// 既存の目的、場面、案のIDを参照。理由は候補ごとの選択条件に絞る。
const selectionExamples = [
  {
    purpose: "read",
    title: "申請中に説明を読み返す",
    scene: "article",
    candidates: [
      ["peace", "説明を順に読み、条件を理解してから申請するなら。"],
      ["market", "申請に移った後も、元の記事と相談先を照合するなら。"],
    ],
    tryIt:
      "記事から申請へ進み、相談方法の説明と元記事のどちらを手元で読めるか確かめます。",
  },
  {
    purpose: "read",
    title: "案内から次の操作を見つける",
    scene: "article",
    candidates: [
      ["bibi", "説明を読む場所と申し込みを決める場所を、線で分けたいなら。"],
      ["blue", "青い見出しで入口を示し、申請では工程番号で順路を示すなら。"],
    ],
    tryIt:
      "記事末の申込先を開き、入力の始まりを示す水平線と、青い工程番号を見比べます。",
  },
  {
    purpose: "read",
    title: "文字の見やすさと一覧性を調整",
    scene: "search",
    candidates: [
      ["lens", "読む人に合わせて文字の大きさや明暗差を調整するなら。"],
      ["crystal", "同じ案件の精読と一覧を行き来し、配置や情報量を変えるなら。"],
    ],
    tryIt:
      "同じ受付の詳細を開きます。文字を拡大したときと小粒に替えたときで、番号と状態の見え方を比べます。",
  },
  {
    purpose: "input",
    title: "修正する欄と確認までの道筋を探す",
    scene: "error",
    candidates: [
      ["arasaki", "確認へ進めない理由と、終点までに残る項目を示すなら。"],
      ["alley", "入力途中の値を項目ごとに見渡し、任意の欄から再開するなら。"],
    ],
    tryIt:
      "地点や道しるべから機器の欄へ移り、機器を選んで人数を2人に直します。確認へ進める合図を比べます。",
  },
  {
    purpose: "input",
    title: "少数の候補を組み合わせる",
    scene: "review",
    candidates: [
      ["suisha", "分野と時刻を別々に選び、輪の中心で確認したり一覧に替えたりするなら。"],
      ["light", "日付と時刻の組み合わせを表の交点から一度に選ぶなら。"],
    ],
    tryIt:
      "修正に戻り、7月6日のまま11時に変更。水車は分野と時刻、灯りは日付と時刻の組み合わせです。",
  },
  {
    purpose: "input",
    title: "選んだ条件を一つずつ直す",
    scene: "revision",
    candidates: [
      ["budo", "選択条件を一か所に集め、不要な値を個別に外して選び直すなら。"],
      ["knot", "相談内容と予定の二組を並べ、一方を保ってもう一方を変更するなら。"],
    ],
    tryIt:
      "機器をスマートフォンに替え、日時が残るか確かめます。海ぶどうの房では器から機器だけを外して選び直せます。",
  },
  {
    purpose: "list",
    title: "受付を日付から探す",
    scene: "search",
    candidates: [
      ["koyomi", "特定の日や週に注目し、月の暦から該当する受付へ移るなら。"],
      ["tide", "日付を決めずに、新しい受付から順に相談時刻も確かめるなら。"],
    ],
    tryIt:
      "6月28日の受付を暦と時系列の一覧から開きます。受付日と相談開始時刻を区別できるか確かめます。",
  },
  {
    purpose: "list",
    title: "控えと台帳を照合する",
    scene: "search",
    candidates: [
      ["auction", "控えの符号から同じ分野・開始時刻の案件をたどるなら。"],
      ["horizon", "符号を覚えず、番号や担当などの属性で照合するなら。"],
    ],
    tryIt:
      "朝せりの札で「符号で検索」を開くと、符号の選択で検索条件が置き換わります。真壁の地平では番号と担当の列を追います。",
  },
  {
    purpose: "compare",
    title: "分野ごとの処理状況を比べる",
    scene: "quarter",
    candidates: [
      ["stand", "受付件数と完了率など、指標を切り替えて差を見るなら。"],
      ["hare", "分野ごとの受付件数と状態の内訳を、同じ尺度の帯で比べるなら。"],
    ],
    tryIt:
      "道の駅の彩りで「完了率」に切り替え、ハーレーのレーンと分野ごとの完了数・受付件数を照合します。",
  },
  {
    purpose: "progress",
    title: "進捗と入力不備を把握する",
    scene: "error",
    candidates: [
      ["glass", "必須項目の総数に対し、入力済みと残りを把握するなら。"],
      ["watch", "入力済みの誤りを先に直し、次の欄へ移るなら。"],
    ],
    tryIt:
      "人数を2人に直し、機器が未選択のときにどんな案内が残るかを比べます。",
  },
  {
    purpose: "resume",
    title: "複数の案件を行き来する",
    scene: "pending",
    candidates: [
      ["casebook", "自分で残した複数件や、未反映の選択を行き来するなら。"],
      ["alley", "直近に開いた案件へ当時の検索条件ごと戻るなら。"],
    ],
    tryIt:
      "別の受付を開き、うみふぞーでは作業中に追加します。条件を変え、作業中と直近の履歴から同じ受付へ戻ります。",
  },
  {
    purpose: "change",
    title: "変更前後と連動項目を確かめる",
    scene: "revision",
    candidates: [
      ["traces", "直近確認から担当係や必須欄がどう変わったかを追うなら。"],
      ["knot", "日時を保ちながら相談内容だけを見直すなら。"],
    ],
    tryIt: "相談方法を窓口に戻し、変更の表示とそのまま残る条件を確かめます。",
  },
  {
    purpose: "progress",
    title: "処理状況の変化を読む",
    scene: "updated",
    candidates: [
      ["glass", "全体のうち何件が完了し、何件残っているかを読むなら。"],
      ["traces", "状態を反映した結果、どの件数が増減したかを追うなら。"],
    ],
    tryIt:
      "同じ期間の「3か月の内訳」に切り替え、完了数と未処理数を照合します。",
  },
  {
    purpose: "read",
    title: "分野の案内から相談先を探す",
    scene: "category",
    candidates: [
      ["hedge", "一つの用件を一枚の面で選ぶことを重視するなら。"],
      ["tree", "分野別に記事と相談先のつながりを追うなら。"],
    ],
    tryIt: "子育ての記事を開き、相談先が独立した面にあるか、同じ枝にあるかを比べます。",
  },
  {
    purpose: "role",
    title: "担当係へ引き継ぐ",
    scene: "pending",
    candidates: [
      ["tree", "担当係ごとにまとめ、同じ係の案件を見渡すなら。"],
      ["relay", "受付と担当係の役割を分け、次の確認事項を伝えるなら。"],
    ],
    tryIt:
      "担当を確認してから対応中へ変更し、絞り込みを解除して同じ受付を開き直します。",
  },
  {
    purpose: "read",
    title: "記事を振り返る順番と範囲",
    scene: "category",
    candidates: [
      ["yuhi", "古い記事から経緯をたどるなら。"],
      ["tsutsumi", "分野の最新日を見て必要なまとまりだけ開くなら。"],
    ],
    tryIt: "すべての分野に戻し、古い順に切り替える操作と、分野ごとに開閉する操作を比べます。",
  },
  {
    purpose: "list",
    title: "検索結果を点検する",
    scene: "search",
    candidates: [
      ["hata", "自分が点検した受付に一時的な印を残すなら。"],
      ["nanzan", "状態の内訳から移動先のページを探すなら。"],
    ],
    tryIt: "一件に点検印を付けて別のページを開き、元に戻って印と状態の分布を見比べます。",
  },
  {
    purpose: "compare",
    title: "対象外の数と処理の割合",
    scene: "updated",
    candidates: [
      ["ino", "集計から外れた期間の受付と完了も数えるなら。"],
      ["glass", "対象期間の処理の進み具合を量で読むなら。"],
    ],
    tryIt: "集計期間を半年に広げ、期間外の件数と完了率の変化を見比べます。",
  },
];

function mountSelection(root, purposes, compare) {
  const guide = root.querySelector("#selection");
  const select = guide.querySelector("select");
  const result = guide.querySelector(".selection-result");
  select.innerHTML = Object.entries(purposes)
    .map(
      ([key, label]) =>
        `<optgroup label="${label}">${selectionExamples.map((example, i) => (example.purpose === key ? `<option value="${i}">${example.title}</option>` : "")).join("")}</optgroup>`,
    )
    .join("");

  // 適性と制約は一覧と同じカタログから読む。
  function article(s, reason) {
    return `
      <article>
        <header><img alt="" src="./systems/${s.image ?? s.id + ".webp"}"><h3>${s.name}</h3></header>
        <p><b>${reason}</b></p>
        <p>注意　${s.limit}</p>
        <details><summary>4画面の適性と実画面</summary>
          <h4>用途</h4><p>${s.use}</p>
          <h4>${s.adaptation ? "全体と部品の使い分け" : "4画面を統一するなら"}</h4><p>${s.suite}</p>
          ${s.adaptation ? `<h4>守る原則と変えられる表現</h4><p>${s.adaptation}</p>` : ""}
          <h4>実画面で試す（別タブ）</h4>
          ${Object.entries(comparisonViews)
            .map(
              ([view, name]) =>
                `<p><a href="./systems/?theme=${s.id}&view=${view}" target="_blank" rel="noopener">${name} ↗</a>　${s.observations[view]}</p>`,
            )
            .join("")}
        </details>
      </article>`;
  }
  // 判断例の組み替えで候補から外れた案も、単独で参照できる。
  function showDesign(id) {
    const s = civicSystems.find((item) => item.id === id);
    select.value = "";
    result.innerHTML = `<p class="selection-solo">${s.name}は、上の判断例の候補には含めていません。4画面の適性と実画面を単独で示します。既存案と並べるには、一覧で「比較に追加」を使ってください。</p>
      <div class="choices">${article(s, s.principle)}</div>`;
  }

  function show(index) {
    select.value = index;
    const example = selectionExamples[index];
    const scene = scenarios.find((item) => item.id === example.scene);
    const pair = example.candidates.map(([id]) =>
      civicSystems.find((s) => s.id === id),
    );
    result.innerHTML = `<div class="choices">${pair
      .map((s, i) => article(s, example.candidates[i][1]))
      .join("")}</div>
      <div class="try-pair"><div><strong>${comparisonViews[scene.view]}　／　${scene.name}</strong><p>${example.tryIt}</p></div>
      <button type="button">この2案を比較 →</button></div>`;
    result.querySelector("button").onclick = () => compare(pair, scene);
  }
  select.onchange = () => show(select.value);
  show(0);
  return (purpose, id) => {
    // 同じ案が複数の判断例にあるときは、一覧で選んだ目的を優先する。
    const includesDesign = (example) =>
      example.candidates.some(([key]) => key === id);
    let index = selectionExamples.findIndex(
      (example) => example.purpose === purpose && (!id || includesDesign(example)),
    );
    if (index < 0 && id) index = selectionExamples.findIndex(includesDesign);
    if (index < 0 && !id) return;
    if (index < 0) showDesign(id);
    else show(index);
    if (id) {
      guide.open = true;
      const detail =
        result.querySelectorAll("details")[
          index < 0
            ? 0
            : selectionExamples[index].candidates.findIndex(([key]) => key === id)
        ];
      detail.open = true;
      detail.querySelector("summary").focus();
      detail.closest("article").scrollIntoView({ block: "start" });
    }
  };
}
