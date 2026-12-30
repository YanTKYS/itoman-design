const concepts = [
  {
    id: "uminchu",
    name: "海人の航路",
    en: "Sea routes",
    type: "案内板型",
    color: "#184451",
    source: "15661",
    doc: "文化遺産コース",
    idea: "海人工房・資料館で紹介される海人の文化から、必要な場所へ迷わず進むための案内板を考えました。",
    use: "目的の手続きが決まっている人向け。窓口案内を横に置き、お知らせと予約を一望できます。",
  },
  {
    id: "reef",
    name: "珊瑚の庭",
    en: "Coral garden",
    type: "カード型",
    color: "#345a4a",
    source: "15693",
    doc: "自然景勝コース",
    idea: "大度海岸のリーフに広がるサンゴの群生を、関連する情報が小さく集まるカードの配置に写しました。",
    use: "複数の情報から選びたい人向け。分野ごとに区切り、各カードを短時間で見渡せます。",
  },
  {
    id: "rope",
    name: "綱の結び",
    en: "Woven ties",
    type: "掲示板型",
    color: "#823e32",
    source: "31660",
    doc: "糸満大綱引行事開催のお知らせ",
    idea: "糸満大綱引の綱のように、日付と分野を横一列につなげて地域の動きを伝えます。",
    use: "更新を頻繁に確認する人向け。行間を詰めた一覧と短い入力欄で、少ない移動で確認できます。",
  },
  {
    id: "peace",
    name: "祈りの丘",
    en: "Quiet hills",
    type: "読み物型",
    color: "#526a5c",
    source: "15614",
    doc: "平和学習コース",
    idea: "摩文仁で平和について学ぶ道程から、立ち止まって一つずつ読む構成を考えました。",
    use: "落ち着いて案内を読みたい人向け。明朝体と広い余白を使い、本文から予約へ順に進みます。",
  },
  {
    id: "shore",
    name: "潮の輪郭",
    en: "Tidal contours",
    type: "時間軸型",
    color: "#484967",
    source: "15693",
    doc: "自然景勝コース",
    idea: "米須山城海岸から大度海岸へ続く景勝コースを、ひと続きの線をたどる時間軸に置き換えました。",
    use: "日程を追って予定を立てたい人向け。縦線に沿って日付を読み、希望の相談枠を選べます。",
  },
];
const news = [
  [
    "6月12日",
    "くらし",
    "資源回収日のご案内",
    "海辺地区の資源回収は、次回から金曜日です。分別方法は相談窓口でもご案内します。",
  ],
  [
    "6月10日",
    "子育て",
    "絵本のひろばを開催します",
    "交流室で親子向けの読み聞かせを行います。事前予約は不要です。",
  ],
  [
    "6月08日",
    "手続き",
    "くらしの相談窓口を開設します",
    "暮らしの手続きについて、希望の時間帯に相談できます。下のフォームで予約の流れを試せます。",
  ],
];
const opus = window.OPUS?.concepts ?? [];
const groups = [
  { id: "astra", by: "Astra 6.2", note: "Issue #1 / PR #2 の初期試作", items: concepts },
  { id: "opus", by: "Opus", note: "Issue #3 の追加試作（独立した着想）", items: opus },
  { id: "astra63", by: "Astra 6.3", note: "Issue #5 の追加試作", items: window.ASTRA63?.concepts ?? [] },
  { id: "gemini4neon", by: "Gemini 4 Neon", note: "Issue #7 の追加試作", items: window.GEMINI4NEON?.concepts ?? [] },
  {
    id: "kimi-opus",
    by: "Kimi K3（発案）／Opus（設計・実装）",
    short: "Kimi K3／Opus",
    note: "Issue #53 の追加試作。Kimi K3 の事前提案をもとに、Opus（Claude Opus 5.5）が地域資料を確認して設計・実装",
    items: window.KIMIOPUS?.concepts ?? [],
  },
  { id: "coast", by: "Codex", note: "Issue #99 の追加試作。海岸・港・城跡・食文化から", items: coastStudies },
].filter((g) => g.items.length);
const all = groups.flatMap((g) => g.items);
const groupOf = (c) => groups.find((g) => g.items.includes(c));
const badge = (g) => `<span class="by by-${g.id}">${g.by}</span>`;
const main = document.querySelector("main");
const active = all.find(
  (c) => c.id === new URLSearchParams(location.search).get("design"),
);
const link = (c) => "./?design=" + c.id;
const source = (c) =>
  "https://www.city.itoman.lg.jp/site/kankou-navi/" + c.source + ".html";
