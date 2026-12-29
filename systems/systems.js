"use strict";
const guidelines = {
  ...studyGuides,
  ...explorations.guides,
  ...secondStudies.guides,
  ...kimiOpus.guides,
  ...revisit.guides,
  ...Object.fromEntries(civicSystems.filter(s => s.coast).map(s => [s.id, {
    source: s.source,
    type: s.layout,
    layout: s.principle + s.limit,
    roles: s.observations.apply + s.observations.office,
    uses: Object.values(s.observations),
  }])),
  blue: {
    source: ["19766", "糸満市のシンボル・市の魚 タマン"],
    type: "ゴシック体。見出しは太く、入口と選択肢を左端でそろえます。8pxを単位に、選択肢は12px、別の工程は32px離します。",
    layout:
      "番号と青い線で読む順を固定。選択中の枠、現在地、確定ボタンに同じ青を使います。補足は淡い青の面にまとめ、注意は記号と短い文で伝えます。",
    roles:
      "市民には用件から確認までの順路を、職員には状態から対象行へ絞り込む索引を用意。番号と左の目印を両画面で共有します。",
    uses: [
      "よく使う手続きから案内",
      "工程番号で現在地を表示",
      "状態の索引から対象を開く",
      "重要な件数から明細へ誘導",
    ],
  },
  hedge: {
    source: ["19766", "糸満市のシンボル・市の花木 ブーゲンビレア"],
    type: "見出しは明朝体、操作と説明はゴシック体。カードの中は16px前後、まとまりの間は32pxを目安に、長い題名にも余白を残します。",
    layout:
      "花の紅は選択と主操作、葉の緑は見出しに。丸いカードを同じ種類の情報の境界にし、通知は淡い色の面と記号で包みます。",
    roles:
      "市民は用件のカード全体を押して窓口を選べます。職員は同じ用件と場所を一件ずつ読み、詳細をその場で開けます。比較表でも行を広く取ります。",
    uses: [
      "ライフイベント別の入口",
      "相談先ごとに選べる入力欄",
      "案件ごとに完結する受付票",
      "分野ごとの指標をグループ化",
    ],
  },
  horizon: {
    source: ["15729", "とっておきスポット・真壁公園"],
    type: "明朝体の大見出しと、幅のそろう等幅数字。4pxを単位に、行の上下は12px、節間は24pxを基本とします。",
    layout:
      "太い罫線で大きく区切り、細い線で行をつなぎます。朱色は決定と強調に限定。通知は横帯、カードは見出しと明細がそろった帳票です。",
    roles:
      "市民は入力と控えを見比べ、職員は時間や状態を同じ列で照合します。狭い画面では時刻を左に残し、関連項目を隣に重ねます。",
    uses: [
      "日付をそろえた新着一覧",
      "申請内容と控えを併記",
      "予約台帳を行単位で照合",
      "期間別の値を同じ桁位置で比較",
    ],
  },
};

const services = [
  {
    name: "暮らしの手続き",
    room: "生活相談室",
    floor: "1階",
    hint: "引っ越しや各種の届け出",
  },
  {
    name: "子育ての相談",
    room: "親子相談室",
    floor: "2階",
    hint: "子どもの育ちや預け先",
  },
  {
    name: "資源の分別",
    room: "環境相談室",
    floor: "1階",
    hint: "資源回収やごみの出し方",
  },
];
const slots = ["09:30", "11:00", "14:00"];
const day = "6月18日（木）";
const states = ["未確認", "確認済み", "要対応"];
const marks = ["○", "✓", "!"];
const bookings = [
  [0, 0, 0],
  [0, 1, 1],
  [1, 2, 2],
  [1, 0, 1],
  [2, 1, 0],
  [2, 2, 0],
].map(([time, topic, status], index) => ({
  id: "R-" + (241 + index),
  time: slots[time],
  service: services[topic],
  status,
}));
const views = { resident: "市民向け", staff: "職員向け", guide: "設計と部品" };
const state = {
  topic: "",
  time: "",
  reviewing: false,
  filter: -1,
  expanded: new Set(),
};
const screenRoot = document.querySelector("#screen");
let theme, view, secondStudy, addon;

