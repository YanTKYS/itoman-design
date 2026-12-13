"use strict";

// 未昇格の個別案を再評価し、統一案の初期試作に発展させた案（Issue #57）。
// 予約・絞り込み・詳細の正本は共通の state。ここでは表示だけを持つ。
const revisit = (() => {
  const guides = {
    koyomi: {
      source: ["19766", "糸満市のシンボル（市の花 日日草）"],
      type: "日付の数字を画面で最も大きく、明朝体で示します。曜日と旧暦は一段小さく添え、時刻は桁幅のそろう数字で時刻表の帯に置きます。週の帯は7等分、日の頁の余白は24pxが基本です。",
      layout:
        "日日草の紅を今日の頁と選択に、葉の緑を旧暦と補足に使います。上段に週の帯、中央に一日の頁、頁の中に時刻表の帯を置き、「いつ」から用件へ読み進めます。",
      roles:
        "市民は日の頁で日付を確かめ、時刻表の帯から時間を選びます。職員は週の帯で日ごとの件数を読み、日の頁で時刻の段ごとに受付を確かめます。",
      origin:
        "日付を最大の文字にした日めくり、新暦に曜日と旧暦を添える表示、時刻表の帯で選ぶ予約",
      growth:
        "一枚ずつめくる構成を、週の帯と日の頁の二段に改め、職員向けの日別件数と時刻の段に広げました。",
      contrast:
        "潮の輪郭は一日の中の時刻の順に読み、菊畑の灯りは日付と時刻の交点で選びます。日日のこよみは日付そのものを入口にし、日・週の単位で予定や期限を把握します。",
    },
    hare: {
      source: ["15706", "糸満のハーリー・ハーレー"],
      type: "ゴシック体。レーンの見出しと段階名は太く、レーンの間は12pxの水路でそろえます。同じ段階は必ず同じ列・同じ高さに置き、数字は桁幅をそろえます。",
      layout:
        "サバニの紅を主操作と選択に、海の紺を目盛りと見出しに使います。レーンは横に並べ、段階の目盛りを全レーンで共有します。狭い画面ではレーンを縦に積み、目盛りは各レーンに残します。",
      roles:
        "市民は三つの相談内容を同じ項目の並びで見比べて選びます。職員は窓口ごとのレーンで受付の段階を同じ目盛りで比べ、どの窓口に確認待ちが残るかを読みます。",
      origin: "3件のお知らせを3本のレーンで並べる並列比較と、航跡の3ステップで進む予約",
      growth:
        "お知らせの並列比較を、窓口ごとのレーンと共通の段階の目盛りに改め、職員が複数窓口の進み具合を比べる画面に広げました。航跡の3ステップは荒崎の先端と重なるため引き継いでいません。",
      contrast:
        "荒崎の先端は一件ごとの道のりと止まる理由、琉球ガラスの器は全体の進捗、道の駅の彩りは比べる軸の切替を示します。三村のハーレーは複数の窓口を同じ段階の目盛りで横に並べます。",
    },
  };
  const heading = {
    koyomi: ["日付の頁を確かめ、時刻表の帯から時間を選びます。", "週の帯と日の頁で、受付を時刻の段ごとに読みます。"],
    hare: ["三つの相談内容を、同じ並びのレーンで見比べます。", "窓口ごとのレーンで、受付の段階を同じ目盛りで比べます。"],
  };
  const credits = {
    koyomi: "Opus（Issue #3）",
    hare: "Gemini 4 Neon（Issue #7）",
  };

  const current = () => services[state.topic];
  const time = () => slots[state.time];
  const count = (status) => bookings.filter((b) => b.status === status).length;
  const shown = () => states[state.filter] || "すべての予約";

  // ---- 日日のこよみ ----
  // 共通データの6月18日（木）を2026年とみなした参考表示。旧暦は朔日 6月15日 から数えた計算値。
  const week = ["月", "火", "水", "木", "金", "土", "日"].map((w, i) => ({
    d: 15 + i,
    n: i + 1,
    w,
    kyu: "五月" + ["一", "二", "三", "四", "五", "六", "七"][i] + "日",
  }));
  const today = week[3];
  function weekBand(counts) {
    return `<ol class="ky-week" aria-label="6月15日からの週（参考表示）">${week
      .map((d) => {
        const on = d === today;
        const info = counts ? (on ? `${bookings.length}件` : "—") : on ? "枠あり" : "枠なし";
        return `<li class="${on ? "is-today" : ""}${d.w === "土" || d.w === "日" ? " is-rest" : ""}" ${on ? 'aria-current="date"' : ""}>
          <span class="ky-w">${d.w}</span><b>${d.d}</b><small class="ky-kyu">旧5/${d.n}</small><small>${info}</small></li>`;
      })
      .join("")}</ol>
      <p class="ky-week-note">この試作で相談枠があるのは18日だけです（架空）。旧暦は2026年とみなした参考表示。</p>`;
  }
  function leaf(content = "") {
    return `<section class="ky-leaf" aria-label="6月18日（木）の頁">
      <div class="ky-date"><span class="ky-m">6月</span><b>${today.d}</b><span class="ky-w">${today.w}曜日</span><small>旧暦 ${today.kyu}</small></div>
      <div class="ky-page">${content}</div></section>`;
  }
  // 9時から16時の帯に、30分の枠を時刻の位置で置く。
  const at = (t) => {
    const [h, m] = t.split(":").map(Number);
    return ((h + m / 60 - 9) / 7) * 100;
  };
  function band() {
    return `<fieldset class="time ky-band"><legend>希望時間<small>時刻表の帯（9時〜16時・1枠30分）</small></legend>
      <div class="ky-scale" aria-hidden="true">${[9, 10, 11, 12, 13, 14, 15, 16].map((h) => `<span style="left:${((h - 9) / 7) * 100}%">${h}</span>`).join("")}</div>
      <div class="ky-track">${slots
        .map(
          (t, i) => `<label style="--x:${at(t)}%"><input type="radio" required name="time" value="${i}" ${state.time === String(i) ? "checked" : ""}><span class="ky-slot" aria-hidden="true"></span><strong>${t}</strong></label>`,
        )
        .join("")}</div></fieldset>`;
  }
  function koyomiBooking(action) {
    const topics = radios(
      "topic",
      "相談内容",
      services.map((s) => `<span><strong>${s.name}</strong><small>${place(s)}</small></span>`),
    );
    return `<form class="booking ky-form">${weekBand(false)}${leaf(`${topics}${band()}<div class="ky-act">${action}</div>`)}</form>`;
  }
  function koyomiRecord(b) {
    return `<li class="ky-record"><div class="ky-line"><span class="code">${b.id}</span>
      <span class="ky-what"><b>${b.service.name}</b><small>${place(b.service)}</small></span>${statusLabel(b.status)}${detailButton(b)}</div>${detail(b)}</li>`;
  }
  function koyomiDesk(rows) {
    const tiers = slots
      .map((t) => {
        const members = rows.filter((b) => b.time === t);
        return `<section class="ky-tier"><h3><span>${t}</span><small>${members.length}件</small></h3>
          <ul>${members.map(koyomiRecord).join("") || '<li class="ky-none">この段に該当する受付はありません。</li>'}</ul></section>`;
      })
      .join("");
    return `<div class="desk ky-desk">${weekBand(true)}${leaf(`${filters()}<h2 aria-live="polite">${shown()}　${rows.length}件</h2>${tiers}`)}</div>`;
  }

  // ---- 三村のハーレー ----
  const laneNames = ["第1レーン", "第2レーン", "第3レーン"];
  function lanes() {
    return `<fieldset class="topic hr-lanes"><legend>相談内容<small>三つのレーンを同じ並びで見比べます</small></legend>
      <div class="hr-grid">${services
        .map(
          (s, i) => `<label class="hr-lane" style="--lane:var(--lane${i})">
          <input type="radio" required name="topic" value="${i}" ${state.topic === String(i) ? "checked" : ""}>
          <span class="hr-no">${laneNames[i]}</span><strong>${s.name}</strong>
          <span class="hr-row"><small>相談の例</small>${s.hint}</span>
          <span class="hr-row"><small>窓口</small>${place(s)}</span>
          <span class="hr-boat" aria-hidden="true"></span></label>`,
        )
        .join("")}</div></fieldset>`;
  }
  function hareBooking(action) {
    return `<form class="booking hr-form">${lanes()}<div class="hr-start">${dateLine()}${timeChoice()}${action}</div></form>`;
  }
  // 状態を段階の目盛りに並べる。並び順は試作用の見立て。
  const stages = [
    [0, "受付", "未確認"],
    [2, "再確認", "要対応"],
    [1, "確認済み", "確認済み"],
  ];
  function boat(b) {
    return `<li class="hr-boat-card"><div class="hr-boat-line"><strong class="start">${b.time}</strong><span class="code">${b.id}</span>${detailButton(b)}</div>${detail(b)}</li>`;
  }
  function hareDesk(rows) {
    const head = `<div class="hr-head" aria-hidden="true"><span>窓口のレーン</span>${stages.map(([, name, label]) => `<span>${name}<small>${label}</small></span>`).join("")}</div>`;
    const body = services
      .map((s, i) => {
        const all = bookings.filter((b) => b.service === s);
        const visible = rows.filter((b) => b.service === s);
        return `<section class="hr-race" style="--lane:var(--lane${i})" aria-labelledby="hr-l${i}">
          <h3 id="hr-l${i}"><span class="hr-no">${laneNames[i]}</span>${s.room}<small>${s.name}　${all.length}件</small>
            <span class="hr-gauge" role="img" aria-label="${stages.map(([st, name]) => `${name} ${all.filter((b) => b.status === st).length}件`).join("、")}">${stages
              .map(([st]) => `<i style="--n:${all.filter((b) => b.status === st).length}"></i>`)
              .join("")}</span></h3>
          ${stages
            .map(([st, name]) => {
              const here = visible.filter((b) => b.status === st);
              return `<div class="hr-cell"><span class="hr-stage">${name}</span><ul>${here.map(boat).join("") || '<li class="hr-empty">—</li>'}</ul></div>`;
            })
            .join("")}</section>`;
      })
      .join("");
    return `<div class="desk hr-desk">${filters()}<h2 aria-live="polite">${shown()}　${rows.length}件</h2>
      <p class="hr-note">段階の目盛りは状態を「受付 → 再確認 → 確認済み」と並べた試作用の見立てです。全${bookings.length}件のうち確認済み ${count(1)}件。</p>
      <div class="hr-board">${head}${body}</div></div>`;
  }

  // ---- 共通の入口 ----
  function booking(action) {
    const body = { koyomi: koyomiBooking, hare: hareBooking }[theme.id](action);
    return banner("窓口相談の予約", heading[theme.id][0]) + body;
  }
  function review() {
    if (theme.id === "koyomi")
      return `<p class="ky-review"><b>${today.d}</b><span>6月${today.d}日（${today.w}）${time() ?? ""}<small>旧暦 ${today.kyu}（参考）</small></span></p>`;
    const i = Number(state.topic);
    return `<p class="hr-review" style="--lane:var(--lane${i})"><span class="hr-no">${laneNames[i]}</span>${current()?.name ?? ""}</p>`;
  }
  function desk(rows) {
    const body = { koyomi: koyomiDesk, hare: hareDesk }[theme.id](rows);
    return banner("相談予約の管理", day + "　" + heading[theme.id][1]) + body;
  }
  function components() {
    if (theme.id === "koyomi") return weekBand(false) + band();
    return lanes();
  }
  // 設計と部品の「部品の例」で、操作できる部分と表示のみの部分を分けて示す。
  const sampleNotes = {
    koyomi: "週の帯は表示のみ（旧暦は参考表示）、時刻表の帯は操作できます。",
    hare: "三つのレーンの選択は操作できます。",
  };
  function manual() {
    const g = guides[theme.id];
    return `<section class="ko-origin"><h2>原案と既存23案との違い</h2><dl>
      <div><dt>個別原案</dt><dd><a href="../?design=${theme.original}">「${theme.name}」（個別研究）→</a><br>原案の制作：${credits[theme.id]}。統一案への展開：Claude Opus 5.5（Issue #57）。</dd></div>
      <div><dt>地域の着想</dt><dd>${theme.motif}。出典：<a href="https://www.city.itoman.lg.jp/site/kankou-navi/${g.source[0]}.html">糸満市「${g.source[1]}」 ↗</a></dd></div>
      <div><dt>原案から引き継いだ点</dt><dd>${g.origin}</dd></div>
      <div><dt>今回の発展</dt><dd>${g.growth}</dd></div>
      <div><dt>既存案との違い</dt><dd>${g.contrast}</dd></div>
      <div><dt>向く用途と制約</dt><dd>${theme.use}。${theme.limit}</dd></div>
      <div><dt>全体と部品の使い分け</dt><dd>${theme.suite}</dd></div>
      <div><dt>守る原則と変えられる表現</dt><dd>${theme.adaptation}</dd></div>
      </dl></section>
      <section><h2>4つの画面への展開</h2>
      <p class="ko-pending">実用画面あり・Skill 未配布。架空データで操作できる研究用の試作です（Issue #59）。この案の Skill はまだ配布していません。</p>
      <dl class="uses">${["市民向けポータル", "電子申請フォーム", "庁内業務システム", "行政ダッシュボード"].map((name, i) => { const key = Object.keys(practical.views)[i]; return `<div><dt><a data-view href="${destination(theme.id, key)}">${name} →</a></dt><dd>${theme.observations[key]}</dd></div>`; }).join("")}</dl>
      <p class="ko-sample-note"><b>部品の例：</b>${sampleNotes[theme.id]}「状態表示とテーブル」は表示のみです。</p></section>`;
  }
  return {
    scope: "revisit",
    guides,
    booking,
    review,
    desk,
    components,
    manual,
    blocked: () => false,
    update() {},
    handle: () => false,
    expansion() {},
  };
})();