const num = (i) => String(i + 1).padStart(2, "0");
const art = (c) => c.img ?? "./assets/" + c.id + ".webp";
const card = (c, i, g) =>
  `<a class="card" data-by="${g.id}" href="${link(c)}"><div class="art"><img src="${art(c)}" alt=""><span>${g.short ?? g.by} ${num(i)}</span></div><div class="cardbody"><small>${c.en.toUpperCase()}</small><h4>${c.name}</h4><div class="cardend"><span>${c.type}</span><b aria-hidden="true">↗</b></div></div></a>`;
const researchNote = (c) =>
  c.refs
    ? `<details><summary>${c.name}の設計と出典</summary><p>${c.idea} ${c.use}</p><ul>${c.refs.map((r) => `<li><a href="${r.url}">${r.label} ↗</a></li>`).join("")}</ul></details>`
    : c.sources
      ? `<details><summary>${c.name}の設計と出典</summary><p>${c.idea} ${c.use}</p><ul>${c.sources.map((k) => `<li><a href="${window.OPUS.sources[k].url}">${window.OPUS.sources[k].label} ↗</a></li>`).join("")}</ul></details>`
      : `<details><summary>${c.name}の設計と出典</summary><p>${c.idea} ${c.use}</p><a href="${source(c)}">糸満市「${c.doc}」 ↗</a></details>`;
const switcher = (c) =>
  `<div class="switcher"><a href="./#collection">← 一覧</a><button type="button" class="switch-toggle" aria-expanded="false" aria-controls="switch-list">意匠を切り替える</button><div id="switch-list">${groups.map((g) => `<nav aria-label="${g.by} の意匠を切り替える">${badge(g)}${g.items.map((x) => `<a href="${link(x)}" ${x === c ? 'aria-current="page"' : ""}>${x.name}</a>`).join("")}</nav>`).join("")}</div></div>`;
