(() => {
  const TOPICS = ["暮らしの手続き", "子育ての相談", "資源の分別"];
  const SLOTS = ["午前（9時〜12時）", "午後（13時〜16時）"];

  const concepts = [
    {
      id: "g4n-hare",
      name: "三村のハーレー",
      en: "Three-village Hare",
      type: "並列レーン・航跡型",
      color: "#13334c",
      img: "./assets/gemini4neon/hare.svg",
      idea: "旧暦5月4日の糸満ハーレーで西村・中村・新島の三村がサバニで競漕する姿から、3件のお知らせを3本のレーンで並列比較し、予約を航跡の3ステップでリズミカルに進める構成を考えました。",
      use: "複数のお知らせを横並びで素早く見比べ、迷わずテンポよく相談予約まで完了したい市民向け。",
      refs: [
        {
          label: "糸満市「市指定無形民俗文化財 糸満ハーレー」",
          url: "https://www.city.itoman.lg.jp/soshiki/31/21600.html",
        },
        {
          label: "糸満市「糸満のハーリー・ハーレー」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/15706.html",
        },
      ],
    },
    {
      id: "g4n-hakugindo",
      name: "白銀堂の間合い",
      en: "Pause of Hakugindo",
      type: "誤操作防止・二段階確認型",
      color: "#4f634c",
      img: "./assets/gemini4neon/hakugindo.svg",
      idea: "白銀堂に伝わる黄金言葉「意地ぬ出じらぁ手引き、手ぬ出じらぁ意地引き」から、焦って誤送信させず一呼吸おいて確認できる余白と二段階確認の行政UIを設計しました。",
      use: "重要な申請や相談予約で、早とちりや入力ミスを防ぎながら落ち着いて手続きしたい人向け。",
      refs: [
        {
          label: "糸満市「白銀堂」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/1822.html",
        },
      ],
    },
    {
      id: "g4n-ryukyuglass",
      name: "琉球ガラスの器",
      en: "Ryukyu Glass Vessel",
      type: "透過フォーカス・ライブ確認型",
      color: "#0284c7",
      img: "./assets/gemini4neon/ryukyuglass.svg",
      idea: "糸満の伝統工芸・琉球ガラスの気泡と光彩を着想源に、選んだお知らせだけが澄んで広がるフォーカス表示と、ピル選択で即座に予約内容が透けて見えるライブ確認盤を設計しました。",
      use: "子育て支援や地域講座など、親しみやすさと軽快な操作感を重視する市民サービス向け。",
      refs: [
        {
          label: "糸満市「いとまんの特産品・名産品（琉球ガラス）」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/15968.html",
        },
      ],
    },
    {
      id: "g4n-ishiji",
      name: "平和の礎の円弧",
      en: "Arc of Peace",
      type: "中心軸・整然秩序型",
      color: "#334155",
      img: "./assets/gemini4neon/ishiji.svg",
      idea: "平和祈念公園「平和の礎」の放射状に並ぶ刻銘碑と、慰霊の日の日の出へ伸びるメイン園路から、一本の中心軸に沿って迷わず読み進められる静謐で厳格なレイアウトを設計しました。",
      use: "防災・公文書・公式告示など、正確さと厳粛さ、視線の迷いのなさが最優先される行政ページ向け。",
      refs: [
        {
          label: "糸満市「平和祈念公園・平和の礎」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/1833.html",
        },
      ],
    },
    {
      id: "g4n-compass",
      name: "万次郎の羅針盤",
      en: "Manjiro Compass",
      type: "海図ログ・方位マトリクス型",
      color: "#1e3a5f",
      img: "./assets/gemini4neon/compass.svg",
      idea: "ジョン万次郎が大度浜海岸へ上陸した歴史と航海術書・コンパスから、現在地を座標で示す航海日誌風のお知らせと、相談内容×時間帯を方位マトリクスで選ぶ予約UIを設計しました。",
      use: "移住相談や窓口ガイドなど、初めて訪れる利用者を迷わせず目的地へ導きたい案内サイト向け。",
      refs: [
        {
          label: "糸満市「ジョン万次郎 上陸の地」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/1873.html",
        },
        {
          label: "糸満市「大度浜海岸（ジョン万ビーチ）」",
          url: "https://www.city.itoman.lg.jp/site/kankou-navi/1810.html",
        },
      ],
    },
  ];

  const backnoteHtml = (c) => `
    <section class="g4n-backnote">
      <h2>意匠の背景（Gemini 4 Neon）</h2>
      <p>${c.idea}</p>
      <p><strong>適した用途：</strong>${c.use}</p>
      <ul>
        ${c.refs.map((r) => `<li><a href="${r.url}" target="_blank" rel="noopener">${r.label} ↗</a></li>`).join("")}
      </ul>
    </section>
  `;

  function renderHare(c, main, news, switcher) {
    const laneNames = ["西村レーン", "中村レーン", "新島レーン"];
    main.innerHTML = `
      ${switcher}
      <div class="g4n-shell">
        <header class="g4n-hare-head">
          <div>
            <small>GEMINI 4 NEON / STUDY 01 / THREE-VILLAGE HARE</small>
            <h1>${c.name}</h1>
          </div>
          <p class="g4n-sr-note">架空の行政情報・操作体験用（実送信なし）</p>
        </header>

        <section aria-label="地域のお知らせ（3レーン並列）">
          <div class="g4n-hare-lanes">
            ${news
              .map(
                ([date, tag, title, body], i) => `
              <article class="g4n-hare-lane" data-lane="${i}">
                <div class="g4n-hare-meta"><span>${laneNames[i]}</span><span>${date} / ${tag}</span></div>
                <h3>${title}</h3>
                <p>${body}</p>
              </article>
            `,
              )
              .join("")}
          </div>
        </section>

        <section class="g4n-hare-reserve" aria-label="くらしの相談予約">
          <h2>くらしの相談予約（航跡3ステップ）</h2>
          <ol class="g4n-hare-track">
            <li id="h-st1" class="is-active">1. 相談内容</li>
            <li id="h-st2">2. 時間帯</li>
            <li id="h-st3">3. 確認</li>
          </ol>
          <div id="h-step1">
            <p>まず相談内容を選んでください。</p>
            <div class="g4n-hare-choices">
              ${TOPICS.map((t) => `<button type="button" class="g4n-hare-btn" data-topic="${t}" aria-pressed="false">${t}</button>`).join("")}
            </div>
          </div>
          <div id="h-step2" hidden>
            <p>希望の時間帯を選んでください。</p>
            <div class="g4n-hare-choices">
              ${SLOTS.map((s) => `<button type="button" class="g4n-hare-btn" data-slot="${s}" aria-pressed="false">${s}</button>`).join("")}
            </div>
          </div>
          <div id="h-step3" hidden aria-live="polite">
            <h3>予約内容の確認</h3>
            <p id="h-summary"></p>
            <p class="g4n-sr-note">模擬予約の確認はここまでです。入力内容は送信されません。</p>
            <button type="button" id="h-reset" class="g4n-hare-btn primary">選び直す</button>
          </div>
        </section>
        ${backnoteHtml(c)}
      </div>
    `;

    let topic = "";
    let slot = "";
    const st1 = main.querySelector("#h-st1");
    const st2 = main.querySelector("#h-st2");
    const st3 = main.querySelector("#h-st3");
    const p1 = main.querySelector("#h-step1");
    const p2 = main.querySelector("#h-step2");
    const p3 = main.querySelector("#h-step3");
    const summary = main.querySelector("#h-summary");

    main.querySelectorAll("[data-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        topic = btn.dataset.topic;
        main.querySelectorAll("[data-topic]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        st1.className = "is-done";
        st2.className = "is-active";
        p2.hidden = false;
      });
    });

    main.querySelectorAll("[data-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        slot = btn.dataset.slot;
        main.querySelectorAll("[data-slot]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        st2.className = "is-done";
        st3.className = "is-active";
        summary.textContent = `${topic} ／ ${slot}`;
        p1.hidden = true;
        p2.hidden = true;
        p3.hidden = false;
        main.querySelector("#h-reset").focus();
      });
    });

    main.querySelector("#h-reset").addEventListener("click", () => {
      topic = "";
      slot = "";
      main.querySelectorAll("[data-topic],[data-slot]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      st1.className = "is-active";
      st2.className = "";
      st3.className = "";
      p1.hidden = false;
      p2.hidden = true;
      p3.hidden = true;
    });
  }

  function renderHakugindo(c, main, news, switcher) {
    main.innerHTML = `
      ${switcher}
      <div class="g4n-shell g4n-haku-wrap">
        <header class="g4n-haku-head">
          <p class="kicker">GEMINI 4 NEON / STUDY 02 / PAUSE OF HAKUGINDO</p>
          <h1>${c.name}</h1>
          <p class="g4n-sr-note">架空の行政情報・操作体験用（実送信なし）</p>
          <p class="g4n-haku-maxim">「意地ぬ出じらぁ手引き、手ぬ出じらぁ意地引き」—— ひと呼吸おいて確かめる窓口。</p>
        </header>

        <section class="g4n-haku-section" aria-label="地域のお知らせ">
          <h2>地域のお知らせ</h2>
          ${news
            .map(
              ([date, tag, title, body], i) => `
            <details class="g4n-haku-item" ${i === 0 ? "open" : ""}>
              <summary><small>${date}・${tag}</small><strong>${title}</strong></summary>
              <p>${body}</p>
            </details>
          `,
            )
            .join("")}
        </section>

        <section class="g4n-haku-section" aria-label="くらしの相談予約">
          <h2>くらしの相談予約</h2>
          <div class="g4n-haku-card">
            <form id="haku-form">
              <label class="g4n-haku-field">
                <span>相談内容</span>
                <select id="haku-topic" required>
                  <option value="">選んでください</option>
                  ${TOPICS.map((t) => `<option>${t}</option>`).join("")}
                </select>
              </label>
              <label class="g4n-haku-field">
                <span>希望の時間帯</span>
                <select id="haku-slot" required>
                  <option value="">選んでください</option>
                  ${SLOTS.map((s) => `<option>${s}</option>`).join("")}
                </select>
              </label>
              <button type="submit" class="g4n-haku-action">一呼吸おいて確認へ進む</button>
            </form>
            <div id="haku-review" class="g4n-haku-pause" hidden aria-live="polite">
              <h3>予約内容の確認</h3>
              <p id="haku-summary"></p>
              <p class="g4n-sr-note">模擬予約の確認はここまでです。入力内容は送信されません。</p>
              <button type="button" id="haku-edit" class="g4n-haku-action ghost">選び直す</button>
            </div>
          </div>
        </section>
        ${backnoteHtml(c)}
      </div>
    `;

    const form = main.querySelector("#haku-form");
    const review = main.querySelector("#haku-review");
    const summary = main.querySelector("#haku-summary");
    const edit = main.querySelector("#haku-edit");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      summary.textContent = `${main.querySelector("#haku-topic").value} ／ ${main.querySelector("#haku-slot").value}`;
      form.hidden = true;
      review.hidden = false;
      edit.focus();
    });

    edit.addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      main.querySelector("#haku-topic").focus();
    });
  }

  function renderRyukyuGlass(c, main, news, switcher) {
    main.innerHTML = `
      ${switcher}
      <div class="g4n-shell">
        <header class="g4n-glass-hero">
          <small>GEMINI 4 NEON / STUDY 03 / RYUKYU GLASS VESSEL</small>
          <h1>${c.name}</h1>
          <p class="g4n-sr-note">光を通して見渡す、架空の市民窓口（実送信なし）</p>
        </header>

        <div class="g4n-glass-grid">
          <section class="g4n-glass-panel" aria-label="地域のお知らせ">
            <h2>地域のお知らせ</h2>
            <div>
              ${news
                .map(
                  ([date, tag, title], i) => `
                <button type="button" class="g4n-glass-newsbtn" data-news="${i}" aria-pressed="${i === 0 ? "true" : "false"}">
                  <small>${date} / ${tag}</small><br /><strong>${title}</strong>
                </button>
              `,
                )
                .join("")}
            </div>
            <div class="g4n-glass-focus" id="glass-focus" aria-live="polite">
              <strong>${news[0][2]}</strong>
              <p>${news[0][3]}</p>
            </div>
          </section>

          <section class="g4n-glass-panel" aria-label="くらしの相談予約">
            <h2>くらしの相談予約</h2>
            <p><strong>1. 相談内容</strong></p>
            <div class="g4n-glass-pills">
              ${TOPICS.map((t) => `<button type="button" class="g4n-glass-pill" data-gtopic="${t}" aria-pressed="false">${t}</button>`).join("")}
            </div>
            <p><strong>2. 希望の時間帯</strong></p>
            <div class="g4n-glass-pills">
              ${SLOTS.map((s) => `<button type="button" class="g4n-glass-pill" data-gslot="${s}" aria-pressed="false">${s}</button>`).join("")}
            </div>
            <div class="g4n-glass-live" aria-live="polite">
              <strong>ライブ確認盤</strong>
              <p id="glass-live-text">相談内容と時間帯を選ぶと、ここに内容が澄んで表示されます。</p>
              <button type="button" id="glass-reset" class="g4n-glass-pill" hidden>選び直す</button>
            </div>
          </section>
        </div>
        ${backnoteHtml(c)}
      </div>
    `;

    const focus = main.querySelector("#glass-focus");
    main.querySelectorAll("[data-news]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.news);
        main.querySelectorAll("[data-news]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        focus.innerHTML = `<strong>${news[idx][2]}</strong><p>${news[idx][3]}</p>`;
      });
    });

    let gTopic = "";
    let gSlot = "";
    const liveText = main.querySelector("#glass-live-text");
    const resetBtn = main.querySelector("#glass-reset");

    const updateLive = () => {
      if (gTopic && gSlot) {
        liveText.textContent = `確認：${gTopic} ／ ${gSlot}（模擬予約の確認はここまでです。送信されません）`;
        resetBtn.hidden = false;
      } else if (gTopic || gSlot) {
        liveText.textContent = `選択中：${gTopic || "（相談内容未選択）"} ／ ${gSlot || "（時間帯未選択）"}`;
        resetBtn.hidden = true;
      } else {
        liveText.textContent = "相談内容と時間帯を選ぶと、ここに内容が澄んで表示されます。";
        resetBtn.hidden = true;
      }
    };

    main.querySelectorAll("[data-gtopic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        gTopic = btn.dataset.gtopic;
        main.querySelectorAll("[data-gtopic]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        updateLive();
      });
    });

    main.querySelectorAll("[data-gslot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        gSlot = btn.dataset.gslot;
        main.querySelectorAll("[data-gslot]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        updateLive();
      });
    });

    resetBtn.addEventListener("click", () => {
      gTopic = "";
      gSlot = "";
      main.querySelectorAll("[data-gtopic],[data-gslot]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      updateLive();
    });
  }

  function renderIshiji(c, main, news, switcher) {
    main.innerHTML = `
      ${switcher}
      <div class="g4n-shell g4n-ishiji-axis">
        <header class="g4n-ishiji-head">
          <small>GEMINI 4 NEON / STUDY 04 / ARC OF PEACE</small>
          <h1>${c.name}</h1>
          <p class="g4n-sr-note">中心軸に沿って読む、架空の行政情報・予約体験（実送信なし）</p>
        </header>

        <section aria-label="地域のお知らせ">
          <h2>地域のお知らせ</h2>
          <div class="g4n-ishiji-list">
            ${news
              .map(
                ([date, tag, title, body], i) => `
              <article class="g4n-ishiji-tablet">
                <small>0${i + 1}　|　${date}　|　${tag}</small>
                <h3>${title}</h3>
                <p>${body}</p>
              </article>
            `,
              )
              .join("")}
          </div>
        </section>

        <section aria-label="くらしの相談予約">
          <h2>くらしの相談予約</h2>
          <div class="g4n-ishiji-form">
            <form id="ishiji-form">
              <label>
                相談内容
                <select id="ishiji-topic" required>
                  <option value="">選んでください</option>
                  ${TOPICS.map((t) => `<option>${t}</option>`).join("")}
                </select>
              </label>
              <label>
                希望の時間帯
                <select id="ishiji-slot" required>
                  <option value="">選んでください</option>
                  ${SLOTS.map((s) => `<option>${s}</option>`).join("")}
                </select>
              </label>
              <button type="submit" class="g4n-ishiji-btn">予約内容を確認する</button>
            </form>
            <div id="ishiji-review" hidden aria-live="polite">
              <h3>予約内容の確認</h3>
              <p id="ishiji-summary"></p>
              <p class="g4n-sr-note">模擬予約の確認はここまでです。入力内容は送信されません。</p>
              <button type="button" id="ishiji-edit" class="g4n-ishiji-btn sub">選び直す</button>
            </div>
          </div>
        </section>
        ${backnoteHtml(c)}
      </div>
    `;

    const form = main.querySelector("#ishiji-form");
    const review = main.querySelector("#ishiji-review");
    const summary = main.querySelector("#ishiji-summary");
    const edit = main.querySelector("#ishiji-edit");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      summary.textContent = `${main.querySelector("#ishiji-topic").value} ／ ${main.querySelector("#ishiji-slot").value}`;
      form.hidden = true;
      review.hidden = false;
      edit.focus();
    });

    edit.addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      main.querySelector("#ishiji-topic").focus();
    });
  }

  function renderCompass(c, main, news, switcher) {
    main.innerHTML = `
      ${switcher}
      <div class="g4n-shell">
        <div class="g4n-comp-chart">
          <p class="g4n-comp-coord">26°05'N 127°41'E // GEMINI 4 NEON / STUDY 05 / MANJIRO COMPASS</p>
          <h1>${c.name}</h1>
          <p class="g4n-sr-note">海図と羅針盤で目的地へ導く、架空の行政窓口（実送信なし）</p>

          <div class="g4n-comp-grid">
            <section class="g4n-comp-box" aria-label="地域のお知らせ（航海日誌）">
              <h2>航海日誌（地域のお知らせ）</h2>
              <div class="g4n-comp-tabs" role="tablist">
                ${news
                  .map(
                    ([date, tag], i) => `
                  <button type="button" class="g4n-comp-tab" role="tab" data-ctab="${i}" aria-selected="${i === 0 ? "true" : "false"}">${date} ${tag}</button>
                `,
                  )
                  .join("")}
              </div>
              <div id="comp-log" aria-live="polite">
                <h3>${news[0][2]}</h3>
                <p>${news[0][3]}</p>
              </div>
            </section>

            <section class="g4n-comp-box" aria-label="くらしの相談予約（方位マトリクス）">
              <h2>航路予約（相談内容 × 時間帯）</h2>
              <p>交点を選んで予約内容を確認します。</p>
              <table class="g4n-comp-matrix">
                <thead>
                  <tr>
                    <th>相談内容</th>
                    ${SLOTS.map((s) => `<th>${s}</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${TOPICS.map(
                    (t) => `
                    <tr>
                      <th>${t}</th>
                      ${SLOTS.map(
                        (s) => `<td><button type="button" class="g4n-comp-cellbtn" data-ctopic="${t}" data-cslot="${s}" aria-pressed="false">選択</button></td>`,
                      ).join("")}
                    </tr>
                  `,
                  ).join("")}
                </tbody>
              </table>
              <div id="comp-review" hidden aria-live="polite" style="margin-top:1rem;">
                <strong>予約内容の確認：</strong>
                <p id="comp-summary"></p>
                <p class="g4n-sr-note">模擬予約の確認はここまでです。入力内容は送信されません。</p>
                <button type="button" id="comp-reset" class="g4n-comp-tab">選び直す</button>
              </div>
            </section>
          </div>
        </div>
        ${backnoteHtml(c)}
      </div>
    `;

    const logBox = main.querySelector("#comp-log");
    main.querySelectorAll("[data-ctab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const idx = Number(tab.dataset.ctab);
        main.querySelectorAll("[data-ctab]").forEach((b) => b.setAttribute("aria-selected", String(b === tab)));
        logBox.innerHTML = `<h3>${news[idx][2]}</h3><p>${news[idx][3]}</p>`;
      });
    });

    const review = main.querySelector("#comp-review");
    const summary = main.querySelector("#comp-summary");
    const reset = main.querySelector("#comp-reset");

    main.querySelectorAll(".g4n-comp-cellbtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        main.querySelectorAll(".g4n-comp-cellbtn").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
          b.textContent = b === btn ? "選択中" : "選択";
        });
        summary.textContent = `${btn.dataset.ctopic} ／ ${btn.dataset.cslot}`;
        review.hidden = false;
      });
    });

    reset.addEventListener("click", () => {
      main.querySelectorAll(".g4n-comp-cellbtn").forEach((b) => {
        b.setAttribute("aria-pressed", "false");
        b.textContent = "選択";
      });
      review.hidden = true;
    });
  }

  window.GEMINI4NEON = {
    concepts,
    render(c, { main, news, switcher }) {
      document.body.dataset.design = c.id;
      document.title = c.name + "｜糸満意匠室";
      if (c.id === "g4n-hare") renderHare(c, main, news, switcher);
      else if (c.id === "g4n-hakugindo") renderHakugindo(c, main, news, switcher);
      else if (c.id === "g4n-ryukyuglass") renderRyukyuGlass(c, main, news, switcher);
      else if (c.id === "g4n-ishiji") renderIshiji(c, main, news, switcher);
      else if (c.id === "g4n-compass") renderCompass(c, main, news, switcher);
    },
  };
})();
