/*
 * Opus による糸満市の行政UIデザイン5案（Issue #3）
 * - お知らせ3件と相談予約（相談内容・時間帯 → 確認 → 選び直し）は Astra 案と同じ架空データ
 * - 入力内容はどこにも送信しない
 * - app.js から window.OPUS.render() で呼び出す
 */
(() => {
  "use strict";

  // Astra 案のフォームと同じ選択肢（比較条件をそろえる）
  const TOPICS = ["暮らしの手続き", "子育ての相談", "資源の分別"];
  const SLOTS = ["午前（9時〜12時）", "午後（13時〜16時）"];

  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (m) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m],
    );
  const pick = (form, name) =>
    form.querySelector(`input[name="${name}"]:checked`)?.value || "";
  const summary = (t, s) => `${t} ／ ${s}`;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollTo = (el) =>
    el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  const focusFirstChoice = (form) =>
    (
      form.querySelector('input[name="topic"]:checked') ||
      form.querySelector('input[name="topic"]')
    ).focus();

  /* ---------- 出典 ---------- */
  const CITY = "https://www.city.itoman.lg.jp";
  const SRC = {
    gaiyou: {
      label: "沖縄県「市町村別概要（令和3年度）糸満市」（基本理念、市の花・木・魚、祭り、沿革）",
      url: "https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/016/769/sityousonbetugaiyou_6_r3.pdf",
    },
    vision: {
      label: "沖縄県資料「糸満市の将来像の実現に向けて」（総合計画の将来像、風景づくり計画、地区別テーマ）",
      url: "https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/012/838/03_3nd_shiryou3_05_itoman.pdf",
    },
    symbol: { label: "糸満市「糸満市のシンボル」", url: `${CITY}/site/kankou-navi/19766.html` },
    about: { label: "糸満市「糸満市について」", url: `${CITY}/site/kankou-navi/16480.html` },
    uminchu: { label: "糸満市「海人のまちめぐりコース」", url: `${CITY}/site/kankou-navi/15728.html` },
    hakugin: { label: "糸満市「白銀堂」", url: `${CITY}/site/kankou-navi/1822.html` },
    tsunahiki: { label: "糸満市「糸満の綱引き行事」", url: `${CITY}/site/kankou-navi/15741.html` },
    tsuna2026: {
      label: "糸満市「令和８年度 糸満大綱引行事開催のお知らせ」",
      url: `${CITY}/site/kankou-navi/31660.html`,
    },
    kanko: {
      label: "糸満市「観光振興基本計画」第2章（海人文化・旧暦文化）",
      url: `${CITY}/uploaded/attachment/4174.pdf`,
    },
    harley: {
      label: "琉球新報「糸満ハーレーの季節到来 夜明け前に鉦の音」",
      url: "https://ryukyushimpo.jp/news/entry-3154683.html",
    },
    mikagan: {
      label: "琉球新報「糸満海人工房・資料館」新館開館の記事（ミーカガン）",
      url: "https://ryukyushimpo.jp/news/prentry-225506.html",
    },
    gyogu: {
      label: "琉球新報「『糸満の漁具』国の民俗文化財へ」",
      url: "https://ryukyushimpo.jp/news/entry-4982345.html",
    },
  };

  /* ---------- 5案の概要 ---------- */
  const concepts = [
    {
      id: "o-suji",
      name: "スージグヮー",
      sub: "路地の道しるべ",
      en: "Alleyway guideposts",
      type: "路地歩き型",
      img: "./assets/opus/suji.svg",
      lead: "石垣の路地を曲がるたびに次の景色が開け、突き当たりに海が見える。その歩き方を、読む・選ぶ・確かめるの順路にしました。",
      idea: "県資料にある糸満地区のまちづくりテーマ「海の文化薫るまちづくり〜スージ小を活かした細街路の整備〜」と、白銀堂・黄金森・山巓毛を緑でつなぐ構想から。石垣と赤瓦に挟まれた細い路地（スージグヮー）を歩く体験を、画面の進み方に置き換えました。",
      design: "一度に全部を見せず、曲がり角ごとに一つの話題・一つの問いを置きます。左の「路地図」で現在地を常に示し、どの角にも戻れます。確認の場面は路地の突き当たりとし、沖縄の丁字路に置かれる石敢當の石碑の前で立ち止まって確かめる構成です。",
      use: "手続きに慣れていない人、順番に案内されたい人向け。窓口での対面案内のように、一本道で迷わず進めます。",
      sources: ["vision", "uminchu", "hakugin"],
    },
    {
      id: "o-tsuna",
      name: "大綱",
      sub: "ふたつをつなぐ",
      en: "The great rope",
      type: "両側結合型",
      img: "./assets/opus/tsuna.svg",
      lead: "相談内容の綱と、時間帯の綱。二本を中央で結ぶと、予約内容がひとつに決まります。",
      idea: "旧暦8月15日に糸満ロータリーから白銀堂の間で行われる糸満大綱引と、沖縄の大綱引で雄綱・雌綱の輪をカヌチ棒で貫いて一本にする結びの瞬間から。第5次総合計画の将来像「つながりを深めチャレンジするまち糸満市」を重ねました。",
      design: "画面を左右二つの組に分け（狭い画面では上下）、中央を一本の綱が走ります。予約では左右の条件がそろうと綱の端が中央に寄り、「結ぶ」で確認、「ほどく」で選び直し。選んだ組み合わせが一目で分かることと、力強い太字の見出しで遠くからも読めることを優先しました。",
      use: "二つの条件を組み合わせて決める手続き（窓口×時間、施設×日程など）。イベント告知や大画面の窓口端末にも。",
      sources: ["tsunahiki", "tsuna2026", "vision"],
    },
    {
      id: "o-koyomi",
      name: "日日のこよみ",
      sub: "ひびのこよみ",
      en: "Everyday almanac",
      type: "日めくり型",
      img: "./assets/opus/koyomi.svg",
      lead: "一年中咲き続ける市の花・日日草と、旧暦とともにある海人のくらし。「いつ」を入口にした窓口です。",
      idea: "手軽に育てられ年中咲き続けることから名づけられた市の花・日日草と、ハーレー（旧暦5月4日）や大綱引（旧暦8月15日）のように旧暦で営まれる行事から。家々に掛かる日めくり暦のように、日付から情報に入る行政UIを考えました。",
      design: "日付を画面でいちばん大きな文字にし、お知らせを一日一枚の暦として並べます。新暦に曜日と旧暦を添え、地域の行事暦と行政の予定を同じ紙面で読めるようにしました。予約は暦を一枚ずつめくって進み、時間帯は時刻表の帯で選びます。狭い画面では暦を横にめくります。",
      use: "行事・回収日・講座など日付が要の情報。暦の見た目になじみのある高齢の方や、予定を立てて動く人向け。",
      sources: ["symbol", "gaiyou", "kanko", "tsuna2026", "harley"],
    },
    {
      id: "o-megane",
      name: "ミーカガン",
      sub: "はっきり見える窓口",
      en: "Clear-sight goggles",
      type: "見やすさ調整型",
      img: "./assets/opus/megane.svg",
      lead: "海の中をはっきり見るための眼鏡を、行政の情報をはっきり読むための道具に。見え方は自分で調整できます。",
      idea: "「糸満のエジソン」とも呼ばれた海人・玉城保太郎が発明したと伝えられる水中眼鏡ミーカガンから。海人の暮らしの工夫から生まれた「よく見える」道具を、誰もが行政情報を読み取れることの比喩にしました。",
      design: "装飾より「見えること」。用件から入るタスク先行の構成、折りたたまない本文、大きく押しやすい選択肢、二重のフォーカス枠。画面の「レンズ」で文字の大きさ・くっきり表示（高コントラスト）・ふりがなを利用者が切り替えられます。モバイルではレンズを親指の届く下端に置きます。",
      use: "高齢の方、見えにくさのある方、日本語を学んでいる方を含む、すべての利用者の標準画面。窓口のタブレット案内にも。",
      sources: ["mikagan", "gyogu", "kanko"],
    },
    {
      id: "o-gaju",
      name: "ガジュマル",
      sub: "根と枝の窓口",
      en: "Banyan roots",
      type: "枝分かれ型",
      img: "./assets/opus/gajumaru.svg",
      lead: "幹から枝へ、枝から葉へ。選ぶたびに枝が伸び、いまどこにいるかが線でたどれる窓口です。",
      idea: "常緑で根をしっかり張る姿に「確かな基盤の上に発展したい」という願いを込めた市の木ガジュマルと、地域ごとに歴史と文化を育んできた1町5村が合わさった市の成り立ちから。気根が幹に合わさって太くなる姿を、情報の構造に重ねました。",
      design: "情報を「幹（窓口）→枝（分野）→葉（個別の情報）」の樹形で見せます。予約では相談内容の枝を選ぶと時間帯の小枝が伸びる決定木として操作し、確認では幹から葉までの道筋をそのまま示します。足元には窓口を支える6つの地域を根として描きました。",
      use: "選択肢が分岐する手続き（制度の該当確認、窓口の振り分けなど）。全体像と現在地を同時に把握したい人向け。",
      sources: ["symbol", "about", "gaiyou"],
    },
  ];

  /* ---------- 共通部品 ---------- */
  const by = (c) =>
    `<p class="op-by">制作：Opus　／　STUDY O${concepts.indexOf(c) + 1}　／　${esc(c.en.toUpperCase())}</p>`;

  const notes = (c) => `<section class="op-notes" aria-labelledby="op-notes-h"><div class="op-in">
  <h2 id="op-notes-h">意匠の背景</h2>
  <dl>
    <div><dt>着想</dt><dd>${c.idea}</dd></div>
    <div><dt>設計思想</dt><dd>${c.design}</dd></div>
    <div><dt>適した用途</dt><dd>${c.use}</dd></div>
    <div><dt>出典</dt><dd><ul>${c.sources
      .map((k) => `<li><a href="${SRC[k].url}" rel="noopener">${esc(SRC[k].label)} ↗</a></li>`)
      .join("")}</ul></dd></div>
  </dl>
  <p class="op-disclaimer">個人による非公式のデザイン研究です（制作担当：Opus）。画面内の行政情報・予約はすべて架空で、入力内容は送信されません。図版はこの試作のために作成したもので、市章や写真は使用していません。</p>
</div></section>`;

  const kicker = `<small class="op-kicker">架空の行政情報・操作体験用</small>`;
  // 縦書きの見た目を、縦組み用フォントの有無に左右されないよう1文字ずつ積んで作る
  const tate = (t) => [...t].map((ch) => `<span>${ch}</span>`).join("");

  /* =========================================================
   * O1 スージグヮー
   * ======================================================= */
  function suji(c, news) {
    const opts = (name, list) =>
      list
        .map(
          (v, i) =>
            `<label class="suji-opt"><input type="radio" name="${name}" value="${esc(v)}"><span><i aria-hidden="true">${"一二三"[i]}</i>${esc(v)}</span></label>`,
        )
        .join("");
    return `
<header class="suji-hero"><div class="op-in suji-hero-in">
  <div class="suji-hero-text">${by(c)}
    <h1>${c.name}<small>${c.sub}</small></h1>
    <p>${c.lead}</p>
  </div>
  <img class="suji-hero-art" src="${c.img}" alt="">
</div></header>
<div class="op-site suji-site"><div class="op-in">
  <div class="suji-sign">${kicker}<strong>くらしの窓口</strong><span>路地をたどって、読む・選ぶ・確かめる</span></div>
  <div class="suji-layout">
    <nav class="suji-map" aria-label="路地図（この画面の道順）"><ol>
      <li><a href="#suji-k1"><b>入口</b>お知らせ</a></li>
      <li><a href="#suji-k2"><b>一の角</b>相談内容</a></li>
      <li><a href="#suji-k3"><b>二の角</b>時間帯</a></li>
      <li><a href="#suji-k4" aria-disabled="true"><b>突き当たり</b>確認</a></li>
    </ol></nav>
    <div class="suji-path">
      <section class="suji-corner is-l" id="suji-k1" aria-labelledby="suji-k1h">
        <p class="suji-post" aria-hidden="true">${tate("入口")}</p>
        <div class="suji-plate">
          <h2 id="suji-k1h">地域のお知らせ</h2>
          <ul class="suji-news">${news
            .map(
              ([d, t, ti, b]) =>
                `<li><details><summary><span class="suji-meta">${d}<i>${t}</i></span><strong>${ti}</strong></summary><p>${b}</p></details></li>`,
            )
            .join("")}</ul>
        </div>
      </section>
      <form class="suji-form" novalidate aria-label="くらしの相談予約">
        <section class="suji-corner is-r" id="suji-k2">
          <p class="suji-post" aria-hidden="true">${tate("一の角")}</p>
          <div class="suji-plate"><fieldset>
            <legend><span class="suji-step">くらしの相談予約　1/2</span>相談内容を選ぶ</legend>
            <p class="suji-hint">まず、何について相談したいかを選びます。</p>
            <div class="suji-opts">${opts("topic", TOPICS)}</div>
          </fieldset></div>
        </section>
        <section class="suji-corner is-l" id="suji-k3">
          <p class="suji-post" aria-hidden="true">${tate("二の角")}</p>
          <div class="suji-plate"><fieldset disabled>
            <legend><span class="suji-step">くらしの相談予約　2/2</span>希望の時間帯を選ぶ</legend>
            <p class="suji-hint suji-lock">一の角で相談内容を選ぶと、この角へ進めます。</p>
            <div class="suji-opts">${opts("slot", SLOTS)}</div>
          </fieldset></div>
        </section>
        <div class="suji-go"><button type="submit">突き当たりへ進む<small>予約内容を確認する</small></button><p class="suji-msg" role="status"></p></div>
      </form>
      <section class="suji-corner suji-end" id="suji-k4" hidden tabindex="-1" aria-labelledby="suji-k4h">
        <div class="suji-stone">
          <p class="suji-ishi" aria-hidden="true">${tate("石敢當")}</p>
          <h2 id="suji-k4h">予約内容の確認</h2>
          <p class="suji-sum"></p>
          <p>模擬予約の確認はここまでです。入力内容は送信されません。</p>
          <button type="button" class="suji-back">選び直す<small>一の角へ戻る</small></button>
        </div>
        <div class="suji-sea" aria-hidden="true"></div>
      </section>
    </div>
  </div>
</div></div>`;
  }

  function wireSuji(root) {
    const form = root.querySelector("form");
    const sets = form.querySelectorAll("fieldset");
    const go = form.querySelector('button[type="submit"]');
    const msg = root.querySelector(".suji-msg");
    const end = root.querySelector("#suji-k4");
    const endLink = root.querySelector('.suji-map a[href="#suji-k4"]');
    const links = [...root.querySelectorAll(".suji-map a")];

    links.forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (a.hasAttribute("aria-disabled")) return;
        const t = root.querySelector(a.getAttribute("href"));
        scrollTo(t);
      }),
    );
    form.addEventListener("change", (e) => {
      if (e.target.name === "topic") sets[1].disabled = false;
      msg.textContent = "";
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      if (!t || !s) {
        msg.textContent = !t
          ? "一の角で相談内容を選んでください。"
          : "二の角で希望の時間帯を選んでください。";
        return;
      }
      root.querySelector(".suji-sum").textContent = summary(t, s);
      sets.forEach((f) => (f.disabled = true));
      go.hidden = true;
      end.hidden = false;
      endLink.removeAttribute("aria-disabled");
      end.focus({ preventScroll: true });
      scrollTo(end);
    });
    root.querySelector(".suji-back").addEventListener("click", () => {
      end.hidden = true;
      endLink.setAttribute("aria-disabled", "true");
      sets.forEach((f) => (f.disabled = false));
      go.hidden = false;
      scrollTo(root.querySelector("#suji-k2"));
      focusFirstChoice(form);
    });

    // 路地図の現在地
    const corners = ["#suji-k1", "#suji-k2", "#suji-k3", "#suji-k4"].map((s) =>
      root.querySelector(s),
    );
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => seen.set(en.target, en.intersectionRatio));
        let best = null,
          ratio = 0;
        corners.forEach((cn) => {
          const r = seen.get(cn) || 0;
          if (!cn.hidden && r > ratio) (best = cn), (ratio = r);
        });
        if (!best) return;
        links.forEach((a) =>
          a.getAttribute("href") === "#" + best.id
            ? a.setAttribute("aria-current", "location")
            : a.removeAttribute("aria-current"),
        );
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "-10% 0px -35% 0px" },
    );
    corners.forEach((cn) => io.observe(cn));
  }

  /* =========================================================
   * O2 大綱
   * ======================================================= */
  function tsuna(c, news) {
    const opts = (name, list) =>
      list
        .map(
          (v) =>
            `<label class="tsuna-opt"><input type="radio" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`,
        )
        .join("");
    return `
<header class="tsuna-hero"><div class="op-in tsuna-hero-in">
  <div>${by(c)}
    <h1><span class="tsuna-big">${c.name}</span><small>${c.sub}</small></h1>
    <p>${c.lead}</p>
  </div>
  <img src="${c.img}" alt="">
</div><div class="tsuna-rope tsuna-hero-rope" aria-hidden="true"></div></header>
<div class="op-site tsuna-site"><div class="op-in">
  <div class="tsuna-bar">
    <p class="tsuna-name">${kicker}<strong>くらしの窓口</strong></p>
    <nav class="tsuna-halves" aria-label="窓口メニュー">
      <a href="#tsuna-news"><b>知る</b>お知らせ</a><span class="tsuna-ring" aria-hidden="true"></span><a href="#tsuna-res"><b>頼る</b>相談予約</a>
    </nav>
  </div>
  <section id="tsuna-news" class="tsuna-news" aria-labelledby="tsuna-news-h">
    <h2 id="tsuna-news-h">地域のお知らせ</h2>
    <div class="tsuna-line"><div class="tsuna-rope tsuna-line-rope" aria-hidden="true"></div>
      ${news
        .map(
          ([d, t, ti, b]) =>
            `<article class="tsuna-card"><p class="tsuna-meta"><span class="tsuna-date">${d}</span><span class="tsuna-tag">${t}</span></p><h3>${ti}</h3><p>${b}</p></article>`,
        )
        .join("")}
    </div>
  </section>
  <section id="tsuna-res" class="tsuna-res" aria-labelledby="tsuna-res-h">
    <h2 id="tsuna-res-h">くらしの相談予約</h2>
    <p class="tsuna-lead">雄綱で相談内容、雌綱で希望の時間帯を選び、二本を真ん中で結びます。</p>
    <form class="tsuna-form" novalidate aria-label="くらしの相談予約">
      <fieldset class="tsuna-side tsuna-left"><legend><b>雄綱</b>相談内容</legend><div class="tsuna-opts">${opts("topic", TOPICS)}</div></fieldset>
      <div class="tsuna-center">
        <div class="tsuna-knot" aria-hidden="true"><i class="end l"></i><i class="end r"></i><i class="pin"></i></div>
        <p class="tsuna-pair" aria-live="polite"></p>
        <button type="submit">結ぶ<small>予約内容を確認する</small></button>
        <p class="tsuna-msg" role="status"></p>
      </div>
      <fieldset class="tsuna-side tsuna-right"><legend><b>雌綱</b>希望の時間帯</legend><div class="tsuna-opts">${opts("slot", SLOTS)}</div></fieldset>
    </form>
    <div class="tsuna-review" hidden tabindex="-1" aria-labelledby="tsuna-rev-h">
      <h3 id="tsuna-rev-h">予約内容の確認</h3>
      <p class="tsuna-sum"></p>
      <p>二本の綱が結ばれました（模擬）。入力内容は送信されません。</p>
      <button type="button" class="tsuna-untie">ほどく<small>選び直す</small></button>
    </div>
  </section>
</div></div>`;
  }

  function wireTsuna(root) {
    const form = root.querySelector("form");
    const knot = root.querySelector(".tsuna-knot");
    const pair = root.querySelector(".tsuna-pair");
    const msg = root.querySelector(".tsuna-msg");
    const review = root.querySelector(".tsuna-review");
    const go = form.querySelector('button[type="submit"]');
    const sets = form.querySelectorAll("fieldset");
    const update = () => {
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      knot.classList.toggle("has-topic", !!t);
      knot.classList.toggle("has-slot", !!s);
      pair.innerHTML = `<span>${t ? esc(t) : "相談内容：未選択"}</span><b aria-hidden="true">×</b><span>${s ? esc(s) : "時間帯：未選択"}</span>`;
    };
    update();
    form.addEventListener("change", () => {
      msg.textContent = "";
      update();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      if (!t || !s) {
        msg.textContent = !t ? "雄綱で相談内容を選んでください。" : "雌綱で希望の時間帯を選んでください。";
        return;
      }
      knot.classList.add("tied");
      root.querySelector(".tsuna-sum").textContent = summary(t, s);
      sets.forEach((f) => (f.disabled = true));
      go.hidden = true;
      review.hidden = false;
      review.focus({ preventScroll: true });
      scrollTo(review.closest("section"));
    });
    root.querySelector(".tsuna-untie").addEventListener("click", () => {
      knot.classList.remove("tied");
      sets.forEach((f) => (f.disabled = false));
      go.hidden = false;
      review.hidden = true;
      focusFirstChoice(form);
    });
  }

  /* =========================================================
   * O3 日日のこよみ
   * ======================================================= */
  // 架空のお知らせの日付を2026年とみなした参考表示（曜日・旧暦）
  const ALMANAC = {
    "6月12日": { m: 6, d: 12, w: "金", kyu: "四月二十七日" },
    "6月10日": { m: 6, d: 10, w: "水", kyu: "四月二十五日" },
    "6月08日": { m: 6, d: 8, w: "月", kyu: "四月二十三日" },
  };
  const hana = `<svg class="koyomi-hana" viewBox="-12 -12 24 24" aria-hidden="true"><use href="#koyomi-hana"/></svg>`;

  function koyomi(c, news) {
    const sheet = ([date, tag, title, body], i) => {
      const a = ALMANAC[date] || { m: "", d: date, w: "", kyu: "" };
      return `<article class="koyomi-sheet" aria-label="${esc(date)}のお知らせ">
  ${i === 0 ? '<p class="koyomi-new">最新</p>' : ""}
  <header><span>${a.m}<small>月</small></span><span>${a.w}<small>曜日</small></span></header>
  <p class="koyomi-d" aria-hidden="true">${a.d}</p>
  <p class="koyomi-kyu">旧暦 ${a.kyu}</p>
  <div class="koyomi-body"><p class="koyomi-tag">${hana}${tag}</p><h3>${title}</h3><p>${body}</p></div>
</article>`;
    };
    const hours = [9, 10, 11, 12, 13, 14, 15];
    const slotRow = (v, i) => {
      const [label, range] = v.replace("）", "").split("（");
      return `<label class="koyomi-row ${i ? "pm" : "am"}"><input type="radio" name="slot" value="${esc(v)}"><span class="koyomi-rl">${label}</span><span class="koyomi-bar">${range}</span></label>`;
    };
    return `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="koyomi-hana"><g fill="currentColor"><ellipse cy="-6" rx="4.4" ry="6.2"/><ellipse cy="-6" rx="4.4" ry="6.2" transform="rotate(72)"/><ellipse cy="-6" rx="4.4" ry="6.2" transform="rotate(144)"/><ellipse cy="-6" rx="4.4" ry="6.2" transform="rotate(216)"/><ellipse cy="-6" rx="4.4" ry="6.2" transform="rotate(288)"/></g><circle r="2.6" fill="#fff"/></g></defs></svg>
<header class="koyomi-hero"><div class="op-in">
  <div class="koyomi-cover">
    <div class="koyomi-cover-body">
      <p class="koyomi-hibi" aria-hidden="true">${tate("日日")}</p>
      <div>${by(c)}
        <h1>${c.name}<small>${c.sub}</small></h1>
        <p>${c.lead}</p>
        <ul class="koyomi-gyoji" aria-label="旧暦で営まれる糸満の行事（参考）">
          <li><b>旧暦 五月四日</b>糸満ハーレー</li><li><b>旧暦 八月十五日</b>糸満大綱引</li>
        </ul>
      </div>
    </div>
  </div>
</div></header>
<div class="op-site koyomi-site"><div class="op-in">
  <div class="koyomi-top">${kicker}<strong>くらしの窓口</strong><nav aria-label="窓口メニュー"><a href="#koyomi-news">お知らせの暦</a><a href="#koyomi-res">相談を予約</a></nav></div>
  <section id="koyomi-news" aria-labelledby="koyomi-news-h">
    <div class="koyomi-head"><h2 id="koyomi-news-h">お知らせの暦</h2><p>新しい順に一日一枚。曜日と旧暦は、架空のお知らせを2026年の日付とみなした参考表示です。</p></div>
    <div class="koyomi-strip" tabindex="0" aria-label="お知らせの暦（横にめくれます）">${news.map(sheet).join("")}</div>
    <div class="koyomi-pager"><button type="button" data-dir="-1">← 前の紙</button><span class="koyomi-count" aria-live="polite">1 / ${news.length}</span><button type="button" data-dir="1">次の紙 →</button></div>
  </section>
  <section id="koyomi-res" aria-labelledby="koyomi-res-h">
    <div class="koyomi-head"><h2 id="koyomi-res-h">くらしの相談予約</h2><p>暦を一枚ずつめくって進みます。前の紙にはいつでも戻れます。</p></div>
    <div class="koyomi-book">
      <ol class="koyomi-steps" aria-label="予約の手順">
        <li aria-current="step">一枚目<b>相談内容</b></li><li>二枚目<b>時間帯</b></li><li>三枚目<b>確認</b></li>
      </ol>
      <div class="koyomi-pages">
        <form novalidate aria-label="くらしの相談予約">
          <section class="koyomi-page" data-step="0">
            <p class="koyomi-pno"><b>1</b>枚目</p>
            <fieldset><legend tabindex="-1" data-focus>相談内容を選ぶ</legend>
              <div class="koyomi-list">${TOPICS.map((v) => `<label class="koyomi-li"><input type="radio" name="topic" value="${esc(v)}"><span>${esc(v)}</span></label>`).join("")}</div>
            </fieldset>
            <p class="koyomi-err" role="status"></p>
            <div class="koyomi-nav"><span></span><button type="button" class="koyomi-next" data-go="1">次の紙をめくる →</button></div>
          </section>
          <section class="koyomi-page" data-step="1" hidden>
            <p class="koyomi-pno"><b>2</b>枚目</p>
            <fieldset><legend tabindex="-1" data-focus>希望の時間帯を選ぶ</legend>
              <div class="koyomi-tt">
                <div class="koyomi-hours" aria-hidden="true"><span></span>${hours.map((h) => `<span>${h}${h === 15 ? "<i>16</i>" : ""}</span>`).join("")}</div>
                ${SLOTS.map(slotRow).join("")}
              </div>
            </fieldset>
            <p class="koyomi-err" role="status"></p>
            <div class="koyomi-nav"><button type="button" class="koyomi-prev" data-go="0">← 前の紙へ</button><button type="submit" class="koyomi-next">確認の紙へ →</button></div>
          </section>
        </form>
        <section class="koyomi-page koyomi-review" data-step="2" hidden aria-labelledby="koyomi-rev-h">
          <p class="koyomi-pno"><b>3</b>枚目</p>
          <h3 id="koyomi-rev-h" tabindex="-1" data-focus>予約内容の確認</h3>
          <dl class="koyomi-dl"><div><dt>相談内容</dt><dd class="koyomi-t"></dd></div><div><dt>時間帯</dt><dd class="koyomi-s"></dd></div></dl>
          <p class="koyomi-sum" hidden></p>
          <p class="koyomi-note">模擬予約の確認はここまでです。入力内容は送信されません。</p>
          <div class="koyomi-nav"><span></span><button type="button" class="koyomi-next koyomi-again" data-go="0">選び直す<small>一枚目に戻る</small></button></div>
        </section>
      </div>
    </div>
  </section>
</div></div>`;
  }

  function wireKoyomi(root) {
    // 暦の横めくり（狭い画面）
    const strip = root.querySelector(".koyomi-strip");
    const count = root.querySelector(".koyomi-count");
    const sheets = [...strip.children];
    const current = () =>
      Math.round(strip.scrollLeft / (sheets[1].offsetLeft - sheets[0].offsetLeft || 1));
    root.querySelectorAll(".koyomi-pager button").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Math.min(sheets.length - 1, Math.max(0, current() + Number(b.dataset.dir)));
        strip.scrollTo({ left: sheets[i].offsetLeft - sheets[0].offsetLeft, behavior: reduced() ? "auto" : "smooth" });
      }),
    );
    strip.addEventListener("scroll", () => (count.textContent = `${current() + 1} / ${sheets.length}`), { passive: true });

    // 予約のめくり
    const form = root.querySelector("form");
    const pages = [...root.querySelectorAll(".koyomi-page")];
    const steps = [...root.querySelectorAll(".koyomi-steps li")];
    const show = (i) => {
      pages.forEach((p, j) => (p.hidden = j !== i));
      steps.forEach((s, j) => {
        s.classList.toggle("is-done", j < i);
        j === i ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current");
      });
      const p = pages[i];
      p.classList.remove("flip");
      void p.offsetWidth;
      p.classList.add("flip");
      p.querySelector("[data-focus]").focus({ preventScroll: true });
      const top = root.querySelector(".koyomi-book").getBoundingClientRect().top;
      if (top < 0) scrollTo(root.querySelector(".koyomi-book"));
    };
    const err = (i, text) => (pages[i].querySelector(".koyomi-err").textContent = text);
    form.addEventListener("change", () => pages.forEach((p) => p.querySelector(".koyomi-err") && (p.querySelector(".koyomi-err").textContent = "")));
    root.querySelectorAll("[data-go]").forEach((b) =>
      b.addEventListener("click", () => {
        const to = Number(b.dataset.go);
        if (to === 1 && !pick(form, "topic")) return err(0, "相談内容を一つ選んでから、紙をめくってください。");
        show(to);
        if (b.classList.contains("koyomi-again")) {
          const first = form.querySelector('input[name="topic"]:checked');
          first && first.focus();
        }
      }),
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      if (!t) return show(0), err(0, "相談内容を選んでください。");
      if (!s) return err(1, "希望の時間帯を選んでください。");
      root.querySelector(".koyomi-t").textContent = t;
      root.querySelector(".koyomi-s").textContent = s;
      root.querySelector(".koyomi-sum").textContent = summary(t, s);
      show(2);
    });
  }

  /* =========================================================
   * O4 ミーカガン
   * ======================================================= */
  const RUBY = {
    相談: "そうだん", 予約: "よやく", 内容: "ないよう", 確認: "かくにん", 希望: "きぼう", 時間帯: "じかんたい",
    地域: "ちいき", 資源: "しげん", 回収日: "かいしゅうび", 回収: "かいしゅう", 案内: "あんない", 海辺: "うみべ",
    地区: "ちく", 次回: "じかい", 金曜日: "きんようび", 分別: "ぶんべつ", 方法: "ほうほう", 窓口: "まどぐち",
    絵本: "えほん", 開催: "かいさい", 交流室: "こうりゅうしつ", 親子: "おやこ", 事前: "じぜん", 不要: "ふよう",
    開設: "かいせつ", 子育: "こそだ", 手続: "てつづ", 午前: "ごぜん", 午後: "ごご", 模擬: "もぎ", 入力: "にゅうりょく",
    送信: "そうしん", 何: "なに", 暮: "く", 向: "む", 読: "よ", 聞: "き", 行: "おこな", 下: "した", 流: "なが",
    試: "ため", 選: "えら", 直: "なお", 押: "お", 知: "し", 件: "けん",
  };
  const RUBY_RE = new RegExp(
    Object.keys(RUBY).sort((a, b) => b.length - a.length).join("|"),
    "g",
  );
  const rubyHTML = (text) =>
    esc(text).replace(RUBY_RE, (m) => `<ruby>${m}<rt>${RUBY[m]}</rt></ruby>`);
  const r = (text, tag = "span", attrs = "") =>
    `<${tag} class="r" data-text="${esc(text)}"${attrs}>${esc(text)}</${tag}>`;

  function megane(c, news) {
    const opts = (name, list) =>
      list
        .map(
          (v) =>
            `<label class="megane-opt"><input type="radio" name="${name}" value="${esc(v)}">${r(v)}</label>`,
        )
        .join("");
    return `
<header class="megane-hero"><div class="op-in megane-hero-in">
  <img src="${c.img}" alt="">
  <div>${by(c)}
    <h1>${c.name}<small>${c.sub}</small></h1>
    <p>${c.lead}</p>
  </div>
</div></header>
<div class="op-site megane-site" style="--fs:1"><div class="op-in">
  <div class="megane-top"><span class="megane-logo" aria-hidden="true"><i></i><i></i></span><p>${kicker}<strong>くらしの窓口</strong></p></div>
  <div class="megane-grid">
    <aside class="megane-lens" aria-labelledby="megane-lens-h">
      <h2 id="megane-lens-h"><span class="megane-logo" aria-hidden="true"><i></i><i></i></span>レンズ</h2>
      <p>見え方を自分に合わせて調整できます。</p>
      <div class="megane-field"><span class="megane-lbl" id="megane-size-l">文字の大きさ</span>
        <div class="megane-seg" role="group" aria-labelledby="megane-size-l">
          <button type="button" data-size="1" aria-pressed="true">標準</button><button type="button" data-size="1.2" aria-pressed="false">大</button><button type="button" data-size="1.4" aria-pressed="false">特大</button>
        </div>
      </div>
      <button type="button" class="megane-tog" data-lens="clear" aria-pressed="false">くっきり表示</button>
      <button type="button" class="megane-tog" data-lens="ruby" aria-pressed="false">ふりがな</button>
    </aside>
    <div class="megane-main">
      <section class="megane-ask" aria-labelledby="megane-ask-h">
        ${r("きょうは、何をしますか？", "h2", ' id="megane-ask-h"')}
        <div class="megane-tasks">
          <a href="#megane-news"><span class="n" aria-hidden="true">1</span>${r("お知らせを読む", "b")}<small>${news.length}件・すべて開いて表示</small></a>
          <a href="#megane-res"><span class="n" aria-hidden="true">2</span>${r("相談を予約する", "b")}<small>2つ選んで確認・送信はしません</small></a>
        </div>
      </section>
      <section id="megane-news" aria-labelledby="megane-news-h">
        ${r("地域のお知らせ", "h2", ' id="megane-news-h"')}
        <ul class="megane-news">${news
          .map(
            ([d, t, ti, b]) =>
              `<li><article><p class="megane-meta"><span class="megane-tag">${r(t)}</span><span>${d}</span></p>${r(ti, "h3")}${r(b, "p")}</article></li>`,
          )
          .join("")}</ul>
      </section>
      <section id="megane-res" aria-labelledby="megane-res-h">
        ${r("くらしの相談予約", "h2", ' id="megane-res-h"')}
        ${r("2つ選んで、確認ボタンを押してください。", "p", ' class="megane-intro"')}
        <form class="megane-form" novalidate aria-labelledby="megane-res-h">
          <div class="megane-error" role="alert" hidden></div>
          <fieldset id="megane-f-topic"><legend><span class="n" aria-hidden="true">1</span>${r("相談内容")}</legend><p class="megane-fmsg" hidden>相談内容を選んでください。</p><div class="megane-opts">${opts("topic", TOPICS)}</div></fieldset>
          <fieldset id="megane-f-slot"><legend><span class="n" aria-hidden="true">2</span>${r("希望の時間帯")}</legend><p class="megane-fmsg" hidden>希望の時間帯を選んでください。</p><div class="megane-opts">${opts("slot", SLOTS)}</div></fieldset>
          <button type="submit" class="megane-submit">${r("予約内容を確認する")}</button>
        </form>
        <div class="megane-review" hidden tabindex="-1" aria-labelledby="megane-rev-h">
          ${r("予約内容の確認", "h3", ' id="megane-rev-h"')}
          <dl><dt>${r("相談内容")}</dt><dd class="megane-t"></dd><dt>${r("時間帯")}</dt><dd class="megane-s"></dd></dl>
          <p class="megane-sum" hidden></p>
          ${r("これは模擬予約です。入力内容は送信されません。", "p")}
          <button type="button" class="megane-edit">${r("選び直す")}</button>
        </div>
      </section>
    </div>
  </div>
</div></div>`;
  }

  function wireMegane(root) {
    const site = root.querySelector(".megane-site");
    let ruby = false;
    const applyRuby = () =>
      root.querySelectorAll(".r").forEach((el) => {
        el.innerHTML = ruby ? rubyHTML(el.dataset.text) : esc(el.dataset.text);
      });
    root.querySelectorAll("[data-size]").forEach((b) =>
      b.addEventListener("click", () => {
        site.style.setProperty("--fs", b.dataset.size);
        root.querySelectorAll("[data-size]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      }),
    );
    root.querySelectorAll("[data-lens]").forEach((b) =>
      b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on));
        if (b.dataset.lens === "clear") root.classList.toggle("is-clear", on);
        else (ruby = on), applyRuby();
      }),
    );

    const form = root.querySelector("form");
    const error = root.querySelector(".megane-error");
    const review = root.querySelector(".megane-review");
    const setField = (id, bad) => {
      const f = root.querySelector(id);
      f.classList.toggle("is-error", bad);
      f.querySelector(".megane-fmsg").hidden = !bad;
    };
    form.addEventListener("change", () => {
      setField("#megane-f-topic", false);
      setField("#megane-f-slot", false);
      error.hidden = true;
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      setField("#megane-f-topic", !t);
      setField("#megane-f-slot", !s);
      if (!t || !s) {
        const miss = [!t && ["#megane-f-topic", "相談内容"], !s && ["#megane-f-slot", "希望の時間帯"]].filter(Boolean);
        error.innerHTML = `<b>まだ選ばれていない項目があります。</b><ul>${miss
          .map(([id, l]) => `<li><a href="${id}">${l}を選ぶ</a></li>`)
          .join("")}</ul>`;
        error.hidden = false;
        error.querySelectorAll("a").forEach((a) =>
          a.addEventListener("click", (ev) => {
            ev.preventDefault();
            root.querySelector(`${a.getAttribute("href")} input`).focus();
          }),
        );
        return;
      }
      root.querySelector(".megane-t").textContent = t;
      root.querySelector(".megane-s").textContent = s;
      root.querySelector(".megane-sum").textContent = summary(t, s);
      form.hidden = true;
      review.hidden = false;
      review.focus();
    });
    root.querySelector(".megane-edit").addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      focusFirstChoice(form);
    });
  }

  /* =========================================================
   * O5 ガジュマル
   * ======================================================= */
  const AREAS = ["糸満", "兼城", "高嶺", "真壁", "喜屋武", "摩文仁"];

  function gaju(c, news) {
    const roots = AREAS.map((_, i) => {
      const x = 50 + i * 100;
      return `<path d="M15 0 C 15 46, ${x} 26, ${x} 86"/>`;
    }).join("");
    return `
<header class="gaju-hero"><div class="op-in gaju-hero-in">
  <div>${by(c)}
    <h1>${c.name}<small>${c.sub}</small></h1>
    <p>${c.lead}</p>
  </div>
  <img src="${c.img}" alt="">
</div></header>
<div class="op-site gaju-site"><div class="op-in">
  <div class="gaju-top"><span class="gaju-crown" aria-hidden="true"></span><p>${kicker}<strong>くらしの窓口</strong></p><p class="gaju-here" aria-live="polite">現在地：<b>幹</b></p></div>
  <div class="gaju-tree">
    <section class="gaju-branch" id="gaju-news" aria-labelledby="gaju-news-h">
      <h2 id="gaju-news-h">地域のお知らせ<small>枝 一</small></h2>
      <ul class="gaju-leaves">${news
        .map(
          ([d, t, ti, b], i) =>
            `<li><details${i === 0 ? " open" : ""}><summary><span class="gaju-meta">${d}<i>${t}</i></span><strong>${ti}</strong></summary><p>${b}</p></details></li>`,
        )
        .join("")}</ul>
    </section>
    <section class="gaju-branch" id="gaju-res" aria-labelledby="gaju-res-h">
      <h2 id="gaju-res-h">くらしの相談予約<small>枝 二</small></h2>
      <p class="gaju-lead">相談内容の枝を選ぶと、時間帯の小枝が伸びます。</p>
      <form class="gaju-form" novalidate aria-labelledby="gaju-res-h">
        <fieldset class="gaju-dtree"><legend>相談内容の枝</legend>
          <ul class="gaju-topics">${TOPICS.map(
            (v) => `<li class="gaju-opt"><label class="gaju-topic"><input type="radio" name="topic" value="${esc(v)}"><span>${esc(v)}</span></label></li>`,
          ).join("")}</ul>
        </fieldset>
        <fieldset class="gaju-twigs" hidden><legend class="op-vh">時間帯の小枝</legend>${SLOTS.map(
          (v) => `<label class="gaju-slot"><input type="radio" name="slot" value="${esc(v)}"><span>${esc(v)}</span></label>`,
        ).join("")}</fieldset>
        <p class="gaju-path"><span>えらんだ枝道</span><b class="gaju-path-t"></b></p>
        <div class="gaju-go"><button type="submit">この枝道で確認する</button><p class="gaju-msg" role="status"></p></div>
      </form>
      <div class="gaju-review" hidden tabindex="-1" aria-labelledby="gaju-rev-h">
        <h3 id="gaju-rev-h">予約内容の確認</h3>
        <ol class="gaju-chain"><li><b>幹</b>くらしの窓口</li><li><b>枝</b><span class="gaju-t"></span></li><li><b>葉</b><span class="gaju-s"></span></li></ol>
        <p class="gaju-sum" hidden></p>
        <p>模擬予約の確認はここまでです。入力内容は送信されません。</p>
        <button type="button" class="gaju-back">選び直す（枝に戻る）</button>
      </div>
    </section>
  </div>
  <figure class="gaju-roots">
    <svg viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true">${roots}</svg>
    <ul aria-hidden="true">${AREAS.map((a) => `<li>${a}</li>`).join("")}</ul>
    <figcaption><b>根</b>この窓口を支える6つの地域。糸満市は、それぞれに歴史と文化を育んできた1町5村（旧糸満町・兼城村・高嶺村・真壁村・喜屋武村・摩文仁村）から成るまちです。</figcaption>
  </figure>
</div></div>`;
  }

  function wireGaju(root) {
    const form = root.querySelector("form");
    const twigs = root.querySelector(".gaju-twigs");
    const pathT = root.querySelector(".gaju-path-t");
    const here = root.querySelector(".gaju-here b");
    const msg = root.querySelector(".gaju-msg");
    const review = root.querySelector(".gaju-review");
    const update = () => {
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      pathT.textContent = ["くらしの窓口", t || "（枝を選ぶ）", t ? s || "（小枝を選ぶ）" : ""]
        .filter(Boolean)
        .join(" › ");
      here.textContent = t ? (s ? "葉" : "枝") : "幹";
    };
    form.addEventListener("change", (e) => {
      msg.textContent = "";
      if (e.target.name === "topic") {
        const li = e.target.closest("li");
        li.append(twigs);
        twigs.hidden = false;
        twigs.querySelector("legend").textContent = `「${e.target.value}」の時間帯の小枝`;
        root.querySelectorAll(".gaju-opt").forEach((x) => x.classList.toggle("on", x === li));
        if (!reduced()) {
          twigs.classList.remove("grow");
          void twigs.offsetWidth;
          twigs.classList.add("grow");
        }
      }
      update();
    });
    update();
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = pick(form, "topic"),
        s = pick(form, "slot");
      if (!t || !s) {
        msg.textContent = !t ? "相談内容の枝を選んでください。" : "伸びた小枝から希望の時間帯を選んでください。";
        return;
      }
      root.querySelector(".gaju-t").textContent = t;
      root.querySelector(".gaju-s").textContent = s;
      root.querySelector(".gaju-sum").textContent = summary(t, s);
      form.hidden = true;
      review.hidden = false;
      review.focus();
    });
    root.querySelector(".gaju-back").addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      focusFirstChoice(form);
    });
  }

  /* ---------- 描画 ---------- */
  const views = {
    "o-suji": [suji, wireSuji],
    "o-tsuna": [tsuna, wireTsuna],
    "o-koyomi": [koyomi, wireKoyomi],
    "o-megane": [megane, wireMegane],
    "o-gaju": [gaju, wireGaju],
  };

  function render(c, { main, news, switcher }) {
    const [build, wire] = views[c.id];
    document.body.dataset.design = c.id;
    document.title = `${c.name}（Opus）｜糸満意匠室`;
    main.innerHTML = `${switcher}<div class="op op-${c.id.slice(2)}">${build(c, news)}${notes(c)}</div>`;
    wire(main.querySelector(".op"));
  }

  window.OPUS = { concepts, render, sources: SRC };
})();