function gallery() {
  main.innerHTML = `<section class="hero"><div class="intro"><p class="eyebrow"><i></i> ITOMAN DESIGN STUDIES</p><h1>糸満の風土を、<br>画面のかたちに。</h1><p class="lead">糸満の海と暮らしから着想した行政UIのデザイン研究。<br>目的から${civicSystems.length}案を探し、同じ場面で2案の実用画面を比べられます。</p><div class="study-links"><a class="cta" href="#systems">統一${civicSystems.length}案を探す・比べる <span>↓</span></a><a href="#collection">個別デザイン研究 ${all.length}案 ↓</a></div></div><figure class="cover"><img src="./assets/uminchu.webp" alt="深い青緑の海に帆を張る二艘の舟と黄土色の太陽を描いた版画風の図案"><figcaption><span>図版 01　海人の航路</span><small>ITOMAN, OKINAWA</small></figcaption></figure></section>
 <section id="systems" aria-labelledby="systems-title"></section>
 <section id="collection"><div class="sectionhead"><div><p class="eyebrow">DESIGN COLLECTION</p><h2>個別デザイン研究</h2></div><span>全 ${all.length} 案</span></div><nav class="group-links" aria-label="制作グループへ移動">${groups.map(g => `<a href="#group-${g.id}">${g.by} ↓</a>`).join("")}</nav>${groups.map((g) => `<section class="group" aria-labelledby="group-${g.id}"><div class="grouphead"><h3 id="group-${g.id}">${badge(g)}${g.items.length}つの意匠</h3><p>${g.note}</p></div><div class="cards">${g.items.map((c, i) => card(c, i, g)).join("")}</div></section>`).join("")}</section>
 <section id="research"><div class="sectionhead"><div><p class="eyebrow">FIELD NOTES</p><h2>研究ノート</h2></div></div><p>市の公開資料を読み、地域の特徴を文字・余白・情報の並べ方に取り入れました。画面内の行政情報はすべて架空です。</p>${groups.map((g) => `<h3 class="notehead">${badge(g)}${g.items.length}案の設計と出典</h3>${g.items.map(researchNote).join("")}`).join("")}</section>`;
}
function citizen(c) {
  document.body.dataset.design = c.id;
  document.title = c.name + "｜糸満意匠室";
  main.innerHTML = `${switcher(c)}
 <section class="designintro"><div><p class="eyebrow">制作：${groupOf(c).by}　/　STUDY ${num(groupOf(c).items.indexOf(c))}　/　${c.en.toUpperCase()}</p><h1>${c.name}</h1><p>${c.use}</p></div><img alt="" src="${art(c)}"></section>
 <div class="demo"><header class="demohead"><div><small>架空の行政情報・操作体験用</small><h2>くらしの窓口</h2></div><nav aria-label="窓口メニュー"><a href="#news">お知らせ</a><a href="#reserve">相談を予約</a></nav></header>
 <div class="services"><section id="news"><h3>地域のお知らせ</h3><div class="notices">${news.map(([date, tag, title, body]) => `<details><summary><small>${date}　/　${tag}</small><strong>${title}</strong></summary><p>${body}</p></details>`).join("")}</div></section>
 <section id="reserve"><h3>くらしの相談予約</h3><p>希望の相談内容と時間帯を選んでください。</p><form><label>相談内容<select id="topic" required><option value="">選んでください</option><option>暮らしの手続き</option><option>子育ての相談</option><option>資源の分別</option></select></label><label>希望の時間帯<select id="slot" required><option value="">選んでください</option><option>午前（9時〜12時）</option><option>午後（13時〜16時）</option></select></label><button>予約内容を確認する →</button></form><div id="review" hidden><h4>予約内容の確認</h4><p id="summary"></p><p>模擬予約の確認はここまでです。入力内容は送信されません。</p><button id="edit" type="button">選び直す</button></div></section></div></div>
 <section class="note"><h2>意匠の背景</h2><p>${c.idea}</p><a href="${source(c)}">糸満市「${c.doc}」 ↗</a></section>`;
  const form = main.querySelector("form"),
    review = document.querySelector("#review"),
    edit = document.querySelector("#edit");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.querySelector("#summary").textContent = [
      form.querySelector("#topic").value,
      form.querySelector("#slot").value,
    ].join(" ／ ");
    form.hidden = true;
    review.hidden = false;
    edit.focus();
  });
  edit.addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
    const first = form.querySelector("select");
    const packet = first.closest(".packet");
    if (packet) packet.open = true;
    first.focus();
  });
}
if (active && groupOf(active).id === "coast") {
  citizen(active);
  mountCoastStudy(main, active);
} else if (active && groupOf(active).id === "kimi-opus")
  window.KIMIOPUS.render(active, { main, news, switcher: switcher(active) });
else if (active && groupOf(active).id === "gemini4neon")
  window.GEMINI4NEON.render(active, { main, news, switcher: switcher(active) });
else if (active && groupOf(active).id === "astra63")
  window.ASTRA63.render(active, { main, news, switcher: switcher(active), source: source(active) });
else if (active && groupOf(active).by === "Opus")
  window.OPUS.render(active, { main, news, switcher: switcher(active) });
else if (active) citizen(active);
else {
  gallery();
  mountGallery(document.querySelector("#systems"));
}
main.addEventListener("click", (e) => {
  const toggle = e.target.closest(".switch-toggle");
  toggle?.setAttribute(
    "aria-expanded",
    toggle.getAttribute("aria-expanded") !== "true",
  );
});
if (location.hash)
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
