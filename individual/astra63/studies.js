// Issue #5 — Astra 6.3 の5案。本文・日付・分野は一覧と同じ news を使う。
(() => {
  "use strict";
  const concepts = [
    {
      key: "light",
      name: "菊畑の灯り",
      en: "Fields of light",
      type: "交点選択型",
      source: "15729",
      doc: "とっておきスポット｜電照菊畑",
      idea: "糸満の電照菊畑では、夜間に光を当てて開花の時期を調整します。畝に並ぶ灯りに見立てて、相談内容と時間帯が交わる場所にだけ、選択の光が灯るようにしました。",
      use: "予定と用件を照らし合わせたいときに。濃紺の地に明るい文字を置き、6通りから一度で選べます。",
    },
    {
      key: "auction",
      name: "朝せりの札",
      en: "First call",
      type: "控え付き伝票型",
      source: "15729",
      doc: "とっておきスポット｜糸満漁港北区セリ市場",
      idea: "午前4時ごろに動き出す糸満漁港北区のセリ市場。次々とやり取りが進む朝の速さを、太い見出しと番号で拾い読みできる札、手元に残る伝票の控えで表しました。",
      use: "用件が決まっていて、入力の取り違えを防ぎたいときに。選ぶたびに控えが書き替わります。",
    },
    {
      key: "market",
      name: "まちの店先",
      en: "Open stalls",
      type: "記事連動型",
      source: "15728",
      doc: "海人のまちめぐりコース｜糸満市場いとま〜る",
      idea: "旧市場の時代から地域の台所を担ってきた糸満の公設市場。品物を見て、その場で店の人に尋ねるように、軒を連ねるお知らせから対応する相談を選べます。",
      use: "記事を読んで相談したくなったときに。関連する用件を予約欄に引き継ぎ、別の用件にも変更できます。",
    },
    {
      key: "stone",
      name: "喜屋武の石積み",
      en: "Cliff masonry",
      type: "組み積み型",
      source: "15698",
      doc: "歴史散策めぐりコース｜具志川城跡",
      idea: "喜屋武の具志川城跡に残る野面積みは、崖に沿って自然の石を積んだ石垣です。さまざまな形の面をかみ合わせ、見出し、本文、操作の境を深い目地で示しました。",
      use: "複数のお知らせを読み比べたいときに。全文を開いたまま、空き時間を先に決めて相談内容を組み合わせます。",
    },
    {
      key: "gong",
      name: "山巓毛の余韻",
      en: "Resonance",
      type: "一件集中型",
      source: "15728",
      doc: "海人のまちめぐりコース｜山巓毛",
      idea: "ハーレーの一週間前、山巓毛（さんてぃんもー）で鉦が打ち鳴らされます。ひとつの音がまちへ広がる様子を同心円で示し、選んだ分野の一件に広い余白を与えました。",
      use: "一つの話題に集中したいときに。分野で本文を切り替え、予約は短い一文を完成させる感覚で選びます。",
    },
  ].map((c) => ({
    ...c,
    id: "a63-" + c.key,
    img: "./assets/astra63/" + c.key + ".webp",
  }));

  const topics = ["暮らしの手続き", "子育ての相談", "資源の分別"];
  const slots = ["午前（9時〜12時）", "午後（13時〜16時）"];
  const art = (c) => `<img class="print" src="${c.img}" alt="">`;
  const meta = (date, tag) => `<small>${date}　${tag}</small>`;
  const reserveTitle = "<h3>くらしの相談予約</h3>";

  function choices(name, title, items) {
    return `<fieldset class="${name}"><legend>${title}</legend>
      ${items.map((item) => `<label><input type="radio" name="${name}" value="${item}" required><span>${item}</span></label>`).join("")}
    </fieldset>`;
  }
  const topicList = choices("topic", "相談内容", topics);
  const timeList = choices("slot", "希望の時間帯", slots);

  function booking(fields) {
    return `<section id="reserve">
      ${reserveTitle}
      <form>${fields}<button class="confirm">予約内容を確認する <span aria-hidden="true">→</span></button></form>
      <div class="review" hidden>
        <h4 tabindex="-1">予約内容の確認</h4>
        <p class="selection"></p>
        <p>模擬予約はここまでです。内容は送信されません。</p>
        <button type="button">選び直す</button>
      </div>
    </section>`;
  }

  function light(c, news) {
    const matrix = `<fieldset class="matrix">
      <legend>相談内容と時間帯が交わる灯りを選択</legend>
      <div class="grid"><span></span><span>午前<br>9〜12時</span><span>午後<br>13〜16時</span>
      ${topics
        .map(
          (topic, i) =>
            `<strong>${topic}</strong>${slots
              .map(
                (slot, j) => `
        <label><input type="radio" name="pair" required value="${i * slots.length + j}" aria-label="${topic} ${slot}"><span></span></label>`,
              )
              .join("")}`,
        )
        .join("")}</div>
    </fieldset>`;
    return `<header><h2>くらしの窓口</h2>${art(c)}</header>
      <div class="field">
        <section><h3>地域のお知らせ</h3>
        ${news
          .map(
            ([date, tag, title, body], i) => `<details ${i === 0 ? "open" : ""}>
          <summary>${meta(date, tag)}<strong>${title}</strong></summary><p>${body}</p></details>`,
          )
          .join("")}
        </section>${booking(matrix)}
      </div>`;
  }

  function auction(c, news) {
    return `<header>${art(c)}<h2>くらしの窓口</h2><a href="#reserve">相談予約 ↓</a></header>
      <section class="lots"><h3>地域のお知らせ</h3>
        ${news
          .map(
            ([date, tag, title, body], i) => `<details>
          <summary><b aria-hidden="true">0${i + 1}</b>${meta(date, tag)}<strong>${title}</strong></summary>
          <p>${body}</p></details>`,
          )
          .join("")}
      </section>
      ${booking(`<div class="slip">${topicList}${timeList}</div>
        <div class="stub"><b>予約控え</b><output>相談内容と時間帯を選んでください</output></div>`)}`;
  }

  function market(c, news) {
    const related = { くらし: topics[2], 子育て: topics[1], 手続き: topics[0] };
    return `<header><div><h2>くらしの窓口</h2><a href="#reserve">相談を予約する ↓</a></div>${art(c)}</header>
      <section><h3>地域のお知らせ</h3><div class="stalls">
      ${news
        .map(
          ([date, tag, title, body]) => `<article>
        <small>${tag}　${date}</small><h4>${title}</h4><p>${body}</p>
        <button type="button" data-topic="${related[tag]}">${related[tag]}へ ↓</button>
      </article>`,
        )
        .join("")}</div></section>
      ${booking(topicList + timeList)}`;
  }

  function stone(c, news) {
    return `<div class="wall">
      <header><h2>くらしの窓口</h2><h3>地域のお知らせ</h3></header>
      ${art(c)}
      ${news
        .map(
          ([date, tag, title, body]) => `<article>
        ${meta(date, tag)}<h4>${title}</h4><p>${body}</p>
      </article>`,
        )
        .join("")}</div>
      ${booking(timeList + topicList)}`;
  }

  function select(name, title, items) {
    return `<select name="${name}" aria-label="${title}" required>
      <option value="">${title}</option>${items.map((item) => `<option>${item}</option>`).join("")}</select>`;
  }
  function gong(c, news) {
    return `<div class="resonance">
      <header>${art(c)}<h2>くらしの窓口</h2></header>
      <section><h3>地域のお知らせ</h3>
        <div class="tuning">${news.map(([, tag], i) => `<button aria-pressed="${i === 0}" aria-controls="story-${i}">${tag}</button>`).join("")}</div>
        <div aria-live="polite">${news
          .map(
            ([date, , title, body], i) => `
          <article id="story-${i}" ${i ? "hidden" : ""}>
            <small>${date}</small><h4>${title}</h4><p>${body}</p>
          </article>`,
          )
          .join("")}</div>
      </section>
    </div>
    ${booking(`<div class="sentence"><span>${select("topic", "相談内容", topics)}について、</span>
      <span>${select("slot", "時間帯", slots)}に相談します。</span></div>`)}`;
  }

  // 灯りの表は、1個のラジオボタンで内容と時間帯の両方を指定する。
  function selection(form) {
    const data = new FormData(form);
    if (data.has("pair")) {
      const index = Number(data.get("pair"));
      return [topics[Math.floor(index / slots.length)], slots[index % slots.length]];
    }
    return [data.get("topic"), data.get("slot")];
  }

  function bindBooking(root) {
    const form = root.querySelector("form");
    const review = root.querySelector(".review");
    const output = form.querySelector("output");
    if (output) {
      form.addEventListener("change", () => {
        const [topic, slot] = selection(form);
        output.value = [topic || "内容未選択", slot || "時間帯未選択"].join(
          " ／ ",
        );
      });
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      review.querySelector(".selection").textContent =
        selection(form).join(" ／ ");
      form.hidden = true;
      review.hidden = false;
      review.querySelector("h4").focus();
    });
    review.querySelector("button").addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      form.querySelector("input:checked,select").focus();
    });
    for (const button of root.querySelectorAll("[data-topic]")) {
      button.addEventListener("click", () => {
        form.hidden = false;
        review.hidden = true;
        form.elements.topic.value = button.dataset.topic;
        form.querySelector('input[name="topic"]:checked').focus({ preventScroll: true });
        form.closest("section").scrollIntoView({ block: "center" });
      });
    }
  }
  const layouts = { light, auction, market, stone, gong };
  function render(c, { main, news, switcher, source }) {
    document.title = c.name + "｜糸満意匠室";
    document.body.dataset.design = c.id;
    main.innerHTML = `<div class="study63">
      <details class="compare"><summary>意匠を切り替える</summary>${switcher}</details>
      <div class="study-title">
        <div><a href="./#group-astra63">← Astra 6.3 一覧</a><h1>${c.name}</h1></div>
        <span>非公式の試作・架空の情報です</span>
      </div>
      <div class="civic ${c.key}">${layouts[c.key](c, news)}</div>
      <section class="note"><h2>意匠の背景</h2><p>${c.idea}</p><p>${c.use}</p>
        <a href="${source}">糸満市「${c.doc}」 ↗</a>
      </section>
    </div>`;
    bindBooking(main);
    const buttons = main.querySelectorAll(".tuning button");
    buttons.forEach((button) =>
      button.addEventListener("click", () => {
        buttons.forEach((item) => {
          item.setAttribute("aria-pressed", item === button);
          document.getElementById(item.getAttribute("aria-controls")).hidden =
            item !== button;
        });
      }),
    );
  }
  window.ASTRA63 = { concepts, render };
})();
