"use strict";

// 既存の目的、場面、案のIDを参照。理由は候補ごとの選択条件に絞る。
const selectionExamples = [
  {
    purpose: "read",
    title: "説明を読んで手続きへ進む",
    scene: "article",
    candidates: [
      ["peace", "説明を順に読み、条件を理解してから申請するなら。"],
      ["market", "申請に移った後も、元の記事と相談先を照合するなら。"],
    ],
    tryIt:
      "両案で記事内の申請リンクを開き、説明を読み返すのに必要な操作を比べます。",
  },
  {
    purpose: "read",
    title: "読む人が表示を調整する",
    scene: "search",
    candidates: [
      ["lens", "文字の大きさや明暗差を自分で選ぶ必要があるなら。"],
      ["horizon", "標準の文字で読め、同時に多くの行を照合したいなら。"],
    ],
    tryIt:
      "ミーカガンで「文字を拡大」「くっきり」を試し、受付番号と状態を一度に何件読めるか確かめます。",
  },
  {
    purpose: "input",
    title: "分岐のある申請を途中から続ける",
    scene: "error",
    candidates: [
      ["tree", "相談分野で担当が変わり、行き先を確かめながら入力するなら。"],
      ["alley", "入力を中断し、残った欄や修正箇所を探して戻るなら。"],
    ],
    tryIt:
      "相談方法を窓口に替えて必須欄を確認。スージグヮーの通常画面では入力途中にポータルへ移り、再開の入口を試せます。",
  },
  {
    purpose: "input",
    title: "予定を時刻から確かめる",
    scene: "review",
    candidates: [
      ["tide", "日時を最初に決め、予定の順序に沿って確認するなら。"],
      ["light", "候補が少なく、日付と時刻の組み合わせを一度に選ぶなら。"],
    ],
    tryIt:
      "「入力内容を修正する」で戻り、希望日を保って開始時刻だけを変更します。",
  },
  {
    purpose: "list",
    title: "多数の受付から対象を探す",
    scene: "search",
    candidates: [
      ["blue", "処理状態で件数を絞ってから案件を開くなら。"],
      ["horizon", "受付番号や時刻を列に沿って繰り返し照合するなら。"],
    ],
    tryIt: "未処理に絞り込み、同じ受付番号の詳細を開いて一覧へ戻ります。",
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
      "朝せりの札で符号一覧を開き、同じ符号の中から受付番号で一件を特定します。",
  },
  {
    purpose: "compare",
    title: "分野別の数値を比較する",
    scene: "quarter",
    candidates: [
      ["stand", "受付件数と完了率など、指標を切り替えて差を見るなら。"],
      ["horizon", "複数の指標を同じ表で同時に照らし合わせるなら。"],
    ],
    tryIt: "完了率と受付件数を見比べ、狭い幅でも分母を見失わないか確認します。",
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
    title: "複数の案件や下書きを行き来する",
    scene: "pending",
    candidates: [
      ["casebook", "自分で残した複数件や、未反映の選択を行き来するなら。"],
      ["alley", "直近に開いた案件へ当時の検索条件ごと戻るなら。"],
    ],
    tryIt:
      "別の案件も開き、作業中への追加と直近履歴を比較。うみふぞーの通常画面では電子申請で分野を替え、元の下書きに戻ります。",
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
    purpose: "role",
    title: "用件を整理して担当を探す",
    scene: "category",
    candidates: [
      ["hedge", "一つの用件を一枚の面で選ぶことを重視するなら。"],
      ["tree", "分野別に記事と相談先のつながりを追うなら。"],
    ],
    tryIt: "記事を開き、関連する相談先を見つけて申請へ進みます。",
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

  // 候補の1案。判断例の候補でない案は、理由の代わりに用途を見出しにする。
  function article(s, reason) {
    return `
      <article>
        <header><img alt="" src="./systems/${s.image ?? s.id + ".webp"}"><h3>${s.name}</h3></header>
        <p><b>${reason}</b></p>
        <p>注意　${s.limit}</p>
        <details><summary>4画面の適性と実画面</summary>
          <h4>4画面を統一するなら</h4><p>${s.suite}</p>
          <h4>用途を絞るなら</h4><p>${s.use}</p>
          ${Object.entries(comparisonViews)
            .map(
              ([view, name]) =>
                `<p><a href="./systems/?theme=${s.id}&view=${view}" target="_blank" rel="noopener">${name} ↗</a>　${s.observations[view]}</p>`,
            )
            .join("")}
        </details>
      </article>`;
  }
  // 判断例の候補に含まれない案（Issue #59 で実用画面を追加した7案など）は、1案だけの適性を示す。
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
    const index = selectionExamples.findIndex((e) =>
      id ? e.candidates.some(([key]) => key === id) : e.purpose === purpose,
    );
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
