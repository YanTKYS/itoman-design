"use strict";

// 追加7案（Issue #59）の実用画面。記事・下書き・96件の台帳・集計期間は共通画面の状態をそのまま使い、
// ここでは各案の配置と、表示だけに関わる補助操作（密度・選び方・房の開閉・暦の月）を持つ。
function createAddedApplied({
  fields,
  posts,
  cases,
  filter,
  draft,
  options,
  labels,
  statuses,
  months,
  pageSize,
  stats,
  error,
  input,
  formGroups,
  displayValue,
  statusBadge,
  searchResults,
  isChecking,
}) {
  const local = {
    grain: "m",
    wheel: true,
    hub: -1,
    shelves: new Set(),
    dashOpen: new Set(),
    month: null,
    dashMonth: 6,
  };
  // 状態を道のり・レーンに並べるときの順序。並びは試作上の見立てで、処理工程の記録ではない。
  const order = [0, 2, 1];
  const week = ["日", "月", "火", "水", "木", "金", "土"];
  const esc = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const range = () => `${7 - filter.period}〜6月`;
  const line = (label) =>
    `<div class="hz-line"><span>${label}</span></div>`;
  const zone = (label) => `<p class="hz-zone">${label}</p>`;
  const weekday = (m, d) => week[new Date(2026, m - 1, d).getDay()];
  const dayOf = (c) => Number(c.date.slice(3));
  const team = () => fields[draft.field]?.team || "分野を選ぶと表示";
  const laneStyle = (i) => `style="--lane:var(--lane${i})"`;
  const rowsNow = () =>
    searchResults().filter(
      (c) => filter.status === -1 || c.status === filter.status,
    );

  // ---- 共通の小部品 ----
  const grains = [
    ["l", "大粒", "説明つき"],
    ["m", "中粒", "標準"],
    ["s", "小粒", "一覧性"],
  ];
  function grainControl() {
    return `<div class="cr-grain" role="group" aria-label="粒の大きさ（表示の密度）"><span aria-hidden="true">粒の大きさ</span>${grains
      .map(
        ([key, label, hint]) =>
          `<button type="button" data-grain="${key}" aria-pressed="${local.grain === key}"><i aria-hidden="true"></i>${label}<small>${hint}</small></button>`,
      )
      .join("")}</div>`;
  }
  function modeSwitch() {
    return `<div class="sw-mode" role="group" aria-label="選び方">${[
      ["1", "水車で選ぶ"],
      ["0", "一覧で選ぶ"],
    ]
      .map(
        ([key, label]) =>
          `<button type="button" data-wheel="${key}" aria-pressed="${local.wheel === (key === "1")}">${label}</button>`,
      )
      .join("")}</div>`;
  }
  function chip(label, value, attr, verb) {
    return `<li><span><small>${label}</small>${value}</span><button type="button" class="secondary" ${attr} aria-label="${label}「${value}」を${verb}">${verb}</button></li>`;
  }
  function ledger(entries) {
    return `<table><caption>相談申請の受付台帳</caption><thead><tr><th>受付番号</th><th>受付日</th><th>分野</th><th>担当・方法</th><th>状態</th><th>操作</th></tr></thead>${entries}</table>`;
  }
  function calendarWeeks(m) {
    const first = new Date(2026, m - 1, 1).getDay();
    const lead = (first + 6) % 7; // 月曜始まり
    const last = new Date(2026, m, 0).getDate();
    const cells = [
      ...Array(lead).fill(0),
      ...Array.from({ length: last }, (_, i) => i + 1),
    ];
    while (cells.length % 7) cells.push(0);
    return Array.from({ length: cells.length / 7 }, (_, i) =>
      cells.slice(i * 7, i * 7 + 7),
    );
  }
  const weekHead = `<thead><tr>${["月", "火", "水", "木", "金", "土", "日"].map((w) => `<th scope="col">${w}</th>`).join("")}</tr></thead>`;

  // ---- ポータル ----
  function portal(id, p) {
    if (id === "bibi")
      return `<section class="hz-sky" aria-labelledby="hz-news">${zone("読む")}
        <div class="news-heading"><h2 id="hz-news">新着情報</h2><button data-paths>申し込みの面へ <span aria-hidden="true">↓</span></button></div>
        ${p.categories}${p.news}</section>
        ${line("ここから相談を申し込む")}
        <section class="hz-sea" aria-labelledby="hz-paths">${zone("決める")}
        <h2 id="hz-paths">分野から相談を申し込む</h2><div class="paths">${p.links.join("")}</div></section>`;
    if (id === "crystal")
      return `${grainControl()}<p class="cr-note">${
        {
          l: "大粒：記事に要旨、申込先に担当係を添えます。",
          m: "中粒：題名と分野の標準の一覧です。",
          s: "小粒：記事と申込先を詰めた格子で見渡します。",
        }[local.grain]
      }開いた記事と分野の絞り込みは、粒を変えても保ちます。</p>${p.paths}${p.updates}`;
    if (id === "budo") return budoPortal(p);
    if (id === "suisha") return suishaPortal(p);
    if (id === "arasaki") return portalRoute(id) + p.layout;
    if (id === "koyomi") return koyomiPortal(p);
    if (id === "hare") return harePortal(p);
    return p.layout;
  }
  function budoPortal(p) {
    const openField =
      filter.category !== -1
        ? filter.category
        : filter.openPost !== null
          ? posts[filter.openPost][1]
          : -1;
    const bunches = fields
      .map((f, i) => {
        const open = openField === i;
        const items = posts
          .map((post, j) => (post[1] === i ? p.articles[j] : ""))
          .join("");
        const articles = posts.filter((post) => post[1] === i);
        return `<section class="bd-bunch${open ? " is-picked" : ""}"><h3><button type="button" data-bunch-field="${i}" aria-expanded="${open}" aria-controls="bd-field-${i}">
          <span class="bd-knot" aria-hidden="true"></span>${f.name}<small>記事 ${articles.length}件 ・ ${f.team}</small>
          ${!open && articles.length ? `<span class="bd-latest">新着　${articles[0][2]}</span>` : ""}</button></h3>
          <div class="bd-grapes" id="bd-field-${i}" ${open ? "" : "hidden"}><div class="paths">${p.links[i]}</div><div class="posts">${items}</div></div></section>`;
      })
      .join("");
    const chips = [];
    if (filter.category !== -1)
      chips.push(
        chip("分野", fields[filter.category].name, 'data-drop="category"', "外す"),
      );
    if (filter.openPost !== null)
      chips.push(
        chip("開いた記事", posts[filter.openPost][2], 'data-drop="post"', "閉じる"),
      );
    return `<div class="bd-layout"><section><h2>分野の房から読む</h2><div class="bd-stem">${bunches}</div></section>
      <aside class="bd-tray" aria-label="いまの条件"><h2>器　<small>いまの条件</small></h2>
      ${chips.length ? `<ul>${chips.join("")}</ul>` : "<p>房を開くと分野が、記事を開くと題名が、ここに集まります。</p>"}
      <p>分野を外しても、開いた記事はそのまま残ります。申請に引き継ぐのは、記事や房の中で選んだ申込先の分野だけです。</p></aside></div>`;
  }
  function suishaPortal(p) {
    if (!local.wheel) return modeSwitch() + p.paths + p.updates;
    const chosen = filter.category;
    const info =
      chosen === -1
        ? `<p>輪の分野を選ぶと、新着情報が絞り込まれ、その分野の申込先が示されます。</p><div class="paths">${p.links.join("")}</div>`
        : `<p><b>${fields[chosen].name}</b>　${fields[chosen].hint}<br>担当　${fields[chosen].team}</p><div class="paths">${p.links[chosen]}</div>`;
    return `${modeSwitch()}<div class="sw-layout"><section class="sw-portal"><h2>分野の輪から探す</h2>
      <div class="sw-ring-nav" role="group" aria-label="分野を選ぶ（輪）">${fields
        .map(
          (f, i) =>
            `<button type="button" data-category="${i}" aria-pressed="${chosen === i}" style="--a:${i * 120}deg">${icon(f.icon)}<span>${f.name}</span></button>`,
        )
        .join("")}
        <button type="button" class="sw-center" data-category="-1" aria-pressed="${chosen === -1}">すべて<small>の分野</small></button></div>
      <div class="sw-hub-info">${info}</div></section>
      <section><h2>新着情報</h2>${p.news}</section></div>`;
  }
  function draftProgress() {
    const names = formGroups(theme.id).flatMap(([, items]) => items);
    const missing = names.filter((name) => error(name));
    const started = Object.values(draft).some(Boolean);
    return { names, missing, started };
  }
  function portalRoute(id) {
    const { missing, started } = draftProgress();
    const checking = isChecking();
    const at = checking ? 2 : started ? 1 : 0;
    const apply = destination(id, "apply");
    const resumeInput = started && !checking;
    const stops = [
      [
        "案内を読む",
        filter.openPost !== null
          ? `「${posts[filter.openPost][2]}」を表示中`
          : "記事は任意。読まずに進めます",
        `<button type="button" class="ap-point" data-route="news">`,
        "</button>",
      ],
      [
        "申請を入力",
        started
          ? missing.length
            ? `残り ${missing.length}項目`
            : "入力済み"
          : "記事内のリンクか申込先から入ります",
        resumeInput ? `<a class="ap-point" data-view data-resume href="${apply}">` : '<span class="ap-point">',
        resumeInput ? "</a>" : "</span>",
      ],
      [
        "確認（先端）",
        checking
          ? "到着。送信はありません"
          : started && !missing.length
            ? "入力画面から確認へ"
            : "まだ進めません",
        checking
          ? `<a class="ap-point" data-view data-resume href="${apply}">`
          : '<span class="ap-point">',
        checking ? "</a>" : "</span>",
      ],
    ];
    const why = checking
      ? "先端（確認）に着いています。申請画面の各地点から修正に戻れます。"
      : !started
        ? "申請はまだ始まっていません。分野を選ぶと入力へ進めます。"
        : missing.length
          ? `「${labels[missing[0]]}」が${draft[missing[0]] ? "要確認" : "未入力"}のため、先端（確認）へはまだ進めません。`
          : "必須項目がそろいました。申請画面で「入力内容を確認する」を押すと先端に着きます。";
    return `<nav class="ap-route" aria-label="記事から確認までの道のり"><ol>${stops
      .map(
        ([label, note, open, close], i) =>
          `<li class="${i < at ? "is-done" : ""} ${i === at ? "is-here" : ""} ${i > at ? "is-ahead" : ""} ${i === 2 ? "is-end" : ""}" ${i === at ? 'aria-current="step"' : ""}>${open}<span class="ap-mark" aria-hidden="true"></span><b>${label}</b><small>${note}</small>${close}</li>`,
      )
      .join("")}</ol><p class="ap-why">${why}</p></nav>`;
  }
  function koyomiPortal(p) {
    const byDay = new Map(posts.map((post, i) => [Number(post[0].slice(3)), i]));
    const rows = calendarWeeks(6)
      .map(
        (days) =>
          `<tr>${days
            .map((d) => {
              if (!d) return "<td></td>";
              const i = byDay.get(d);
              const w = weekday(6, d);
              if (i === undefined)
                return `<td class="${w === "日" ? "is-sun" : w === "土" ? "is-sat" : ""}"><span class="ky-num">${d}</span></td>`;
              const f = posts[i][1];
              const out = filter.category !== -1 && filter.category !== f;
              return `<td class="has-post${out ? " is-out" : ""}"><button type="button" data-day-post="${i}" aria-pressed="${filter.openPost === i}" aria-label="6月${d}日（${w}）${fields[f].name}「${posts[i][2]}」${out ? "。分野の絞り込みの対象外" : ""}"><b>${d}</b><small>${fields[f].name}</small></button></td>`;
            })
            .join("")}</tr>`,
      )
      .join("");
    return `<section class="ky-cal-portal"><h2>暦から記事を開く</h2>
      <table class="ky-cal"><caption>2026年6月　記事のある日を押すと本文を開きます</caption>${weekHead}<tbody>${rows}</tbody></table>
      <p class="ky-note">数字だけの日は記事の掲載がない日です。淡い日は分野の絞り込みの対象外で、押すと絞り込みを解除して開きます。旧暦は実用画面では併記しません。</p></section>
      ${p.updates}${p.paths}`;
  }
  function harePortal(p) {
    const lanes = fields
      .map((f, i) => {
        const rest = filter.category !== -1 && filter.category !== i;
        const own = posts.filter((post) => post[1] === i);
        const items = posts
          .map((post, j) => (post[1] === i ? p.articles[j] : ""))
          .join("");
        return `<section class="hr-plane${rest ? " is-rest" : ""}" ${laneStyle(i)}>
          <h3><span class="hr-no">第${i + 1}レーン</span>${f.name}</h3>
          <dl><div><dt>担当係</dt><dd>${f.team}</dd></div><div><dt>相談の例</dt><dd>${f.hint}</dd></div>
          <div><dt>新着</dt><dd>${own.length}件　最新 ${own[0][0].replace(".", "/")}</dd></div></dl>
          <div class="paths">${p.links[i]}</div>
          <div class="posts">${rest ? `<p class="hr-rest">分野の絞り込み中のため、記事${own.length}件を表示していません。</p>` : items}</div></section>`;
      })
      .join("");
    return `<section><h2>分野のレーン</h2>${p.categories}
      <div class="hr-planes">${lanes}</div>
      <p class="hr-note">三つのレーンは同じ項目を同じ順に並べています。件数は掲載した記事の数で、閲覧数や人気ではありません。</p></section>`;
  }
  function lead(id, i) {
    if (id !== "crystal" || local.grain !== "l") return "";
    return `<small class="cr-lead">${posts[i][3].split("。")[0]}。</small>`;
  }
  function article(id, i, body) {
    if (id === "bibi") return `<p>${body}</p>${line("ここから申し込む")}`;
    return `<p>${body}</p>`;
  }
  function pathHint(id, i) {
    const f = fields[i];
    if (id === "crystal" && local.grain === "l")
      return `${f.hint}　担当 ${f.team}`;
    return f.hint;
  }

  // ---- 電子申請 ----
  const help = {
    field: "相談の分野で担当係が決まります。",
    way: "窓口かオンラインかで、次に選ぶ欄が変わります。",
    room: "当日お越しになる会場です。",
    device: "相談に使う機器に合わせて接続方法を案内します（架空）。",
    date: "この試作で選べるのは7月6〜8日の3日間です。",
    time: "1枠30分。開始時刻を選びます。",
    people: "一緒に相談する方を含めた人数です。",
  };
  const inner = [0, 120, 240];
  const outer = [60, 180, 300];
  function radio(name, i, extra = "") {
    const checked = draft[name] === String(i);
    // 欄への移動・修正で使うIDは、選択中の項目（未選択なら先頭）に付ける。
    const own = draft[name] ? checked : i === 0;
    return `<input type="radio" name="${name}" value="${i}" required ${own ? `id="request-${name}"` : ""} aria-describedby="err-${name}" ${checked ? "checked" : ""} ${extra}>`;
  }
  const hubText = () =>
    `<span>${fields[draft.field]?.name ?? "相談分野"}</span><b>${options.time[draft.time] ?? "--:--"}</b>`;
  const wheelSummary = () =>
    `内輪　${displayValue("field")}　／　外輪　${displayValue("time")}`;
  function formContent(id, names) {
    if (id === "crystal" && local.grain === "l")
      return names
        .map(
          (name) =>
            `<div class="cr-help-row">${input(name).replace(`aria-describedby="err-${name}"`, `aria-describedby="err-${name} help-${name}"`)}<p class="cr-help" id="help-${name}">${help[name]}</p></div>`,
        )
        .join("");
    if (id === "crystal" && local.grain === "s")
      return `<div class="cr-compact">${names.map(input).join("")}</div>`;
    if (id === "suisha" && local.wheel && names.includes("field")) {
      const ring = (name, items, angles, cls) =>
        items
          .map(
            (text, i) =>
              `<label class="${cls}" style="--a:${angles[i]}deg">${radio(name, i)}<span>${text}</span></label>`,
          )
          .join("");
      return `<div class="sw-form-wheel">
        <div class="sw-in-ring" role="radiogroup" aria-label="相談分野（内輪）">${ring("field", fields.map((f) => f.name), inner, "sw-in")}</div>
        <div class="sw-out-ring" role="radiogroup" aria-label="希望時間（外輪）">${ring("time", options.time, outer, "sw-out")}</div>
        <p class="sw-hub" aria-hidden="true">${hubText()}</p></div>
        <p class="sw-chosen" aria-live="polite">${wheelSummary()}</p>
        <span class="invalid" id="err-field"></span><span class="invalid" id="err-time"></span>`;
    }
    if (id === "koyomi" && names.includes("date")) {
      const days = [6, 7, 8, 9, 10, 11, 12].map((d, i) => {
        const w = weekday(7, d);
        const cls = w === "日" ? "is-sun" : w === "土" ? "is-sat" : "";
        return i < options.date.length
          ? `<label class="ky-d ${cls}">${radio("date", i)}<span><b>${d}</b><small>${w}</small><em>枠あり</em></span></label>`
          : `<span class="ky-d is-off ${cls}"><b>${d}</b><small>${w}</small><em>枠なし</em></span>`;
      });
      return `<div class="ky-pick-week" role="radiogroup" aria-label="希望日　2026年7月6日（月）〜12日（日）の週">${days.join("")}</div>
        <span class="invalid" id="err-date"></span>
        <p class="ky-note">この試作で選べるのは7月6〜8日の3日間です。ほかの日は受付枠を設けていない架空の設定で、予約が埋まっているわけではありません。</p>
        <div class="ky-times" role="radiogroup" aria-label="希望時間">${options.time
          .map(
            (t, i) =>
              `<label>${radio("time", i)}<span>${t}<small>〜${["10:00", "11:30", "14:30"][i]}</small></span></label>`,
          )
          .join("")}</div><span class="invalid" id="err-time"></span>`;
    }
    if (id === "hare" && names.includes("field"))
      return `<div class="hr-pick" role="radiogroup" aria-label="相談分野（レーンを比べて選ぶ）">${fields
        .map(
          (f, i) => `<label class="hr-pick-lane" ${laneStyle(i)}>${radio("field", i)}
          <span class="hr-no">第${i + 1}レーン</span><b>${f.name}</b>
          <span class="hr-item"><small>担当係</small>${f.team}</span>
          <span class="hr-item"><small>相談の例</small>${f.hint}</span>
          <span class="hr-item"><small>窓口の相談室</small>${services[i].room}</span></label>`,
        )
        .join("")}</div><span class="invalid" id="err-field"></span>
        ${names.filter((n) => n !== "field").map(input).join("")}`;
    return null;
  }
  function application(id, names, checking) {
    if (id === "bibi") {
      if (checking)
        return `<div class="hz-review-line">${line("ここから選び直す")}</div>`;
      const missing = names.filter((n) => error(n)).length;
      const method =
        draft.way === "0"
          ? "窓口での相談なので、希望会場を選びます。"
          : draft.way === "1"
            ? "オンラインでの相談なので、利用する機器を選びます。"
            : "相談方法を選ぶと、会場か機器のどちらを選ぶかが決まります。";
      return `<div class="hz-sky">${zone("読む")}<h2>申請の前に</h2>
        <p>担当　${team()}<br>${method}</p>
        <p>${missing ? `必須 ${names.length}項目のうち、残り ${missing}項目です。` : "必須項目がそろいました。線の下の「入力内容を確認する」で確認します。"}</p></div>
        ${line("ここから入力")}`;
    }
    if (id === "crystal")
      return `${grainControl()}<p class="cr-note">${
        {
          l: "大粒：各欄に用途の説明を添えます。",
          m: "中粒：相談内容と日時・人数を分けて入力します。",
          s: "小粒：全項目を詰めて並べ、見渡しやすくします。",
        }[local.grain]
      }粒を変えても入力と確認の状態は保ちます。</p>`;
    if (id === "budo") {
      const picked = names.filter((n) => draft[n]);
      const chips = picked.map((n) => {
        const issue = error(n);
        const value = displayValue(n);
        return `<li class="${issue ? "is-bad" : ""}"><span><small>${labels[n]}</small>${value}${issue ? `<em>${issue}</em>` : ""}</span>
          <button type="button" class="secondary" data-return-field="${n}" aria-label="${labels[n]}を修正">修正</button>
          ${checking ? "" : `<button type="button" class="secondary" data-drop-field="${n}" aria-label="${labels[n]}「${value}」を外す">外す</button>`}</li>`;
      });
      const rest = names.filter((n) => !draft[n]).map((n) => labels[n]);
      return `<div class="bd-tray"><h2>器　<small>選んだ条件 ${picked.length} / ${names.length}</small></h2>
        ${chips.length ? `<ul>${chips.join("")}</ul>` : "<p>欄で選ぶと、ここに粒が入ります。</p>"}
        <p>未選択　${rest.join("・") || "なし"}</p>
        <p class="bd-small">相談方法を替えると、会場と機器の粒が入れ替わります。隠れた欄の値は確認に含めず、方法を戻すと再び表示します。</p></div>`;
    }
    if (id === "suisha") {
      if (checking)
        return `<p class="sw-hub sw-hub-static">${hubText()}</p>`;
      return `${modeSwitch()}<p class="sw-plain">${local.wheel ? "内輪で相談分野、外輪で開始時刻を選びます。ほかの項目は通常の欄です。" : "一覧で選んでいます。水車に戻しても選択は保ちます。"}</p>`;
    }
    if (id === "arasaki") return formRoute(names, checking);
    if (id === "koyomi") {
      const match = /(\d+)月(\d+)日（(.)）/.exec(options.date[draft.date] || "");
      return `<div class="ky-pick-page"><b>${match ? match[2] : "—"}</b><span>${match ? `2026年7月${match[2]}日（${match[3]}）` : "希望日は未選択"}<small>${options.time[draft.time] ?? "時間は未選択"}${checking ? "" : "　日付から先に選べます"}</small></span></div>`;
    }
    if (id === "hare") {
      if (!checking)
        return '<p class="hr-note">三つの分野を、担当係・相談の例・相談室の同じ並びで比べてから選べます。</p>';
      const i = Number(draft.field);
      return draft.field
        ? `<p class="hr-review" ${laneStyle(i)}><span class="hr-no">第${i + 1}レーン</span>${fields[i].name}</p>`
        : "";
    }
    return "";
  }
  function formRoute(names, checking) {
    const groups = formGroups("arasaki");
    const firstOpen = groups.findIndex(([, items]) => items.some((n) => error(n)));
    const at = checking ? groups.length : firstOpen;
    const missing = names.filter((n) => error(n));
    const stops = groups.map(([title, items], i) => {
      const left = items.filter((n) => error(n));
      const bad = left.filter((n) => draft[n]).length;
      const note = left.length
        ? bad
          ? `要確認 ${bad}項目${left.length > bad ? `・残り ${left.length - bad}項目` : ""}`
          : `残り ${left.length}項目`
        : "通過";
      return `<li class="${!left.length ? "is-done" : ""} ${i === at ? "is-here" : ""}" ${i === at ? 'aria-current="step"' : ""}><button type="button" class="ap-point" data-return-field="${left[0] || items[0]}"><span class="ap-mark" aria-hidden="true"></span><b>${title}</b><small>${note}</small></button></li>`;
    });
    const reachable = !missing.length;
    const end = checking
      ? '<span class="ap-point"><span class="ap-mark" aria-hidden="true"></span><b>確認（先端）</b><small>到着。送信はありません</small></span>'
      : reachable
        ? '<button type="submit" class="ap-point"><span class="ap-mark" aria-hidden="true"></span><b>確認（先端）</b><small>確認へ進む →</small></button>'
        : `<span class="ap-point"><span class="ap-mark" aria-hidden="true"></span><b>確認（先端）</b><small>まだ進めません</small></span>`;
    stops.push(
      `<li class="is-end ${checking ? "is-here" : reachable ? "is-ready" : "is-ahead"}" ${checking ? 'aria-current="step"' : ""}>${end}</li>`,
    );
    const why = checking
      ? "先端（確認）に着きました。地点を押すと、その欄に戻って修正できます。"
      : reachable
        ? "入力がそろいました。先端の「確認へ進む」か、下の「入力内容を確認する」を押してください。"
        : `「${labels[missing[0]]}」が${draft[missing[0]] ? "要確認" : "未入力"}のため、先端（確認）へはまだ進めません。`;
    return `<nav class="ap-route" aria-label="申請の道のり"><ol>${stops.join("")}</ol><p class="ap-why">${why}</p></nav>`;
  }
  function feedback(form) {
    if (theme.id !== "suisha") return;
    const box = form.querySelector(".sw-form-wheel");
    if (!box) return;
    box.querySelector(".sw-hub").innerHTML = hubText();
    form.querySelector(".sw-chosen").textContent = wheelSummary();
  }

  // ---- 庁内業務 ----
  function officeTools(id) {
    if (id === "crystal") return grainControl();
    if (id === "suisha") return modeSwitch();
    return "";
  }
  function summary(id, rows, found) {
    if (id === "crystal") {
      const layout = {
        l: "担当・方法・時刻を添えたカード",
        m: "項目をそろえて照合する標準の一覧",
        s: "番号・日付・分野・状態の格子。方法と時刻は詳細へ",
      };
      return `<div class="cr-context">${layout[local.grain]}
        ${filter.selected ? `<button class="secondary" data-jump-case="${filter.selected}">開いている ${filter.selected} へ ↓</button>` : ""}</div>`;
    }
    const count = (s) => found.filter((c) => c.status === s).length;
    if (id === "bibi")
      return `<section class="hz-sky hz-office-read">${zone("読む")}
        <p><b>検索条件に合う ${found.length}件</b>　${order.map((s) => `${statuses[s]} ${count(s)}件`).join("・")}</p>
        <p>線の下で状態を絞り込み、各行の詳細で状態を変えます。</p></section>${line("ここから絞り込み・操作")}`;
    if (id === "budo") {
      const chips = [];
      if (filter.query.trim())
        chips.push(chip("検索", esc(filter.query.trim()), 'data-drop-cond="query"', "外す"));
      if (filter.officeField !== -1)
        chips.push(chip("分野", fields[filter.officeField].name, 'data-drop-cond="field"', "外す"));
      if (filter.status !== -1)
        chips.push(chip("状態", statuses[filter.status], 'data-drop-cond="status"', "外す"));
      if (filter.selected)
        chips.push(chip("開いた案件", filter.selected, 'data-drop-cond="selected"', "閉じる"));
      return `<aside class="bd-tray bd-office-tray" aria-label="いまの条件"><h2>器　<small>いまの条件　${rows.length}件が該当</small></h2>
        ${chips.length ? `<ul>${chips.join("")}</ul>${chips.length > 1 ? '<button type="button" class="secondary bd-empty" data-drop-cond="all">すべて外す</button>' : ""}` : "<p>検索語・分野・状態の絞り込み・開いた案件が、ここに集まります。</p>"}
        <p class="bd-small">一つ外しても、ほかの条件と開いた案件は保ちます。</p></aside>`;
    }
    if (id === "suisha" && local.wheel)
      return `<div class="sw-dial-wrap"><div class="sw-dial" role="group" aria-label="処理状態で絞り込む（輪）">${[
        "すべて",
        ...statuses,
      ]
        .map(
          (label, i) =>
            `<button data-state="${i - 1}" aria-pressed="${filter.status === i - 1}" style="--a:${i * 90}deg">${label}<strong>${i === 0 ? found.length : count(i - 1)}<small>件</small></strong></button>`,
        )
        .join("")}<p class="sw-dial-hub" aria-hidden="true">${rows.length}<small>件</small></p></div>
        <p class="sw-plain">輪は四つの状態の切替だけに使い、台帳は通常の表で表示します。件数は検索語と分野の条件に合う受付です。</p></div>`;
    if (id === "arasaki")
      return `<ol class="ap-stages" aria-label="検索条件に合う${found.length}件の状態">${order
        .map(
          (s, k) =>
            `<li class="${k === 2 ? "is-end" : ""}"><b>${statuses[s]}</b><strong>${count(s)}<small>件</small></strong><span>${["受付後、対応を始める前", "対応を進めている", "終点（対応済み）"][k]}</span></li>`,
        )
        .join("")}</ol>
        <p class="ap-note">状態を道のりの順（未処理 → 対応中 → 完了）に並べています。止まっている理由や工程の記録は共通データにないため表示しません。</p>`;
    if (id === "hare") {
      const lanes = fields.map((_, i) => found.filter((c) => c.field === i));
      const max = Math.max(
        ...lanes.flatMap((l) => order.map((s) => l.filter((c) => c.status === s).length)),
      );
      return `<section class="hr-board-p"><h2>分野のレーン<small>検索語の条件に合う ${found.length}件（分野・状態で絞る前）</small></h2>
        <p class="hr-note">${max ? `全レーン共通で最長の棒は ${max}件。セルで分野と状態を選んでも検索語は残ります。下の状態別件数は選択中の分野に絞って表示します。` : "検索語を変更するか、条件をクリアしてください。"}</p>
        <div class="hr-scale" aria-hidden="true"><span></span>${order.map((s) => `<span>${statuses[s]}</span>`).join("")}<span>計</span></div>
        ${fields
          .map((f, i) => {
            const lane = lanes[i];
            const done = lane.filter((c) => c.status === 1).length;
            return `<div class="hr-prow" ${laneStyle(i)}><h3><span class="hr-no">第${i + 1}レーン</span>${f.name}</h3>${order
              .map((s) => {
                const n = lane.filter((c) => c.status === s).length;
                const active = filter.status === s && filter.officeField === i;
                return `<button type="button" class="hr-cell" aria-pressed="${active}" data-lane="${i}-${s}" ${n ? "" : "disabled"} aria-label="${f.name}の${statuses[s]} ${n}件${active ? "（表示中）" : "で絞り込む"}"><b>${n}</b><span class="hr-bar"><i style="width:${max ? (n * 100) / max : 0}%"></i></span><small class="hr-stage">${statuses[s]}</small></button>`;
              })
              .join("")}<span class="hr-total"><b>${lane.length}件</b>${lane.length ? `<small>完了 ${done} / ${lane.length}</small>` : ""}</span></div>`;
          })
          .join("")}</section>`;
    }
    return "";
  }
  function office(id, visible, rows, entries) {
    if (id === "bibi") return `<ol class="hz-cases">${entries(visible)}</ol>`;
    if (id === "crystal") {
      if (local.grain === "l") return `<div class="cr-pcards">${entries(visible)}</div>`;
      if (local.grain === "s")
        return `<div class="cr-tiles">${entries(visible)}</div>`;
      return ledger(entries(visible));
    }
    if (id === "budo")
      return `<div class="bd-stem">${fields
        .map((f, i) => {
          const here = visible.filter((c) => c.field === i);
          const all = rows.filter((c) => c.field === i).length;
          if (!all) return "";
          const holding = here.some((c) => c.id === filter.selected);
          const open = !local.shelves.has(i) || holding;
          return `<section class="bd-bunch"><h3><button type="button" data-shelf="${i}" aria-expanded="${open}" aria-controls="bd-shelf-${i}">
            <span class="bd-knot" aria-hidden="true"></span>${f.name}<small>このページ ${here.length}件 ／ 全ページ ${all}件</small></button></h3>
            <ul class="bd-grapes" id="bd-shelf-${i}" ${open ? "" : "hidden"}>${here.length ? entries(here) : `<li class="bd-none">このページには該当がありません（全ページでは${all}件）。</li>`}</ul></section>`;
        })
        .join("")}</div>`;
    if (id === "suisha") return ledger(entries(visible));
    if (id === "arasaki") return `<div class="ap-records">${entries(visible)}</div>`;
    if (id === "koyomi") return koyomiOffice(visible, rows, entries);
    if (id === "hare")
      return `<div class="hr-plist">${fields
        .map((f, i) => {
          const items = visible.filter((c) => c.field === i);
          return `<section class="hr-pcol" ${laneStyle(i)}><h3><span class="hr-no">第${i + 1}レーン</span>${f.name}<small>このページ ${items.length}件</small></h3>${items.length ? entries(items) : '<p class="hr-rest">このページには該当がありません。</p>'}</section>`;
        })
        .join("")}</div>`;
    return entries(visible);
  }
  function koyomiOffice(visible, rows, entries) {
    const month = local.month ?? visible[0]?.month ?? 6;
    const tabs = months
      .map(
        (m) =>
          `<button type="button" data-kmonth="${m}" aria-current="${m === month}">${m}月<small>${rows.filter((c) => c.month === m).length}件</small></button>`,
      )
      .join("");
    const weeks = calendarWeeks(month)
      .map((days) => {
        let weekHits = 0;
        const cells = days
          .map((d) => {
            if (!d) return "<td></td>";
            const base = cases.filter((c) => c.month === month && dayOf(c) === d).length;
            const hits = rows.filter((c) => c.month === month && dayOf(c) === d);
            weekHits += hits.length;
            const label = `${month}月${d}日（${weekday(month, d)}）`;
            if (!base) return `<td class="is-none"><span class="ky-num">${d}</span><small>受付<span>0件</span></small></td>`;
            if (!hits.length)
              return `<td class="is-out"><span class="ky-num">${d}</span><small>該当<span>0/${base}件</span></small></td>`;
            return `<td class="has-post"><button type="button" data-kday="${month}-${d}" aria-pressed="${hits.some((c) => c.id === filter.selected)}" aria-label="${label} 該当${hits.length}件の先頭を開く"><b>${d}</b><small>該当<span>${hits.length}件</span></small></button></td>`;
          })
          .join("");
        return `<tr>${cells}<td class="ky-week-sum">${weekHits}件</td></tr>`;
      })
      .join("");
    const days = [...new Set(visible.map((c) => c.date))];
    const groups = days
      .map((date) => {
        const m = Number(date.slice(0, 2));
        const d = Number(date.slice(3));
        return `<section class="ky-day"><h3><b>${d}</b>${m}月${d}日（${weekday(m, d)}）<small>このページ ${visible.filter((c) => c.date === date).length}件</small></h3>${entries(visible.filter((c) => c.date === date))}</section>`;
      })
      .join("");
    return `<section class="ky-office-cal">
      <div class="ky-list-link"><span>月を替えると暦だけが切り替わります。日を押すとその日の最初の該当案件を開きます。</span>
        <button type="button" class="secondary" data-jump-case="${visible[0].id}">${filter.page + 1}ページ目の一覧へ ↓</button></div>
      <div class="ky-months" role="group" aria-label="暦の月">${tabs}</div>
      <table class="ky-cal"><caption>2026年${month}月の受付日（検索・状態の条件に該当する件数）</caption><thead><tr>${["月", "火", "水", "木", "金", "土", "日"].map((w) => `<th scope="col">${w}</th>`).join("")}<th scope="col">週計</th></tr></thead><tbody>${weeks}</tbody></table>
      <p class="ky-note">「受付0件」はその日に受付がない日、「該当0」は受付はあるが条件に合わない日です。架空データの受付日は各月1〜28日です。</p></section>
      <div class="ky-days">${groups}</div>`;
  }
  function row(c, id, toggle, detail) {
    const f = fields[c.field];
    if (id === "bibi")
      return `<li class="hz-case"><div class="hz-up"><span class="code">${c.id}</span><span class="received">受付 ${c.date}</span><span class="hz-what"><b>${f.name}</b><small>${f.team} ・ ${c.way} ・ ${c.time}開始</small></span>${statusBadge(c.status)}</div>
        <div class="hz-down">${toggle}</div>${detail.replace("<label>", line("ここから状態を変更") + "<label>")}</li>`;
    if (id === "crystal") {
      if (local.grain === "l")
        return `<article class="cr-pcard"><div class="cr-card-head"><span class="code">${c.id}</span>${statusBadge(c.status)}</div>
          <h3>${f.name}の相談</h3><p>${f.team}<br>${c.way} ・ ${c.time}開始 ・ 受付 ${c.date}</p><div class="cr-card-foot">${toggle}</div>${detail}</article>`;
      if (local.grain === "s")
        return `<div class="cr-tile"><span class="code">${c.id}</span><small>${c.date}　${f.name}</small>${statusBadge(c.status)}${toggle}${detail}</div>`;
      return null;
    }
    if (id === "budo")
      return `<li class="bd-record"><div class="bd-line"><span class="code">${c.id}</span><span class="received">受付 ${c.date}</span><span class="bd-mode">${c.way} ・ ${c.time}</span>${statusBadge(c.status)}${toggle}</div>${detail}</li>`;
    if (id === "arasaki") {
      const at = order.indexOf(c.status);
      const next =
        c.status === 1
          ? "終点に到着済みです。必要なら状態を戻せます。"
          : `次の地点は「${statuses[order[at + 1]]}」。下で選んで「状態を反映」を押すと進みます。`;
      return `<article class="ap-record${c.status === 1 ? " is-end" : ""}"><div class="ap-line"><span class="code">${c.id}</span><span class="received">受付 ${c.date}</span>
        <span class="ap-what"><b>${f.name}</b><small>${c.way} ・ ${c.time}</small></span>
        <ol class="ap-mini" aria-label="${c.id} の現在地　${statuses[c.status]}">${order.map((s) => `<li${s === c.status ? ' aria-current="step"' : ""}>${statuses[s]}</li>`).join("")}</ol>${toggle}</div>
        ${detail.replace("<label>", `<p class="ap-next">${next}</p><label>`)}</article>`;
    }
    if (id === "koyomi")
      return `<article class="ky-rec"><div class="ky-rec-line"><span class="code">${c.id}</span><span class="ky-rec-what"><b>${f.name}</b><small>${c.way} ・ ${c.time}開始</small></span>${statusBadge(c.status)}${toggle}</div>${detail}</article>`;
    if (id === "hare")
      return `<article class="hr-pboat"><div class="hr-pboat-line"><span class="code">${c.id}</span><small>受付 ${c.date} ・ ${c.way} ${c.time}</small>${statusBadge(c.status)}${toggle}</div>${detail}</article>`;
    return null;
  }

  // ---- ダッシュボード ----
  function dashboard(id, parts) {
    if (id === "bibi")
      return `<div class="hz-sky hz-dash-read">${zone("読む")}${parts.metrics}${parts.notes}</div>
        ${line("ここで集計期間を切り替える")}<div class="hz-sea">${zone("決める")}${parts.period}</div>${parts.graphs}${parts.comparison}`;
    if (id === "crystal") {
      const head = grainControl() + parts.period + parts.metrics;
      if (local.grain === "s") return head + parts.notes + parts.comparison;
      return head + parts.notes + parts.graphs + parts.comparison;
    }
    return Object.values(parts).join("");
  }
  function report(id, rows, total) {
    const groups = fields.map((f, i) => stats(rows.filter((c) => c.field === i)));
    const period = months.slice(-filter.period);
    if (id === "bibi")
      return `<p class="hz-read-text">${range()}に受け付けた${total.total}件のうち、完了は${total.counts[1]}件（完了率${total.rate}%、分母は受付件数）。未完了は未処理${total.counts[0]}件と対応中${total.counts[2]}件です。</p>`;
    if (id === "crystal") {
      if (local.grain === "l")
        return `<section class="cr-explain"><h2>分野ごとの読み方</h2><div class="cr-pcards">${fields
          .map(
            (f, i) =>
              `<article class="cr-pcard"><h3>${f.name}</h3><p>${range()}の受付は${groups[i].total}件。完了${groups[i].counts[1]}件、対応中${groups[i].counts[2]}件、未処理${groups[i].counts[0]}件で、完了率は${groups[i].rate}%（分母は${f.name}の受付件数）です。</p></article>`,
          )
          .join("")}</div></section>`;
      if (local.grain === "s")
        return `<section class="cr-grid-report"><h2>月別・状態別の件数</h2><table class="ad-grid"><caption>小粒：月別の推移と状態の内訳を一つの格子にまとめます（グラフと同じ値）</caption>
          <thead><tr>${["受付月", "受付", "未処理", "対応中", "完了"].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
          <tbody>${period
            .map((m) => {
              const s = stats(rows.filter((c) => c.month === m));
              return `<tr><th scope="row">${m}月</th><td>${s.total}</td><td>${s.counts[0]}</td><td>${s.counts[2]}</td><td>${s.counts[1]}</td></tr>`;
            })
            .join("")}<tr class="cr-sum"><th scope="row">計</th><td>${total.total}</td><td>${total.counts[0]}</td><td>${total.counts[2]}</td><td>${total.counts[1]}</td></tr></tbody></table></section>`;
      return "";
    }
    if (id === "budo") {
      const bunches = fields
        .map((f, i) => {
          const open = local.dashOpen.has(i);
          const s = groups[i];
          return `<section class="bd-bunch${open ? " is-picked" : ""}"><h3><button type="button" data-dash-bunch="${i}" aria-expanded="${open}" aria-controls="bd-dash-${i}">
            <span class="bd-knot" aria-hidden="true"></span>${f.name}<small>受付 ${s.total}件 ・ 完了率 ${s.rate}%</small></button></h3>
            <div class="bd-grapes" id="bd-dash-${i}" ${open ? "" : "hidden"}><p>${order.map((k) => `${statuses[k]} ${s.counts[k]}件`).join("・")}（分母 ${s.total}件）</p>
            <table class="ad-grid"><caption>${f.name}の月別受付</caption><thead><tr>${period.map((m) => `<th scope="col">${m}月</th>`).join("")}</tr></thead>
            <tbody><tr>${period.map((m) => `<td>${rows.filter((c) => c.month === m && c.field === i).length}件</td>`).join("")}</tr></tbody></table></div></section>`;
        })
        .join("");
      const chips = [...local.dashOpen].map((i) =>
        chip("開いた房", fields[i].name, `data-dash-close="${i}"`, "閉じる"),
      );
      return `<div class="bd-layout"><section><h2>分野の房</h2><div class="bd-stem">${bunches}</div></section>
        <aside class="bd-tray" aria-label="いまの条件"><h2>器　<small>いまの条件</small></h2>
        <ul><li class="is-fixed"><span><small>集計期間（必須）</small>${range()}</span><button type="button" class="secondary" data-section="period">切り替え</button></li>${chips.join("")}</ul>
        <p class="bd-small">集計期間は必須の条件のため外せません。房は表示だけの選択で、集計の値は変わりません。</p></aside></div>`;
    }
    if (id === "suisha") {
      const sel = local.hub;
      const s = sel === -1 ? total : groups[sel];
      const name = sel === -1 ? "全分野" : fields[sel].name;
      const values = `<dl class="sw-values">${order.map((k) => `<div>${statusBadge(k)}<dd>${s.counts[k]}件</dd></div>`).join("")}</dl>`;
      const pick = `<div class="sw-hub-pick" role="group" aria-label="輪に表示する分野">${[-1, 0, 1, 2]
        .map(
          (i) =>
            `<button type="button" data-hub="${i}" aria-pressed="${sel === i}">${i === -1 ? "全分野" : fields[i].name}</button>`,
        )
        .join("")}</div>`;
      if (!local.wheel)
        return `${modeSwitch()}<section class="sw-dash"><h2>状態の割合　<small>${name}・${range()}</small></h2>${pick}<p>受付 ${s.total}件　完了率 ${s.rate}%</p>${values}</section>`;
      const a = (s.counts[0] / s.total) * 100;
      const b = a + (s.counts[2] / s.total) * 100;
      return `${modeSwitch()}<section class="sw-dash"><h2>状態の割合を輪で読む　<small>${range()}</small></h2>${pick}
        <div class="sw-donut-wrap"><div class="sw-donut" role="img" aria-label="${name}の受付${s.total}件　未処理${s.counts[0]}件、対応中${s.counts[2]}件、完了${s.counts[1]}件" style="--p0:${a}%;--p1:${b}%"><p><b>${s.rate}<small>%</small></b><span>${name}の完了率</span><small>分母 ${s.total}件</small></p></div>${values}</div>
        <p class="sw-plain">輪は三つの状態の割合だけに使います。分野別・月別の明細は下の表とグラフで確かめます。</p></section>`;
    }
    if (id === "arasaki")
      return `<section class="ap-dash"><h2>状態の道のり　<small>${range()}受付 ${total.total}件</small></h2>
        <ol class="ap-stages">${order
          .map(
            (k, j) =>
              `<li class="${j === 2 ? "is-end" : ""}"><b>${statuses[k]}</b><strong>${total.counts[k]}<small>件</small></strong><span>${["対応を始める前", "対応を進めている", "終点（対応済み）"][j]}</span></li>`,
          )
          .join("")}</ol>
        <div class="ap-fields">${fields
          .map(
            (f, i) =>
              `<p><b>${f.name}</b>${order.map((k, j) => `<span class="${j === 2 ? "is-end" : ""}">${statuses[k]} ${groups[i].counts[k]}</span>`).join('<i aria-hidden="true">→</i>')}<small>終点まで残り ${groups[i].total - groups[i].counts[1]}件</small></p>`,
          )
          .join("")}</div>
        <p class="ap-note">状態を道のりの順に並べた見立てです。滞留の理由や工程ごとの日数は記録していません。</p></section>`;
    if (id === "koyomi") return koyomiReport(rows, period);
    if (id === "hare") {
      const max = Math.max(...groups.map((s) => s.total));
      const monthMax = Math.max(
        1,
        ...fields.flatMap((_, i) =>
          period.map((m) => rows.filter((c) => c.month === m && c.field === i).length),
        ),
      );
      return `<section class="hr-dash"><h2>分野のレーン<small>${range()}受付分・同じ尺度（最大 ${max}件）</small></h2>
        ${fields
          .map((f, i) => {
            const s = groups[i];
            return `<div class="hr-drow" ${laneStyle(i)}><h3><span class="hr-no">第${i + 1}レーン</span>${f.name}</h3>
              <div class="hr-track"><div class="hr-stack" role="img" aria-label="${f.name}　受付${s.total}件。未処理${s.counts[0]}件、対応中${s.counts[2]}件、完了${s.counts[1]}件" style="width:${(s.total * 100) / max}%">${order.map((k) => `<i class="st-${k}" style="flex:${s.counts[k]}"></i>`).join("")}</div></div>
              <p>完了 ${s.counts[1]} / 受付 ${s.total}件　<b>完了率 ${s.rate}%</b></p>
              <div class="hr-months" aria-label="${f.name}の月別受付">${period.map((m) => { const n = rows.filter((c) => c.month === m && c.field === i).length; return `<span style="--h:${Math.round((n * 36) / monthMax)}px"><i></i>${n}<small>${m}月</small></span>`; }).join("")}</div></div>`;
          })
          .join("")}
        <p class="hr-legend">${order.map((k) => `<span class="st-${k}">${statuses[k]}</span>`).join("")}　完了率の分母は各分野の受付件数です。段階の並びは状態の見立てで、担当者別の実績ではありません。</p></section>`;
    }
    return "";
  }
  function koyomiReport(rows, period) {
    const month = period.includes(local.dashMonth) ? local.dashMonth : period.at(-1);
    const tabs = period
      .map(
        (m) =>
          `<button type="button" data-kdmonth="${m}" aria-pressed="${m === month}">${m}月</button>`,
      )
      .join("");
    const inMonth = rows.filter((c) => c.month === month);
    const weeks = calendarWeeks(month)
      .map((days, w) => {
        const list = inMonth.filter((c) => days.includes(dayOf(c)));
        const cells = days
          .map((d) => {
            if (!d) return "<td></td>";
            const hits = inMonth.filter((c) => dayOf(c) === d);
            return `<td class="${hits.length ? "has-post" : "is-none"}"><span class="ky-num">${d}</span><small>${hits.length ? `受付 ${hits.length}<br>完了 ${hits.filter((c) => c.status === 1).length}` : "受付0"}</small></td>`;
          })
          .join("");
        return `<tr>${cells}<td class="ky-week-sum">第${w + 1}週<br>${list.length}件</td></tr>`;
      })
      .join("");
    const s = stats(inMonth);
    return `<section class="ky-dash"><h2>月の暦で読む　<small>集計期間 ${range()}</small></h2>
      <div class="ky-months" role="group" aria-label="暦に表示する月">${tabs}</div>
      <p class="ky-month-sum"><b>${month}月</b>　受付 ${s.total}件 ・ 完了 ${s.counts[1]}件（完了率 ${s.rate}%）</p>
      <table class="ky-cal"><caption>2026年${month}月の受付日ごとの件数（完了は現在の状態）</caption><thead><tr>${["月", "火", "水", "木", "金", "土", "日"].map((w) => `<th scope="col">${w}</th>`).join("")}<th scope="col">週計</th></tr></thead><tbody>${weeks}</tbody></table>
      <p class="ky-note">受付日で数えています。「受付0」は受付がなかった日で、集計期間外の月は選べません。架空データの受付日は各月1〜28日です。</p></section>`;
  }

  // ---- 操作 ----
  function handle(data, refresh, view) {
    if (data.grain) {
      local.grain = data.grain;
      refresh(`[data-grain="${data.grain}"]`);
    } else if (data.wheel) {
      local.wheel = data.wheel === "1";
      refresh(`[data-wheel="${data.wheel}"]`);
    } else if (data.bunchField) {
      const i = Number(data.bunchField);
      const open =
        filter.category === i ||
        (filter.category === -1 &&
          filter.openPost !== null &&
          posts[filter.openPost][1] === i);
      filter.category = open ? -1 : i;
      filter.openPost = null;
      refresh(`[data-bunch-field="${i}"]`);
    } else if (data.drop) {
      if (data.drop === "category") filter.category = -1;
      else filter.openPost = null;
      const left = filter.category !== -1 || filter.openPost !== null;
      refresh(left ? ".bd-tray [data-drop]" : '[data-bunch-field="0"]');
    } else if (data.route) {
      const target =
        filter.openPost !== null
          ? `[data-post="${filter.openPost}"]`
          : ".post-title";
      refresh(target);
    } else if (data.dayPost) {
      const i = Number(data.dayPost);
      if (filter.category !== -1 && filter.category !== posts[i][1])
        filter.category = -1;
      filter.openPost = i;
      refresh(`[data-post="${i}"]`);
    } else if (data.dropField) {
      draft[data.dropField] = "";
      refresh("#request-" + data.dropField);
    } else if (data.jumpCase) {
      const target = screenRoot.querySelector(`[data-case="${data.jumpCase}"]`);
      target.focus();
      target.scrollIntoView({ block: "center" });
    } else if (data.dropCond) {
      const key = data.dropCond;
      if (key === "query" || key === "all") filter.query = "";
      if (key === "field" || key === "all") filter.officeField = -1;
      if (key === "status" || key === "all") filter.status = -1;
      if (key === "selected" || key === "all") filter.selected = null;
      // 開いた案件は、条件を外した後も見える位置のページに合わせる。
      const rows = rowsNow();
      const index = rows.findIndex((c) => c.id === filter.selected);
      filter.page = index >= 0 ? Math.floor(index / pageSize) : 0;
      const left =
        filter.query.trim() || filter.officeField !== -1 || filter.status !== -1 || filter.selected;
      refresh(left ? ".bd-tray [data-drop-cond]" : "#case-search");
    } else if (data.shelf) {
      const i = Number(data.shelf);
      const holding = cases.find((c) => c.id === filter.selected)?.field === i;
      if (local.shelves.has(i) && !holding) local.shelves.delete(i);
      else {
        local.shelves.add(i);
        if (holding) filter.selected = null;
      }
      refresh(`[data-shelf="${i}"]`);
    } else if (data.lane) {
      const [i, s] = data.lane.split("-").map(Number);
      filter.officeField = i;
      filter.status = s;
      filter.page = 0;
      filter.selected = null;
      refresh("#found");
    } else if (data.kmonth) {
      local.month = Number(data.kmonth);
      refresh(`[data-kmonth="${data.kmonth}"]`);
    } else if (data.kday) {
      const [m, d] = data.kday.split("-").map(Number);
      const rows = rowsNow();
      const first = rows.find((c) => c.month === m && dayOf(c) === d);
      local.month = m;
      filter.page = Math.floor(rows.indexOf(first) / pageSize);
      filter.selected = first.id;
      refresh(`[data-case="${first.id}"]`);
    } else if (data.dashBunch) {
      const i = Number(data.dashBunch);
      if (local.dashOpen.has(i)) local.dashOpen.delete(i);
      else local.dashOpen.add(i);
      refresh(`[data-dash-bunch="${i}"]`);
    } else if (data.dashClose) {
      const i = Number(data.dashClose);
      local.dashOpen.delete(i);
      refresh(
        local.dashOpen.size ? ".bd-tray [data-dash-close]" : `[data-dash-bunch="${i}"]`,
      );
    } else if (data.hub) {
      local.hub = Number(data.hub);
      refresh(`[data-hub="${data.hub}"]`);
    } else if (data.kdmonth) {
      local.dashMonth = Number(data.kdmonth);
      refresh(`[data-kdmonth="${data.kdmonth}"]`);
    } else return false;
    return true;
  }

  return {
    attrs: (id) => (id === "crystal" ? `data-density="${local.grain}"` : ""),
    portal,
    lead,
    article,
    pathHint,
    portalTools: () => "",
    formContent,
    application,
    feedback,
    officeTools,
    summary,
    office,
    row,
    dashboard,
    report,
    handle,
  };
}
