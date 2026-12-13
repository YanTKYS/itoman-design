"use strict";

// Kimi K3 発案・Opus 設計実装の個別案を発展させた5案の初期試作。
// 予約・絞り込み・詳細の正本は共通の state。ここでは表示の切替だけを持つ。
const kimiOpus = (() => {
  const refs = {
    bibi: [
      "琉球新報　美々ビーチの海開き",
      "https://ryukyushimpo.jp/news/entry-2926578.html",
    ],
    salt: [
      "琉球新報　西崎町の製塩メーカー（2016年）",
      "https://ryukyushimpo.jp/news/entry-348649.html",
    ],
    suisan: [
      "沖縄県　糸満圏域 総合水産基盤整備事業計画（PDF）",
      "https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/011/051/itomankeniki.pdf",
    ],
    yoza: [
      "琉球新報　与座地区のガイドツアー（与座川と水車）",
      "https://ryukyushimpo.jp/news/prentry-202165.html",
    ],
    bunka: [
      "文化遺産オンライン　喜屋武海岸及び荒崎海岸",
      "https://online.bunka.go.jp/heritages/region/47/47210",
    ],
  };
  const guide = (ref, body) => ({
    source: [null, ref[0]],
    url: ref[1],
    ...body,
  });
  const guides = {
    bibi: guide(refs.bibi, {
      type: "ゴシック体。線の上は行間を広く取り、線の下は操作の高さを48px以上にそろえます。線の上下の余白は24pxに固定し、境界の位置で役割が分かるようにします。",
      layout:
        "線の上の淡い空色の面に案内・状況・控え、線の下の海色の面に選択肢・絞り込み・ボタンを置きます。境界線には「ここから選ぶ」など次の行為を書き、橙は選択中の要約だけに使います。",
      roles:
        "市民は線の上で窓口と場所を読み、線の下で用件と時間を選びます。職員は線の上で本日の状況を読み、線の下で絞り込みと詳細を操作します。受付の各行にも細い境界を引き、情報と操作を分けます。",
      contrast:
        "青紋は次の一手を順に示し、真壁の地平は列をそろえて照合します。美々の水平線は読む領域と操作する領域の境目を固定し、どの画面でも線の位置で役割を伝えます。夕景の演出には頼りません。",
    }),
    crystal: guide(refs.salt, {
      type: "ゴシック体と桁幅のそろう数字。大粒・中粒・小粒の単位を24・16・12pxとし、文字の間隔・余白・枠をその倍数でそろえます。",
      layout:
        "藍の細線で格子を描き、選択は藍の面、補足は淡い藍。大粒はカード、中粒は表、小粒は時刻と相談内容の格子に組み替えます。どの密度でも受付番号・状態・選んだ内容を残します。",
      roles:
        "市民は大粒で説明を読んで選び、小粒で選択肢を一度に見渡せます。職員は中粒の表で照合し、小粒の格子で時間帯の偏りを読み、大粒で一件ずつ確かめます。",
      contrast:
        "ミーカガンは文字の大きさと明暗差を調整し、真壁の地平は列の位置をそろえます。西崎の結晶は同じ情報の配置そのものをカード・表・格子に組み替え、密度を変えても選択と絞り込みを保ちます。",
    }),
    budo: guide(refs.suisan, {
      type: "ゴシック体。房の見出しは太く、中の粒（選択肢や記録）は一段小さく詰めます。房と房の間は24px、房の中は8pxで、まとまりを余白で示します。",
      layout:
        "緑の茎線で房をつなぎ、開いた房だけ中身を表示します。選んだ条件は器に粒として並び、各粒に「外す」を付けます。器は常に見える位置に置きます。",
      roles:
        "市民は相談内容の房から開き、選ぶと次の房が開きます。器で選んだ内容を確かめ、一つずつ外せます。職員は相談内容ごとの房で受付を開き、絞り込みと開いた詳細を器から個別に解除できます。",
      contrast:
        "ガジュマルは用件から担当係へ枝をたどり、花垣は用件ごとの面で分類し、琉球ガラスの器は進捗と結果を示します。海ぶどうの房は段階的に開くことと、選んだ条件を集めて一つずつ戻せることに焦点を置きます。",
    }),
    suisha: guide(refs.yoza, {
      type: "ゴシック体。輪の上の選択肢は短い語に限り、中心に選んだ組み合わせを示します。輪と輪の間隔を一定にし、押せる範囲は44px以上にします。",
      layout:
        "木の茶色で輪と選択、水色で選んだ時間の区間を示します。内輪は相談内容、外輪は時間。いつでも通常の一覧に切り替えられ、どちらでも同じ選択を保ちます。",
      roles:
        "市民は二つの輪で組み合わせを選び、中心で確かめます。職員向けの台帳は通常の行で表示し、状態の絞り込みだけを小さな輪にまとめます。",
      contrast:
        "大綱は片方の条件だけを変える操作、菊畑の灯りは日付と時刻の交点の表で二条件を選びます。与座の水車は少数の選択肢を放射状に並べ、組み合わせを中心で読みます。選択肢が多い場面や表には使いません。",
    }),
    arasaki: guide(refs.bunka, {
      type: "見出しは明朝体、地点名と理由はゴシック体。道のりの地点は等間隔に置き、現在地は大きな印、終点は岬の形で示します。",
      layout:
        "深い青緑の実線は通過した区間、点線はまだ進めない区間、橙の岬は終点です。進めない地点には理由を添え、地点を押すと該当する欄へ戻れます。",
      roles:
        "市民は道のりで現在地と残りを確かめ、先端で確認します。確認後も地点を選んで戻れます。職員は受付ごとの道のりで、どこで止まっているか、終点まで何が残るかを読みます。",
      contrast:
        "青紋は次に押す場所を、スージグヮーは中断した場所への戻り道を示します。荒崎の先端は、現在地・進める範囲・進めない理由・終点を一本の道のりにまとめ、確認後もどの地点にも戻れることを重視します。",
    }),
  };
  const heading = {
    bibi: [
      "線の上で案内を読み、線の下で選びます。",
      "線の上で状況を読み、線の下で操作します。",
    ],
    crystal: [
      "粒の大きさで、同じ選択肢の並べ方を変えられます。",
      "粒の大きさで、カード・表・格子に切り替えます。",
    ],
    budo: [
      "房を開いて選ぶと、器に集まります。",
      "相談内容の房を開き、条件は器から外せます。",
    ],
    suisha: [
      "内輪で相談内容、外輪で時間を選びます。",
      "台帳は通常の行。状態の絞り込みを輪にまとめます。",
    ],
    arasaki: [
      "道のりで現在地と、確認で終わる先端を示します。",
      "受付ごとに、止まっている地点と理由を示します。",
    ],
  };

  const current = () => services[state.topic];
  const time = () => slots[state.time];
  const picked = () =>
    `${current()?.name ?? "相談内容は未選択"} ／ ${time() ?? "時間は未選択"}`;
  const note = (html, tag = "div", cls = "") =>
    `<${tag} class="live-note ${cls}" aria-live="polite">${html}</${tag}>`;
  const topicNames = (extra = () => "") =>
    radios(
      "topic",
      "相談内容",
      services.map((s, i) => `<span><strong>${s.name}</strong>${extra(s, i)}</span>`),
    );
  const count = (status) => bookings.filter((b) => b.status === status).length;
  const shown = () => states[state.filter] || "すべての予約";

  // ---- 美々の水平線 ----
  const line = (label, extra = "") =>
    `<div class="hz-line"><span>${label}</span>${extra}</div>`;
  const zone = (label) => `<p class="hz-zone">${label}</p>`;
  function bibiBooking(action) {
    return `<form class="booking hz-form">
      <section class="hz-sky" aria-labelledby="hz-read">${zone("読む")}
        <h2 id="hz-read">相談の案内</h2>${dateLine()}
        <dl class="hz-guide">${services
          .map(
            (s) =>
              `<div><dt>${s.name}</dt><dd>${s.hint}<span>${icon("place")}${place(s)}</span></dd></div>`,
          )
          .join("")}</dl>
      </section>
      ${line("ここから選ぶ", note(picked(), "p", "hz-pick"))}
      <section class="hz-sea" aria-label="選ぶ">${zone("決める")}
        <div class="hz-fields">${topicNames()}${timeChoice()}</div>${action}
      </section></form>`;
  }
  function bibiRecord(b) {
    return `<li class="hz-record"><div class="hz-up"><strong class="start">${b.time}</strong>
      <span class="hz-what"><b>${b.service.name}</b><small><span class="code">${b.id}</span>　${place(b.service)}</small></span>${statusLabel(b.status)}</div>
      <div class="hz-down">${detailButton(b)}</div>${detail(b)}</li>`;
  }
  function bibiDesk(rows) {
    const urgent = count(2);
    return `<div class="desk hz-desk">
      <section class="hz-sky" aria-labelledby="hz-state">${zone("読む")}
        <h2 id="hz-state">${day}の受付　${bookings.length}件</h2>
        <p>${states.map((s, i) => `${s} ${count(i)}件`).join("、")}。${urgent ? `要対応の${urgent}件は時間の再確認が必要です。` : ""}</p>
        <p class="hz-legend">${states.map((_, i) => statusLabel(i)).join("")}</p>
      </section>
      ${line("ここから操作")}
      <section class="hz-sea" aria-label="操作">${zone("操作する")}${filters()}
        <h2 aria-live="polite">${shown()}　${rows.length}件</h2>
        <ol class="hz-records">${rows.map(bibiRecord).join("")}</ol>
      </section></div>`;
  }

  // ---- 西崎の結晶 ----
  let grain = "m";
  const grains = [
    ["l", "大粒", "説明つき"],
    ["m", "中粒", "標準"],
    ["s", "小粒", "一覧性"],
  ];
  function grainControl() {
    return `<div class="cr-grain" role="group" aria-label="粒の大きさ（表示の密度）"><span aria-hidden="true">粒の大きさ</span>${grains
      .map(
        ([key, label, hint]) =>
          `<button type="button" data-grain="${key}" aria-pressed="${grain === key}"><i aria-hidden="true"></i>${label}<small>${hint}</small></button>`,
      )
      .join("")}</div>`;
  }
  const crystalTopics = () =>
    topicNames((s) =>
      grain === "l"
        ? `<small>${s.hint}</small><small class="cr-place">${place(s)}</small>`
        : `<small class="cr-place">${grain === "s" ? s.room : place(s)}</small>`,
    );
  function crystalBooking(action) {
    return `<form class="booking cr-form" data-grain="${grain}">
      ${grainControl()}
      <div class="cr-fields">${crystalTopics()}${dateLine()}${timeChoice()}</div>
      <aside class="cr-summary"><h2>選んだ内容</h2><div id="preview" aria-live="polite">${receipt(current(), time())}</div>${action}</aside>
    </form>`;
  }
  function crystalCard(b) {
    return `<article class="cr-card"><div class="cr-card-head"><strong class="start">${b.time}</strong>${statusLabel(b.status)}</div>
      <h3>${b.service.name}</h3><p>${place(b.service)}</p>
      <div class="cr-card-foot"><span class="code">${b.id}</span>${detailButton(b)}</div>${detail(b)}</article>`;
  }
  function crystalMatrix(rows) {
    return `<table class="cr-matrix"><caption>開始時刻と相談内容の格子</caption>
      <thead><tr><th scope="col">開始</th>${services.map((s) => `<th scope="col">${s.name}<small>${s.room}</small></th>`).join("")}</tr></thead>
      <tbody>${slots
        .map(
          (t) =>
            `<tr><th scope="row">${t}</th>${services
              .map((s) => {
                const hits = rows.filter((b) => b.time === t && b.service === s);
                return `<td>${hits.map((b) => `<div class="cr-cell"><span class="code">${b.id}</span>${statusLabel(b.status)}${detailButton(b)}</div>`).join("") || '<span class="cr-empty">—</span>'}</td>`;
              })
              .join("")}</tr>`,
        )
        .join("")}</tbody></table>
      <div class="cr-details">${rows.map((b) => detail(b)).join("")}</div>`;
  }
  function crystalDesk(rows) {
    const list =
      grain === "l"
        ? `<div class="cr-cards">${rows.map(crystalCard).join("")}</div>`
        : grain === "m"
          ? table(rows)
          : crystalMatrix(rows);
    return `<div class="desk cr-desk" data-grain="${grain}">${grainControl()}${filters()}
      <h2 aria-live="polite">${shown()}　${rows.length}件<small>${{ l: "カード", m: "表", s: "格子" }[grain]}で表示</small></h2>${list}</div>`;
  }

  // ---- 海ぶどうの房 ----
  const ripe = { topic: true, time: false };
  const shut = new Set();
  function bunch(name, title, content, chosen) {
    const open = ripe[name];
    return `<section class="bd-bunch${chosen ? " is-picked" : ""}">
      <h2><button type="button" data-bunch="${name}" aria-expanded="${open}" aria-controls="bd-${name}">
        <span class="bd-knot" aria-hidden="true"></span>${title}<small>${chosen || "未選択"}</small></button></h2>
      <div class="bd-grapes" id="bd-${name}" ${open ? "" : "hidden"}>${content}</div></section>`;
  }
  // removable が false のとき（確認画面・設計と部品の見本）は、粒を表示するだけで「外す」を付けない。
  function beads(removable = true) {
    const items = [
      ["topic", "相談内容", current()?.name],
      ["time", "希望時間", time() && `${day}　${time()}`],
    ].filter(([, , value]) => value);
    return items.length
      ? `<ul>${items.map(([name, label, value]) => `<li><span><small>${label}</small>${value}</span>${removable ? `<button type="button" class="secondary" data-unpick="${name}" aria-label="${label}「${value}」を外す">外す</button>` : ""}</li>`).join("")}</ul>`
      : "<p>房から選ぶと、ここに粒が入ります。</p>";
  }
  function budoBooking(action) {
    if (current()) ripe.time = true;
    return `<form class="booking bd-form" novalidate>
      <div class="bd-stem">
        ${bunch("topic", "相談内容", topicNames((s) => `<small>${s.hint}　${place(s)}</small>`), current()?.name)}
        ${bunch("time", "希望時間", dateLine() + timeChoice(), time())}
      </div>
      <aside class="bd-tray"><h2>器　<small>選んだ条件</small></h2>${note(beads())}
        <p class="bd-why" id="bd-why" aria-live="assertive"></p>${action}</aside></form>`;
  }
  function budoRecord(b) {
    return `<li class="bd-record"><div class="bd-line"><strong class="start">${b.time}</strong><span class="code">${b.id}</span>${statusLabel(b.status)}${detailButton(b)}</div>${detail(b)}</li>`;
  }
  function trayChips() {
    const chips = [];
    if (state.filter !== -1)
      chips.push(
        `<li><span><small>絞り込み</small>${states[state.filter]}</span><button type="button" class="secondary" data-unfilter aria-label="絞り込み「${states[state.filter]}」を外す">外す</button></li>`,
      );
    for (const id of state.expanded)
      chips.push(
        `<li><span><small>開いた詳細</small>${id}</span><button type="button" class="secondary" data-unopen="${id}" aria-label="${id} の詳細を閉じる">閉じる</button></li>`,
      );
    return chips.length
      ? `<ul>${chips.join("")}</ul>${chips.length > 1 ? '<button type="button" class="secondary bd-empty" data-unall>すべて外す</button>' : ""}`
      : "<p>絞り込みや開いた詳細が、ここに集まります。</p>";
  }
  function budoDesk(rows) {
    return `<div class="desk bd-desk"><div class="bd-main">${filters()}
      <h2 aria-live="polite">${shown()}　${rows.length}件</h2>
      <div class="bd-stem">${services
        .map((s, i) => {
          const members = rows.filter((b) => b.service === s);
          const open = !shut.has(i);
          return `<section class="bd-bunch"><h3><button type="button" data-shelf="${i}" aria-expanded="${open}" aria-controls="bd-shelf-${i}">
            <span class="bd-knot" aria-hidden="true"></span>${s.name}<small>${members.length}件　${s.room}</small></button></h3>
            <ul class="bd-grapes" id="bd-shelf-${i}" ${open ? "" : "hidden"}>${members.map(budoRecord).join("") || "<li class=\"bd-none\">この房に該当する受付はありません。</li>"}</ul></section>`;
        })
        .join("")}</div></div>
      <aside class="bd-tray"><h2>器　<small>いまの条件</small></h2>${note(trayChips())}</aside></div>`;
  }

  // ---- 与座の水車 ----
  let wheel = true;
  const inner = [0, 120, 240];
  const outer = [60, 180, 300];
  function modeSwitch() {
    return `<div class="sw-mode" role="group" aria-label="選び方">${[
      ["1", "水車で選ぶ"],
      ["0", "一覧で選ぶ"],
    ]
      .map(([key, label]) => `<button type="button" data-wheel="${key}" aria-pressed="${wheel === (key === "1")}">${label}</button>`)
      .join("")}</div>`;
  }
  function ring(name, title, items, angles) {
    return `<fieldset class="${name} sw-ring"><legend>${title}</legend><div class="options">${items
      .map(
        (content, i) => `<label style="--a:${angles[i]}deg">
        <input type="radio" required name="${name}" value="${i}" ${state[name] === String(i) ? "checked" : ""}>${content}</label>`,
      )
      .join("")}</div></fieldset>`;
  }
  const hub = () =>
    `<span>${current()?.name ?? "相談内容"}</span><b>${time() ?? "--:--"}</b>`;
  // 選んだ区間の角度。未選択は data-t / data-p が空になり、強調を消す。
  const wheelStyle = () =>
    `--ta:${outer[state.time] ?? 0};--pa:${inner[state.topic] ?? 0}`;
  const wheelAttrs = () =>
    `data-t="${state.time}" data-p="${state.topic}" style="${wheelStyle()}"`;
  function suishaBooking(action) {
    const body = wheel
      ? `<div class="sw-wheel" ${wheelAttrs()}>
          ${ring("topic", "相談内容（内輪）", services.map((s) => `<span>${s.name.replace("の", "の<wbr>")}</span>`), inner)}
          ${ring("time", "希望時間（外輪）", slots.map((t) => `<strong>${t}</strong>`), outer)}
          ${note(hub(), "p", "sw-hub")}
        </div>`
      : `<div class="sw-list">${topicNames((s) => `<small>${place(s)}</small>`)}${timeChoice()}</div>`;
    return `<form class="booking sw-form">${modeSwitch()}${body}
      <aside class="sw-side">${dateLine()}
        <dl class="sw-key"><div><dt>内輪</dt><dd>相談内容（3）</dd></div><div><dt>外輪</dt><dd>希望時間（3）</dd></div></dl>
        <div id="preview" aria-live="polite">${receipt(current(), time())}</div>${action}</aside></form>`;
  }
  function suishaDesk(rows) {
    const choices = ["すべて", ...states];
    return `<div class="desk sw-desk">
      <nav class="filters sw-filter" aria-label="状態で絞り込み"><div class="sw-dial">${choices
        .map(
          (label, i) =>
            `<button data-filter="${i - 1}" aria-pressed="${state.filter === i - 1}" style="--a:${i * 90}deg">${label}<strong>${i === 0 ? bookings.length : count(i - 1)}<small>件</small></strong></button>`,
        )
        .join("")}<p class="sw-dial-hub" aria-hidden="true">${rows.length}<small>件</small></p></div></nav>
      <section><h2 aria-live="polite">${shown()}　${rows.length}件</h2>
        <p class="sw-plain">台帳は通常の行で表示します。輪は状態の絞り込みだけに使います。</p>${table(rows)}</section></div>`;
  }

  // ---- 荒崎の先端 ----
  const stops = [
    ["topic", "相談内容"],
    ["time", "希望時間"],
    ["end", "先端（確認）"],
  ];
  function reach() {
    if (state.reviewing) return { at: 2, why: "先端に着きました。どの地点にも戻れます。" };
    if (!current()) return { at: 0, why: "相談内容を選ぶと、希望時間へ進めます。" };
    if (!time()) return { at: 1, why: "希望時間を選ぶと、先端（確認）まで進めます。" };
    return { at: 2, why: "先端まで進めます。「予約内容を確認する」で確認して終わります。" };
  }
  // sample は設計と部品の見本。地点は押せない表示にし、市民向けへの案内を添える。
  function route(sample = false) {
    const { at, why } = reach();
    const done = (i) => (i === 0 ? current() : i === 1 ? time() : state.reviewing);
    const open = sample
      ? `<figure class="ar-route ar-sample"><figcaption>見本（表示のみ）：現在の選択に応じた道のりです。地点を押して欄へ移る操作は<a data-view href="${destination(theme.id, "resident")}">市民向けの予約</a>で試せます。</figcaption>`
      : '<nav class="ar-route" aria-label="手続きの道のり">';
    return `${open}<ol style="--at:${at}">${stops
      .map(([key, label], i) => {
        const status =
          i === 2 && state.reviewing ? "到着" : done(i) ? "通過" : i === at ? "現在地" : "まだ進めません";
        const value = i === 0 ? current()?.name : i === 1 ? time() : "";
        const inner = `<span class="ar-mark" aria-hidden="true"></span><b>${label}</b><small>${value || status}</small>`;
        return `<li class="${done(i) ? "is-done" : ""} ${i === at ? "is-here" : ""} ${i > at ? "is-ahead" : ""}" ${sample && i === at ? 'aria-current="step"' : ""}>${
          sample
            ? `<span class="ar-point">${inner}</span>`
            : `<button type="button" class="ar-point" data-stop="${key}" ${i === at ? 'aria-current="step"' : ""} ${i > at ? "disabled" : ""}>${inner}</button>`
        }</li>`;
      })
      .join("")}</ol>${
      sample
        ? `<p class="ar-why">${why}</p></figure>`
        : `${note(why, "p", "ar-why")}</nav>`
    }`;
  }
  function arasakiBooking(action) {
    return `<form class="booking ar-form" novalidate>${route()}
      <div class="ar-way">${topicNames((s) => `<small>${place(s)}</small>`)}
        <div class="when">${dateLine()}${timeChoice()}</div></div>
      <div class="ar-cape">${action}</div></form>`;
  }
  const legs = ["受付", "確認", "相談できる"];
  function arasakiRecord(b) {
    const at = [0, 2, 1][b.status];
    const stuck = b.status === 2;
    return `<article class="ar-record${stuck ? " is-stuck" : ""}"><div class="ar-line"><strong class="start">${b.time}</strong>
      <span class="ar-what"><b>${b.service.name}</b><small><span class="code">${b.id}</span>　${b.service.room}</small></span>
      <ol class="ar-mini" aria-label="${b.id} の道のり　${legs[at]}${stuck ? "で停止" : ""}" style="--at:${at}">${legs
        .map((leg, i) => `<li class="${i < at ? "is-done" : ""} ${i === at ? "is-here" : ""}">${leg}</li>`)
        .join("")}</ol>
      ${statusLabel(b.status)}${detailButton(b)}</div>
      ${stuck ? '<p class="ar-stop">止まっている理由：開始時刻の再確認待ち</p>' : ""}${detail(b)}</article>`;
  }
  function arasakiDesk(rows) {
    const tally = [count(0), count(2), count(1)];
    return `<div class="desk ar-desk">
      <ol class="ar-overview" aria-label="段階ごとの件数（全${bookings.length}件）">${legs
        .map((leg, i) => `<li><b>${leg}</b><strong>${tally[i]}<small>件</small></strong><span>${["用件と窓口の確認前", "確認で停止（理由あり）", "終点に到着"][i]}</span></li>`)
        .join("")}</ol>
      ${filters()}<h2 aria-live="polite">${shown()}　${rows.length}件</h2>
      <div class="ar-records">${rows.map(arasakiRecord).join("")}</div></div>`;
  }

  // ---- 共通の入口 ----
  function booking(action) {
    const body = {
      bibi: bibiBooking,
      crystal: crystalBooking,
      budo: budoBooking,
      suisha: suishaBooking,
      arasaki: arasakiBooking,
    }[theme.id](action);
    return banner("窓口相談の予約", heading[theme.id][0]) + body;
  }
  function review() {
    switch (theme.id) {
      case "bibi":
        return line("ここから選び直す");
      case "crystal":
        return `<p class="cr-note">粒の大きさを変えても、選んだ内容は保ちます。</p>`;
      case "budo":
        return `<div class="bd-tray">${beads(false)}</div>`;
      case "suisha":
        return `<p class="sw-hub sw-hub-static">${hub()}</p>`;
      case "arasaki":
        return `${route()}<div class="ar-back"><button type="button" class="secondary" data-back="topic">相談内容まで戻る</button><button type="button" class="secondary" data-back="time">希望時間まで戻る</button></div>`;
    }
    return "";
  }
  function desk(rows) {
    const body = {
      bibi: bibiDesk,
      crystal: crystalDesk,
      budo: budoDesk,
      suisha: suishaDesk,
      arasaki: arasakiDesk,
    }[theme.id](rows);
    return banner("相談予約の管理", day + "　" + heading[theme.id][1]) + body;
  }
  function components() {
    switch (theme.id) {
      case "bibi":
        return `<div class="hz-sample"><div class="hz-sky">${zone("読む")}<p>生活相談室は本館1階です。</p></div>${line("ここから選ぶ")}<div class="hz-sea">${timeChoice()}</div></div>`;
      case "crystal":
        return `<div class="cr-form" data-grain="${grain}">${grainControl()}${timeChoice()}</div>`;
      case "budo":
        return `<div class="bd-stem">${bunch("time", "希望時間", timeChoice(), time())}</div><div class="bd-tray">${note(beads(false))}</div>`;
      case "suisha":
        return `${modeSwitch()}<p class="sw-plain">輪は3件程度の選択肢に限り、一覧表示への切替を必ず添えます。</p>${wheel ? `<div class="sw-wheel sw-small" ${wheelAttrs()}>${ring("time", "希望時間（外輪）", slots.map((t) => `<strong>${t}</strong>`), outer)}${note(hub(), "p", "sw-hub")}</div>` : timeChoice()}`;
      case "arasaki":
        return route(true);
    }
  }

  // 設計と部品の「部品の例」で、操作できる部分と表示のみの部分を分けて示す。
  const sampleNotes = {
    bibi: "時間の選択は操作できます。線の上の案内と境界線は表示のみです。",
    crystal: "粒の大きさの切替と時間の選択は操作できます。",
    budo: "房の開閉と時間の選択は操作できます。器は選んだ内容の表示のみで、ここでは外せません。",
    suisha: "水車と一覧の切替、外輪の時間の選択は操作できます。",
    arasaki: "道のりは表示のみです。地点を押して欄へ移る操作は予約フォームや申請画面で試せます。",
  };
  // 設計と部品の画面に、原案との関係・既存案との違い・実用4画面を加える。
  function manual() {
    const g = guides[theme.id];
    return `<section class="ko-origin"><h2>原案と既存18案との違い</h2><dl>
      <div><dt>個別原案</dt><dd><a href="../?design=${theme.original}">「${theme.name}」（個別研究）→</a><br>発案 Kimi K3 ／ 設計・実装 Claude Opus 5.5（Issue #53）。統一案への展開も Claude Opus 5.5（Issue #55）。</dd></div>
      <div><dt>地域の着想</dt><dd>${theme.motif}。出典：<a href="${g.url}">${g.source[1]} ↗</a></dd></div>
      <div><dt>既存18案との違い</dt><dd>${g.contrast}</dd></div>
      <div><dt>向く用途と制約</dt><dd>${theme.use}。${theme.limit}</dd></div>
      <div><dt>全体と部品の使い分け</dt><dd>${theme.suite}</dd></div>
      <div><dt>守る原則と変えられる表現</dt><dd>${theme.adaptation}</dd></div>
      </dl></section>
      <section><h2>4つの画面への展開</h2>
      <p class="ko-pending">実用画面あり・Skill 未配布。架空データで操作できる研究用の試作です（Issue #59）。この案の Skill はまだ配布していません。</p>
      <dl class="uses">${["市民向けポータル", "電子申請フォーム", "庁内業務システム", "行政ダッシュボード"].map((name, i) => { const key = Object.keys(practical.views)[i]; return `<div><dt><a data-view href="${destination(theme.id, key)}">${name} →</a></dt><dd>${theme.observations[key]}</dd></div>`; }).join("")}</dl>
      <p class="ko-sample-note"><b>部品の例：</b>${sampleNotes[theme.id]}「状態表示とテーブル」は表示のみです。</p></section>`;
  }

  // 共通の確定前に、閉じた房や道のりの先にある未選択を知らせる。
  function blocked() {
    if (!["budo", "arasaki"].includes(theme.id)) return false;
    const missing = !current() ? "topic" : !time() ? "time" : "";
    if (!missing) return false;
    const label = missing === "topic" ? "相談内容" : "希望時間";
    if (theme.id === "budo") {
      ripe[missing] = true;
      openBunch(missing);
      screenRoot.querySelector("#bd-why").textContent = `${label}が未選択です。房から一つ選んでください。`;
    } else {
      screenRoot.querySelector(".ar-why").textContent = `${label}が未選択のため、先端（確認）へは進めません。`;
    }
    screenRoot.querySelector(`[name="${missing}"]`).focus();
    return true;
  }
  function openBunch(name) {
    const button = screenRoot.querySelector(`[data-bunch="${name}"]`);
    if (!button) return;
    button.setAttribute("aria-expanded", "true");
    screenRoot.querySelector("#bd-" + name).hidden = false;
  }

  function update(name) {
    const target = screenRoot.querySelector(".live-note");
    switch (theme.id) {
      case "bibi":
        if (target) target.textContent = picked();
        break;
      case "budo":
        // 市民向けの予約と、設計と部品の見本（器は表示のみ）で、房と器を選択に追従させる。
        if (view !== "resident" && view !== "guide") return;
        if (view === "resident" && name === "topic" && !ripe.time) {
          ripe.time = true;
          openBunch("time");
        }
        if (target) target.innerHTML = beads(view === "resident");
        const why = screenRoot.querySelector("#bd-why");
        if (why) why.textContent = "";
        for (const key of ["topic", "time"]) {
          const value = key === "topic" ? current()?.name : time();
          const section = screenRoot.querySelector(`[data-bunch="${key}"]`)?.closest("section");
          if (!section) continue;
          section.classList.toggle("is-picked", Boolean(value));
          section.querySelector("small").textContent = value || "未選択";
        }
        break;
      case "suisha": {
        const box = screenRoot.querySelector(".sw-wheel");
        if (box) {
          box.style.cssText = wheelStyle();
          Object.assign(box.dataset, { t: state.time, p: state.topic });
        }
        const hubNote = screenRoot.querySelector(".sw-hub");
        if (hubNote) hubNote.innerHTML = hub();
        break;
      }
      case "arasaki": {
        const nav = screenRoot.querySelector(".ar-route");
        if (nav) nav.outerHTML = route();
        break;
      }
    }
  }

  function rerender(selector) {
    renderScreen();
    screenRoot.querySelector(selector)?.focus();
  }
  function handle(button) {
    const data = button.dataset;
    if (data.grain) {
      grain = data.grain;
      rerender(`[data-grain="${grain}"]`);
    } else if (data.wheel) {
      wheel = data.wheel === "1";
      rerender(`[data-wheel="${data.wheel}"]`);
    } else if (data.bunch) {
      const open = button.getAttribute("aria-expanded") !== "true";
      ripe[data.bunch] = open;
      button.setAttribute("aria-expanded", open);
      screenRoot.querySelector("#bd-" + data.bunch).hidden = !open;
    } else if (data.shelf) {
      const i = Number(data.shelf);
      const open = shut.has(i);
      if (open) shut.delete(i);
      else shut.add(i);
      button.setAttribute("aria-expanded", open);
      screenRoot.querySelector("#bd-shelf-" + i).hidden = !open;
    } else if (data.unpick) {
      state[data.unpick] = "";
      state.reviewing = false;
      ripe[data.unpick] = true;
      rerender(`[data-bunch="${data.unpick}"]`);
    } else if ("unfilter" in data || "unall" in data || data.unopen) {
      if (data.unopen) state.expanded.delete(data.unopen);
      else {
        if ("unall" in data) state.expanded.clear();
        state.filter = -1;
      }
      renderScreen();
      (screenRoot.querySelector(".bd-tray button") ?? screenRoot.querySelector(".filters [aria-pressed=true]")).focus();
    } else if (data.stop) {
      if (state.reviewing && data.stop !== "end") {
        state.reviewing = false;
        rerender(`[name="${data.stop}"]:checked`);
      } else if (data.stop === "end") {
        if (state.reviewing) return true;
        screenRoot.querySelector(".ar-cape .primary").focus();
      } else screenRoot.querySelector(`[name="${data.stop}"]:checked, [name="${data.stop}"]`).focus();
    } else if (data.back) {
      state.reviewing = false;
      rerender(`[name="${data.back}"]:checked`);
    } else return false;
    return true;
  }

  // 共通の詳細ボタンで開閉したとき、器の中身だけを更新する。
  function expansion() {
    const tray = screenRoot.querySelector(".bd-tray .live-note");
    if (theme.id === "budo" && tray) tray.innerHTML = trayChips();
  }

  return {
    scope: "kimi-opus",
    guides,
    booking,
    review,
    desk,
    components,
    manual,
    blocked,
    update,
    handle,
    expansion,
  };
})();
