"use strict";

// 比較条件の共有。URLに載せるのは「2案（左右の順）」と「場面」だけで、画面種別は場面から決まる。
// 入力値や操作の途中経過は載せず、開くと場面の開始条件から表示する。
const sharedParams = ["compare", "scene"];
function shareUrl(pair, scene) {
  const rest = new URLSearchParams(location.search);
  sharedParams.forEach((key) => rest.delete(key));
  const url = new URL(location.href);
  const others = rest.toString();
  url.search = `${others ? others + "&" : ""}compare=${pair.map((s) => s.id).join(",")}&scene=${scene.id}`;
  url.hash = "systems";
  return url;
}
function plainUrl() {
  const url = new URL(location.href);
  sharedParams.forEach((key) => url.searchParams.delete(key));
  return url;
}
// URLから比較条件を読む。指定がなければ null、不正なら理由つきの { error }。
function readShare() {
  const params = new URLSearchParams(location.search);
  if (!sharedParams.some((key) => params.has(key))) return null;
  const shown = (text) => `「${String(text).slice(0, 30)}」`;
  const ids = (params.get("compare") ?? "").split(",");
  if (ids.length !== 2 || ids.some((id) => !id))
    return { error: "比較する案は、案IDを2つ（例：compare=blue,arasaki）指定してください。" };
  if (ids[0] === ids[1]) return { error: "同じ案どうしは比較できません。" };
  const pair = [];
  for (const id of ids) {
    const design = civicSystems.find((s) => s.id === id);
    if (!design) return { error: `案ID${shown(id)}は存在しません。` };
    if (design.practical === false)
      return { error: `${design.name}は実用画面がなく、比較の対象外です。` };
    pair.push(design);
  }
  const scene = scenarios.find((s) => s.id === params.get("scene"));
  if (!scene)
    return {
      error: params.has("scene") && params.get("scene")
        ? `場面${shown(params.get("scene"))}は存在しません。`
        : "場面（例：scene=error）が指定されていません。",
    };
  return { pair, scene };
}
// いま開いている比較（ダイアログの中身とURLの後始末）。
let comparison = null;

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
  const development = civicSystems.filter(s => s.development).length;
  const published = civicSystems.filter(s => s.skill !== false && !s.development).length;
  const initialOnly = civicSystems.filter((s) => s.practical === false).length;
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
          : `<button type="button" class="fit-link" data-fit="${s.id}" aria-label="${s.name}の4画面の適性を見る">4画面の適性を見る ↑</button>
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
    <p><a target="_blank" rel="noopener" href="https://github.com/YanTKYS/itoman-design#agent-skills">Agent Skills の一覧と使い方 ↗</a>　<a target="_blank" rel="noopener" href="https://github.com/YanTKYS/itoman-design/releases/tag/${skillRelease}">正式配布版 ${skillRelease} ↗</a> に${published === civicSystems.length ? "全" : ""}${published}案を収録しています。${development ? `開発版は${development}案です。` : ""}</p>
    <p class="research-note">用途・制約と比較の判断例は個人研究での設計上の見立てです。利用者調査は行っていません。</p>
    <p class="share-notice" id="share-notice" role="status" hidden></p>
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

  // 共有URL（?compare=案,案&scene=場面）から比較を開く。一覧の選択・検索・目的は変えない。
  const dialog = root.querySelector("#pair");
  const notice = root.querySelector("#share-notice");
  function openShared() {
    const shared = readShare();
    if (!shared) return;
    if (shared.error) {
      notice.textContent = `共有された比較条件を開けませんでした。${shared.error}通常の一覧を表示しています。`;
      notice.hidden = false;
      history.replaceState(history.state, "", plainUrl());
      return;
    }
    notice.hidden = true;
    openComparison(dialog, shared.pair, shared.scene, history.state?.compare ? "history" : "url");
  }
  // 戻る・進むでは、URLに合わせて比較を閉じる・開く。履歴は増やさない。
  window.addEventListener("popstate", () => {
    const shared = readShare();
    if (comparison) {
      comparison.end(false);
      dialog.close();
    }
    if (shared) openShared();
    else notice.hidden = true;
  });
  openShared();
}

function openComparison(dialog, pair, initial = scenarios[0], how = "push") {
  // 前の比較が残っていれば、URLには触れず片付ける。
  comparison?.end(false);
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
  const usage =
    "各案は独立して操作できます。画面・場面の変更で両案をリセット。通常画面は別タブで初期状態から開きます。";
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
      <p class="usage">${usage}</p>
    </div>
    <div class="share">
      <button type="button" id="copy-url">比較URLをコピー</button>
      <span id="copy-status" role="status"></span>
      <details id="share-detail"><summary>使い方と共有される範囲</summary>
        <label for="share-url">比較URL</label>
        <input id="share-url" readonly>
        <p>共有されるのは2案（左右の順）と場面だけです。入力値・操作の途中経過・片側の拡大は含まれず、URLを開くと開始条件から表示します。</p>
        <p class="usage-detail">${usage}</p>
      </details>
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
  const shareInput = dialog.querySelector("#share-url");
  const copyStatus = dialog.querySelector("#copy-status");
  shareInput.onfocus = () => shareInput.select();
  async function copyUrl() {
    const text = shareInput.value;
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = "コピーしました。";
      return;
    } catch {
      // クリップボードAPIが使えない環境では、選択してコピーを試す。
    }
    dialog.querySelector("#share-detail").open = true;
    shareInput.focus();
    shareInput.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    copyStatus.textContent = copied
      ? "コピーしました。"
      : "コピーできませんでした。上のURLを選んでコピーしてください。";
  }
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
    // 画面・場面の切替ではURLだけ更新し、履歴は増やさない。
    const url = shareUrl(pair, scene).href;
    history.replaceState(history.state, "", url);
    shareInput.value = url;
    copyStatus.textContent = "";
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
    else if (button.id === "copy-url") copyUrl();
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
  const session = {
    // 片付ける。leave が真なら、比較用のURLも一覧のURLへ戻す。
    end(leave) {
      if (session.done) return;
      session.done = true;
      if (comparison === session) comparison = null;
      dialog.onclick = null;
      narrow.removeEventListener("change", show);
      dialog.replaceChildren();
      if (!leave) return;
      // 比較を開くときに積んだ履歴は戻って消し、URLから直接開いた場合は置き換える。
      if (history.state?.compare) history.back();
      else history.replaceState(null, "", plainUrl());
    },
  };
  comparison = session;
  dialog.onclose = () => session.end(true);
  if (how === "push") history.pushState({ compare: true }, "", shareUrl(pair, current));
  dialog.showModal();
  show();
  apply(current);
}
