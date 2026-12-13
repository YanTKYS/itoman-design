"use strict";

function mountGallery(root) {
  const purposes = {
    read: "案内・読解",
    input: "条件選択・入力",
    list: "一覧・照合",
    compare: "比較・判断",
    progress: "進捗・状態把握",
    resume: "再開・並行作業",
    change: "変更・例外",
    role: "役割・引き継ぎ",
  };
  const chosen = new Set();
  const initialOnly = civicSystems.filter((s) => s.practical === false).length;
  const development = civicSystems.filter((s) => s.developmentSkill).length;
  const designs = () =>
    [...chosen].map((id) => civicSystems.find((s) => s.id === id));
  const normalize = (text) =>
    text
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const index = civicSystems.map((s) =>
    normalize(
      [
        s.name,
        s.en,
        s.principle,
        s.motif,
        s.overview.split("。")[0],
        s.use,
        s.suite,
        s.limit,
        ...s.purposes.map((key) => purposes[key]),
      ].join(" "),
    ),
  );
  function card(s, i) {
    const url = `./systems/?theme=${s.id}`;
    // 実用画面のない初期試作は、比較・適性・実用画面への導線を出さない。
    const initial = s.practical === false;
    const skillStatus = s.developmentSkill
      ? '<p class="initial-tag"><b>Skill 開発版</b>v0.2.0 で配布予定</p>'
      : "";
    return `<article class="study-card">
      <a class="system-link" href="${url}">
        <div class="plate"><img alt="" src="./systems/${s.image ?? s.id + ".webp"}"><span>${String(i + 1).padStart(2, "0")}</span></div>
        <div class="system-info">
          <div class="motif">${s.motif}<span class="palette">${s.palette.map((color) => `<i style="background:${color}"></i>`).join("")}</span></div>
          <h3>${s.name}</h3><p>${s.principle}</p>
        </div>
      </a>
      <dl><div><dt>用途</dt><dd>${s.use}</dd></div><div><dt>制約</dt><dd>${s.limit}</dd></div></dl>
      ${
        initial
          ? `<p class="initial-tag"><b>初期試作のみ</b>実用画面は未実装</p>
      <div class="card-tools"><a href="${url}&view=guide" aria-label="${s.name}の設計と部品">設計と部品 →</a></div>`
          : `${skillStatus}<button type="button" class="fit-link" data-fit="${s.id}" aria-label="${s.name}の4画面の適性を見る">4画面の適性を見る ↑</button>
      <div class="card-tools">
        <button type="button" data-pick="${s.id}" aria-label="${s.name}を比較に追加" aria-pressed="false">比較に追加</button>
        <a href="${url}&view=portal" aria-label="${s.name}の実用画面">実用画面 →</a>
      </div>`
      }
    </article>`;
  }
  root.innerHTML = `
    <div class="sectionhead"><div><p class="eyebrow">CIVIC DESIGN SYSTEMS</p>
    <h2 id="systems-title">統一デザインシステム</h2></div><span>全 ${civicSystems.length} 案</span></div>
    <p>図版から初期試作へ。2案を選ぶと、同じ場面で実用画面を操作できます。${initialOnly ? `「初期試作のみ」の${initialOnly}案は実用画面と Skill がなく、比較の対象外です。` : ""}</p>
    <p><a target="_blank" rel="noopener" href="https://github.com/YanTKYS/itoman-design#agent-skills">Agent Skills の一覧と使い方 ↗</a>　公開版 v0.1.0 は18案。main の開発版は全${civicSystems.length}案で、追加${development}案は v0.2.0 で正式配布予定です。</p>
    <p class="research-note">用途・制約と比較の判断例は個人研究での設計上の見立てです。利用者調査は行っていません。</p>
    <div class="finder" role="search" aria-label="統一デザインシステムを探す">
      <div class="search-line">
        <label for="study-search">キーワード</label>
        <input type="search" id="study-search" autocomplete="off" placeholder="例　日付、表示密度、条件の集約">
        <button type="button" id="clear-search">条件をクリア</button>
      </div>
      <div class="purposes" role="group" aria-label="目的で絞り込む">
        ${Object.entries({ all: "すべて", ...purposes })
          .map(
            ([key, label]) =>
              `<button type="button" data-purpose="${key}" aria-pressed="${key === "all"}">${label}</button>`,
          )
          .join("")}
      </div>
    </div>
    <details id="selection">
      <summary>目的別の選び方　<span>${selectionExamples.length}の判断例から2案を比較</span></summary>
      <p>候補は比較の一例です。順位や公式の推奨ではありません。</p>
      <label for="goal">重視すること</label>
      <select id="goal"></select>
      <div class="selection-result"></div>
      <p>ガイドの候補は一覧の検索・選択とは別です。実画面は別タブで初期状態から開きます。</p>
      <button type="button" id="end-guide">ガイドを閉じて一覧へ ↓</button>
    </details>
    <div class="result-line"><strong role="status" id="study-count"></strong><span>比較候補は絞り込み後も残ります</span></div>
    <div class="study-results">
      <div class="system-grid">${civicSystems.map(card).join("")}</div>
      <p id="no-designs" hidden>該当する案がありません。キーワードや目的を変更してください。</p>
      <div class="shortlist" hidden>
        <div id="candidates" aria-live="polite"></div>
        <button type="button" id="start-pair">2案を比較 →</button>
      </div>
    </div>
    <dialog id="pair" aria-labelledby="pair-title"></dialog>`;
  const search = root.querySelector("#study-search");
  const cards = root.querySelectorAll(".study-card");
  const tray = root.querySelector(".shortlist");
  const start = root.querySelector("#start-pair");
  const guide = root.querySelector("#selection");
  const choose = mountSelection(root, purposes, (pair, scene) =>
    openComparison(root.querySelector("#pair"), pair, scene),
  );
  let returnTo;
  root.querySelector("#end-guide").onclick = () => {
    guide.open = false;
    (returnTo && returnTo.offsetWidth
      ? returnTo
      : guide.querySelector("summary")
    ).focus();
  };
  let purpose = "all";
  function filter() {
    const words = normalize(search.value).trim().split(/\s+/);
    let count = 0;
    cards.forEach((card, i) => {
      card.hidden =
        !(purpose === "all" || civicSystems[i].purposes.includes(purpose)) ||
        !words.every((word) => index[i].includes(word));
      if (!card.hidden) count++;
    });
    for (const button of root.querySelectorAll("[data-purpose]"))
      button.setAttribute("aria-pressed", button.dataset.purpose === purpose);
    root.querySelector("#study-count").textContent =
      `${count}案を表示 ／ 全${cards.length}案`;
    root.querySelector("#no-designs").hidden = count > 0;
  }
  function updateSelection() {
    for (const button of root.querySelectorAll("[data-pick]")) {
      const selected = chosen.has(button.dataset.pick);
      button.setAttribute("aria-pressed", selected);
      button.textContent = selected ? "✓ 選択中" : "比較に追加";
      button.disabled = chosen.size === 2 && !selected;
    }
    tray.hidden = chosen.size === 0;
    start.disabled = chosen.size !== 2;
    root.querySelector("#candidates").innerHTML = `
      <span>${chosen.size === 2 ? "比較候補" : "あと1案"}</span>
      ${designs()
        .map(
          (s) =>
            `<button type="button" data-remove="${s.id}" aria-label="${s.name}を候補から外す">${s.name} ×</button>`,
        )
        .join("")}`;
  }
  search.addEventListener("input", filter);
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { purpose: key, pick, remove } = button.dataset;
    if (button.dataset.fit) {
      returnTo = button;
      choose(purpose, button.dataset.fit);
    } else if (key || button.id === "clear-search") {
      returnTo = null;
      choose(key);
      if (!key) {
        search.value = "";
        search.focus();
      }
      purpose = key || "all";
      filter();
    } else if (pick || remove) {
      if (!chosen.delete(pick || remove) && chosen.size < 2) chosen.add(pick);
      updateSelection();
      if (remove) {
        const next =
          tray.querySelector("[data-remove]") ||
          root.querySelector(
            `.study-card:not([hidden]) [data-pick="${remove}"]`,
          );
        (next || search).focus();
      }
      if (chosen.size === 2) start.focus({ preventScroll: true });
    }
  });
  filter();
  start.onclick = () => openComparison(root.querySelector("#pair"), designs());
}