const icons = {
  chart: '<path d="M3 3v18h18M8 17v-6m5 6V5m5 12V9"/>',
  resident: '<path d="M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10"/>',
  staff:
    '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M8 6V3h8v3M3 11h18M10 11v3h4v-3"/>',
  guide:
    '<path d="M3 4h6q3 0 3 3 0-3 3-3h6v15h-6q-3 0-3 2 0-2-3-2H3zM12 7v14"/>',
  date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3"/>',
  place:
    '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  paper: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4"/>',
  heart: '<path d="M12 21 4 13C-3 5 7-1 12 6c5-7 15-1 8 7z"/>',
  leaf: '<path d="M5 18C1 4 13 6 21 3c0 9-2 19-16 15ZM3 21 15 10"/>',
};
function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const themeToggle = document.querySelector("#theme-toggle");
themeToggle.onclick = () => {
  const open = themeToggle.getAttribute("aria-expanded") === "true";
  themeToggle.setAttribute("aria-expanded", String(!open));
};
if (practical.scenario) document.body.classList.add("in-pane");

// 全案の説明欄に、その案の SKILL.md への入口を一つだけ示す。URL はカタログ（skillUrl）で決める。
function skillNote() {
  const url = skillUrl(theme);
  if (!url) return "";
  if (theme.development)
    return `<p class="ko-pending">架空データによる試作。<a target="_blank" rel="noopener" href="${url}">開発版 Skill（${theme.skillFolder}）↗</a>　${skillRelease} には含まれません。</p>`;
  // 追加された版は、現在の配布タグとは別の歴史的な情報。
  const added = theme.addedIn ? `　${theme.addedIn} から配布対象です（v0.1.0 には含まれません）。` : "";
  return `<p class="ko-pending">架空データを使った研究用の試作です。<br><a target="_blank" rel="noopener" href="${url}">この案の Skill（${theme.skillFolder}）↗</a>　正式配布版 ${skillRelease} の SKILL.md を開きます。${added}</p>`;
}