function openComparison(dialog, pair, initial = scenarios[0]) {
  const shortNames = {
    portal: "ポータル",
    apply: "電子申請",
    office: "庁内業務",
    dashboard: "集計",
  };
  const narrow = matchMedia("(max-width: 960px)");
  let current = initial;
  let side = 0;
  let expanded = false;
  dialog.innerHTML = `
    <div class="pair-head">
      <h2 id="pair-title">実用画面を比べる</h2>
      <button type="button" id="close-pair" autofocus>一覧に戻る ×</button>
    </div>
    <div class="scene-controls">
      <div class="scene-views" role="group" aria-label="画面を切り替える">
        ${Object.entries(comparisonViews)
          .map(
            ([view, name]) =>
              `<button type="button" data-screen="${view}" aria-label="${name}"><span>${name}</span><span>${shortNames[view]}</span></button>`,
          )
          .join("")}
      </div>
      <label for="scene">場面</label><select id="scene"></select>
      <button type="button" id="restart" aria-label="2案を開始条件に戻す">↺ 条件に戻す</button>
    </div>
    <div class="instructions">
      <p aria-live="polite"><b>開始条件（架空）　</b><span id="scene-description"></span></p>
      <p>各案は独立して操作できます。画面・場面の変更で両案をリセット。通常画面は別タブで初期状態から開きます。</p>
    </div>
    <div class="side-choice" role="group" aria-label="表示する候補">
      ${pair.map((s, i) => `<button type="button" data-side="${i}">${s.name}</button>`).join("")}
      <button type="button" id="both">2案を並べる</button>
    </div>
    <div class="panes">
    ${pair
      .map(
        (s, i) => `<section class="pane" aria-label="${s.name}">
      <div class="pane-head">
        <img alt="" src="./systems/${s.image ?? s.id + ".webp"}">
        <h3>${s.name}</h3>
        <button type="button" data-widen="${i}" aria-label="${s.name}を広げる">広げる</button>
        <a target="_blank" rel="noopener">通常画面 ↗</a>
      </div>
      <details><summary>${s.principle}</summary><p>用途　${s.use}<br>制約　${s.limit}</p></details>
      <div class="canvas"></div>
    </section>`,
      )
      .join("")}
    </div>`;
  const select = dialog.querySelector("#scene");
  const panels = dialog.querySelectorAll(".pane");
  const show = () => {
    const single = narrow.matches || expanded;
    dialog.classList.toggle("single", single);
    panels.forEach((panel, i) => {
      panel.hidden = single && side !== i;
      dialog
        .querySelector(`[data-side="${i}"]`)
        .setAttribute("aria-pressed", side === i);
    });
  };
  function apply(scene) {
    current = scene;
    dialog.scrollTop = 0;
    dialog
      .querySelectorAll("[data-screen]")
      .forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          button.dataset.screen === scene.view,
        ),
      );
    select.innerHTML = scenarios
      .filter((s) => s.view === scene.view)
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join("");
    select.value = scene.id;
    // 手動で同じ組み合わせを選んだときも、該当する場面だけ判断例の操作を案内する。
    const example = selectionExamples.find(
      (e) =>
        e.scene === scene.id &&
        e.candidates.every(([id]) => pair.some((s) => s.id === id)),
    );
    dialog.querySelector("#scene-description").textContent =
      scene.condition +
      "　" +
      (example?.tryIt ?? scene.point) +
      (pair.some((s) => s.id === "traces") && scene.note ? scene.note : "");
    // 新しい文書で共通の開始条件を再現。片方を広げるときは両方の文書を保持する。
    panels.forEach((panel, i) => {
      const url = `./systems/?theme=${pair[i].id}&view=${scene.view}`;
      panel.querySelector("a").href = url;
      const frame = document.createElement("iframe");
      frame.title = `${pair[i].name}・${comparisonViews[scene.view]}・${scene.name}`;
      frame.src = url + "&scene=" + scene.id;
      panel.querySelector(".canvas").replaceChildren(frame);
    });
  }
  dialog.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { screen, widen, side: chosenSide } = button.dataset;
    if (button.id === "close-pair") dialog.close();
    else if (button.id === "restart") apply(current);
    else if (screen && screen !== current.view)
      apply(scenarios.find((s) => s.view === screen));
    else if (widen !== undefined || chosenSide !== undefined) {
      side = Number(widen ?? chosenSide);
      if (widen !== undefined) expanded = true;
      show();
      if (expanded) dialog.querySelector(`[data-side="${side}"]`).focus();
    } else if (button.id === "both") {
      expanded = false;
      show();
      panels[side].querySelector("button").focus();
    }
  };
  select.onchange = () => apply(scenarios.find((s) => s.id === select.value));
  narrow.addEventListener("change", show);
  dialog.onclose = () => {
    dialog.onclick = null;
    narrow.removeEventListener("change", show);
    dialog.replaceChildren();
  };
  dialog.showModal();
  show();
  apply(current);
}