function destination(id, section) {
  return `?theme=${id}&view=${section}`;
}
function navigation() {
  const params = new URLSearchParams(location.search);
  theme =
    civicSystems.find((item) => item.id === params.get("theme")) ||
    civicSystems[0];
  secondStudy = theme.secondWave;
  // 後から追加した案（Issue #53・#57）は、初期3画面の描画をそれぞれのモジュールに任せる。
  addon = theme.kimiOpus ? kimiOpus : theme.revisit ? revisit : null;
  const requested = params.get("view");
  // 実用画面のない初期試作は、実用画面の一覧・切替に含めない。
  const withPractical = civicSystems.filter((item) => item.practical !== false);
  const applied =
    Object.hasOwn(practical.views, requested) && theme.practical !== false;
  const listed = applied ? withPractical : civicSystems;
  const choices = applied ? practical.views : views;
  view = Object.hasOwn(choices, requested) ? requested : "resident";
  document.title = `${theme.name}・${choices[view]}｜糸満意匠室`;
  document.querySelector("#stage").innerHTML = `
    <a href="${destination(theme.id, "resident")}" ${applied ? "" : 'aria-current="page"'}>初期試作 ${civicSystems.length}案</a>
    <a href="${destination(theme.practical === false ? withPractical[0].id : theme.id, "portal")}" ${applied ? 'aria-current="page"' : ""}>実用画面の比較 ${withPractical.length}案</a>`;
  document.querySelector("#views").classList.toggle("applied", applied);
  themeToggle.innerHTML = `<span>${theme.name}</span>デザインを切り替え（${listed.length}案）`;
  document.querySelector("#themes").innerHTML = listed
    .map(
      (item) =>
        `<a href="${destination(item.id, view)}" ${item === theme ? 'aria-current="page"' : ""}>
      <img src="./${item.image ?? item.id + ".webp"}" alt="">${item.name}</a>`,
    )
    .join("");
  document.querySelector("#views").innerHTML = Object.entries(choices)
    .map(
      ([key, label]) =>
        `<a href="${destination(theme.id, key)}" ${key === view ? 'aria-current="page"' : ""}>${icon(practical.symbols[key] ?? key)}${label}</a>`,
    )
    .join("");
  document.querySelector("#current").textContent =
    theme.name + "　/　" + choices[view];
  const guide = guidelines[theme.id];
  document.querySelector("#notes").innerHTML = `
    <div><h2>${theme.name}の考え方</h2>
    <p>${theme.overview}</p>
    ${theme.original ? `<a class="original" href="../?design=${theme.original}">個別案「${theme.name}」を見る →</a>` : ""}
    ${theme.practical === false ? '<p class="initial-only">初期試作のみ。実用画面は未実装で、Skill は配布していません。</p>' : skillNote()}
    <a href="${guide.url ?? `https://www.city.itoman.lg.jp/site/kankou-navi/${guide.source[0]}.html`}">${guide.url ? "" : "糸満市"}「${guide.source[1]}」 ↗</a></div>
    <div><h2>${applied ? choices[view] + "の見どころ" : "市民と職員での使い分け"}</h2>
    <p>${applied ? theme.observations[view] : guide.roles}</p>
    <a data-view href="${destination(theme.id, view === "guide" ? "resident" : "guide")}">${view === "guide" ? "市民向けを試す" : "設計と部品を見る"} →</a></div>`;
  screenRoot.className = theme.coast
    ? "coast " + theme.id
    : addon
    ? addon.scope + " " + theme.id
    : theme.exploration
    ? "study exploration " + theme.id
    : secondStudy
      ? "study second " + theme.id
      : theme.original
        ? "study " + theme.id
        : theme.id;
  renderScreen();
}

function banner(title, subtitle) {
  return `<header class="banner"><div>
    <h1>${title}</h1><p>${subtitle}</p>
    </div><img src="./${theme.image ?? theme.id + ".webp"}" alt=""></header>`;
}
function dateLine() {
  return `<div class="date">${icon("date")}${day}<span>${icon("clock")}1枠 30分</span></div>`;
}
function place(service) {
  return service.floor + "　" + service.room;
}
function receipt(service, time) {
  return `<dl class="receipt">
    <div><dt>相談内容</dt><dd>${service?.name || "未選択"}</dd></div>
    <div><dt>日時</dt><dd>${day}　${time || "時間未選択"}</dd></div>
    <div><dt>場所</dt><dd>${service ? place(service) : "用件により決定"}</dd></div>
  </dl>`;
}
function selectBox(name, label, options) {
  return `<label>${label}<select required name="${name}">
    <option value="">選んでください</option>
    ${options.map((text, i) => `<option value="${i}" ${state[name] === String(i) ? "selected" : ""}>${text}</option>`).join("")}
  </select></label>`;
}
function radios(name, title, items) {
  return `<fieldset class="${name}"><legend>${title}</legend><div class="options">
    ${items
      .map(
        (content, i) => `<label>
      <input type="radio" required name="${name}" value="${i}" ${state[name] === String(i) ? "checked" : ""}>
      ${content}</label>`,
      )
      .join("")}
  </div></fieldset>`;
}
function timeChoice() {
  return radios(
    "time",
    "希望時間",
    slots.map((time) => `<strong>${time}</strong>`),
  );
}
function resident() {
  const heading = banner(
    "窓口相談の予約",
    "相談したい内容と、ご希望の時間を選んでください。",
  );
  if (state.reviewing) {
    return (
      banner(
        "予約内容の確認",
        "模擬予約はここまでです。実際の予約や送信は行いません。",
      ) +
      `<section class="review panel"><h2 tabindex="-1">選んだ相談枠</h2>
      ${addon ? addon.review() : theme.exploration ? explorations.review() : secondStudy ? secondStudies.review() : ""}
      ${receipt(services[state.topic], slots[state.time])}
      <button class="primary" id="edit">選び直す</button></section>`
    );
  }
  const action =
    '<button class="primary" type="submit">予約内容を確認する <span aria-hidden="true">→</span></button>';
  if (theme.coast)
    return heading + `<form class="booking">${dateLine()}
      ${selectBox("topic", "相談内容", services.map(s => s.name))}
      ${selectBox("time", "希望時間", slots)}${action}</form>`;
  if (addon) return addon.booking(action);
  if (theme.exploration) return explorations.booking(action);
  if (secondStudy) return secondStudies.booking(action);
  if (theme.original) return studyBooking(action);
  if (theme.id === "horizon") {
    return (
      heading +
      `<form class="ledger">
      <div><h2>相談予約票</h2>${dateLine()}
        ${selectBox(
          "topic",
          "相談内容",
          services.map((s) => s.name),
        )}
        ${selectBox("time", "希望時間", slots)}
      </div><aside><h2>入力中の控え</h2><div id="preview" aria-live="polite">${receipt(services[state.topic], slots[state.time])}</div>
      ${action}</aside></form>`
    );
  }
  const topics = radios(
    "topic",
    "相談内容",
    services.map(
      (s, i) => `
    ${theme.id === "hedge" ? icon(["paper", "heart", "leaf"][i]) : ""}
    <span><strong>${s.name}</strong><small>${s.hint}</small></span>
    <span class="room">${icon("place")}${place(s)}</span>`,
    ),
  );
  return (
    heading +
    `<form class="booking">${topics}<div class="when">${dateLine()}${timeChoice()}${action}</div></form>`
  );
}

function statusLabel(index) {
  return `<span class="badge status-${index}"><b aria-hidden="true">${marks[index]}</b>${states[index]}</span>`;
}
function filters() {
  return `<nav class="filters" aria-label="状態で絞り込み">${[
    "すべて",
    ...states,
  ]
    .map(
      (label, i) =>
        `<button data-filter="${i - 1}" aria-pressed="${state.filter === i - 1}">${label}
      <strong>${i === 0 ? bookings.length : bookings.filter((b) => b.status === i - 1).length}<small>件</small></strong>
    </button>`,
    )
    .join("")}</nav>`;
}
function detailButton(b) {
  const open = state.expanded.has(b.id);
  return `<button class="secondary" data-booking="${b.id}" aria-expanded="${open}" aria-controls="info-${b.id}" aria-label="${b.id} の詳細を${open ? "閉じる" : "開く"}">${open ? "閉じる" : "詳細"} <span aria-hidden="true">${open ? "−" : "＋"}</span></button>`;
}
function detail(b, extra = "") {
  const task = [
    "相談内容と窓口を確認してください。",
    "担当窓口の確認が済んでいます。",
    "担当窓口に時間の再確認が必要です。",
  ];
  return `<div class="detail" id="info-${b.id}" ${state.expanded.has(b.id) ? "" : "hidden"}>
    ${theme.id === "auction" ? `<span class="tag">${secondStudies.ticketCode(b)}</span>` : ""}
    <strong>${theme.id === "light" ? b.id + "　" : ""}${day}　${b.time} から30分 ／ ${place(b.service)}</strong><p>${task[b.status]}</p>${extra}</div>`;
}
function table(rows) {
  return `<table><caption>相談予約一覧</caption>
    <thead><tr><th>開始</th><th>受付番号</th><th>相談内容</th><th>窓口</th><th>状態</th><th>操作</th></tr></thead>
    ${rows
      .map(
        (b) => `<tbody>
      <tr><th scope="row">${b.time}</th><td class="code">${b.id}</td><td class="subject">${b.service.name}</td>
      <td class="office">${b.service.room}</td><td>${statusLabel(b.status)}</td><td>${detailButton(b)}</td></tr>
      <tr class="extra"><td colspan="6">${detail(b)}</td></tr></tbody>`,
      )
      .join("")}
    </table>`;
}
function visibleBookings() {
  return bookings.filter(
    (b) => state.filter === -1 || b.status === state.filter,
  );
}
function staff() {
  const rows = visibleBookings();
  if (theme.coast)
    return banner("相談予約の管理", day + "　窓口受付分") +
      `<div class="desk">${filters()}<section><h2 aria-live="polite">${states[state.filter] || "すべての予約"}　${rows.length}件</h2>${coast.staff(rows)}</section></div>`;
  if (addon) return addon.desk(rows);
  if (theme.exploration) return explorations.desk(rows);
  if (secondStudy) return secondStudies.desk(rows);
  if (theme.original) return studyDesk(rows);
  const cards = theme.id === "hedge";
  return (
    banner("相談予約の管理", day + "　窓口受付分") +
    `<div class="desk">${filters()}<section>
      <h2 aria-live="polite">${states[state.filter] || "すべての予約"}　${rows.length}件</h2>
      ${
        cards
          ? `<div class="cases">${rows
              .map(
                (b) => `
        <article class="panel"><div class="case-head"><strong>${b.time}</strong>${statusLabel(b.status)}</div>
          <h3>${b.service.name}</h3><p>${place(b.service)}</p>
          <div class="case-foot"><span class="code">${b.id}</span>${detailButton(b)}</div>${detail(b)}</article>`,
              )
              .join("")}</div>`
          : table(rows)
      }
    </section></div>`
  );
}

function guidePage() {
  const guide = guidelines[theme.id];
  return (
    banner(theme.name, theme.principle) +
    `
    <div class="manual">
      <div class="foundations"><section><h2>基本色</h2>
        <div class="palette">${theme.palette.map((color, i) => `<span><i style="background:${color}"></i>${["主操作", "文字", "背景・面", "図版の差し色"][i]}<code>${color}</code></span>`).join("")}</div>
        </section>
        <section><h2>書体と余白</h2><p>${guide.type}</p></section>
        <section><h2>情報の順序と操作</h2><p>${guide.layout}</p></section>
      </div>
      <section class="samples"><h2>部品の例</h2>
        <div class="panel">
          <h3>窓口相談</h3>
          <p class="notice"><b aria-hidden="true">ⓘ</b> 相談は1枠30分です。</p>
          ${addon ? addon.components() : theme.exploration ? explorations.components() : secondStudy ? secondStudies.components() : theme.id === "light" ? lightPicker() : theme.id === "horizon" ? selectBox("time", "希望時間", slots) : timeChoice()}
          <div class="sample-links"><a data-view class="primary" href="${destination(theme.id, "resident")}">予約フォームへ →</a>
          <a data-view class="secondary" href="${destination(theme.id, "staff")}">受付一覧へ</a></div>
        </div>
        <h3>状態表示とテーブル</h3>
        ${table(bookings.slice(0, 3))}
      </section>
      ${
        addon
          ? addon.manual()
          : `<section><h2>4つの画面への展開</h2><dl class="uses">
        ${["市民向けポータル", "電子申請フォーム", "庁内業務システム", "行政ダッシュボード"].map((name, i) => `<div><dt><a data-view href="${destination(theme.id, Object.keys(practical.views)[i])}">${name} →</a></dt><dd>${guide.uses[i]}</dd></div>`).join("")}
      </dl></section>`
      }
    </div>`
  );
}

function renderScreen() {
  if (Object.hasOwn(practical.views, view)) {
    practical.render(screenRoot, view, theme.id);
    return;
  }
  screenRoot.innerHTML = { resident, staff, guide: guidePage }[view]();
  if (theme.coast && view === "resident") coast.booking(screenRoot, theme.id);
  if (theme.coast && view === "staff") coast.bind(screenRoot.querySelector(".desk"));
  if (theme.id === "lens") mountLenses();
  if (theme.id === "casebook") explorations.update();
}
document.addEventListener("click", (event) => {
  const link = event.target.closest("#stage a, .compare a, a[data-view]");
  if (
    !link ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  )
    return;
  event.preventDefault();
  if (link.dataset.field)
    practical.startApplication(
      link.dataset.field,
      link.dataset.article,
      theme.id,
    );
  const navId = link.parentElement.id;
  if (practical.scenario) history.replaceState(null, "", link.href);
  else history.pushState(null, "", link.href);
  navigation();
  if (navId === "themes" && themeToggle.offsetWidth) {
    themeToggle.setAttribute("aria-expanded", "false");
    themeToggle.focus();
  } else if (link.hasAttribute("data-resume")) {
    practical.resume(screenRoot);
  } else if (link.hasAttribute("data-view")) {
    window.scrollTo(0, 0);
    screenRoot.focus({ preventScroll: true });
  } else {
    document
      .querySelector("#" + navId + " [aria-current]")
      .focus({ preventScroll: true });
  }
});
screenRoot.addEventListener("change", (event) => {
  if (Object.hasOwn(practical.views, view)) return;
  const { name, value } = event.target;
  if (!name) return;
  if (theme.id === "casebook" && name === "topic")
    explorations.switchCase(value);
  if (name === "pair") [state.topic, state.time] = value.split("-");
  else state[name] = value;
  state.reviewing = false;
  if (theme.exploration) explorations.update();
  if (addon) addon.update(name);
  if (secondStudy) secondStudies.update();
  if (theme.id === "tree" && name === "topic") updateBranch();
  if (name === "pair")
    screenRoot.querySelector(".lit-choice").textContent = lightChoice();
  const preview = document.querySelector("#preview");
  if (preview)
    preview.innerHTML = receipt(services[state.topic], slots[state.time]);
});
screenRoot.addEventListener("submit", (event) => {
  if (Object.hasOwn(practical.views, view)) return;
  event.preventDefault();
  if (addon?.blocked()) return;
  explorations.rememberConfirmation();
  state.reviewing = true;
  renderScreen();
  screenRoot.querySelector("h2").focus();
});
screenRoot.addEventListener("click", (event) => {
  if (Object.hasOwn(practical.views, view)) return;
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.order === "staff") {
    if (button.getAttribute("aria-pressed") === "true") return;
    coast.turn("staff");
    renderScreen();
    screenRoot.querySelector('[data-order][aria-pressed="true"]').focus();
    return;
  }
  if (addon?.handle(button)) return;
  if (theme.exploration && explorations.handle(button)) return;
  if (secondStudy && secondStudies.handle(button)) return;
  if (button.id === "edit") {
    state.reviewing = false;
    renderScreen();
    const first = screenRoot.querySelector("input:checked,select");
    const packet = first.closest(".packet");
    if (packet) packet.open = true;
    first.focus();
  } else if (button.hasAttribute("data-filter")) {
    state.filter = Number(button.dataset.filter);
    renderScreen();
    screenRoot
      .querySelector('.filters [aria-pressed="true"]')
      .focus({ preventScroll: true });
  } else if (button.dataset.booking) {
    const id = button.dataset.booking;
    const open = !state.expanded.has(id);
    if (open) state.expanded.add(id);
    else state.expanded.delete(id);
    document.querySelector("#info-" + id).hidden = !open;
    button.setAttribute("aria-expanded", open);
    button.setAttribute(
      "aria-label",
      id + (open ? " の詳細を閉じる" : " の詳細を開く"),
    );
    if (theme.id === "casebook" && view === "staff") explorations.update();
    if (secondStudy && view === "staff") secondStudies.expansion(id, open);
    if (addon && view === "staff") addon.expansion();
    button.innerHTML = open
      ? '閉じる <span aria-hidden="true">−</span>'
      : '詳細 <span aria-hidden="true">＋</span>';
  }
});
window.addEventListener("popstate", navigation);
navigation();

// 開いた記事・受付が長い一覧の下に隠れないよう、初めて表示したときだけ位置を合わせる。
if (practical.scenario?.target) {
  const target = screenRoot.querySelector(practical.scenario.target);
  const observer = new ResizeObserver(() => {
    if (!target.offsetWidth) return;
    observer.disconnect();
    window.scrollBy(0, target.getBoundingClientRect().top - 64);
  });
  observer.observe(target);
}
