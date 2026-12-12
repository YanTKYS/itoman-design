"use strict";

// 個別研究から展開した初期試作。予約・絞り込み・詳細は systems.js の状態を使う。
const studyGuides = {
  lens: {
    url: "https://ryukyushimpo.jp/news/prentry-225506.html",
    source: [null, "琉球新報・糸満海人工房とミーカガン"],
    type: "ゴシック体の太字と広い行間。文字を拡大したときは余白を含めて折り返し、操作対象は高さ44px以上に保ちます。",
    layout:
      "白地に濃い青緑の輪郭を引きます。表示レンズは各画面の同じ位置に置き、選択や処理状態には記号と文字を併記します。",
    roles:
      "市民は用件の説明を大きくして予約でき、職員は受付番号と状態を強い明暗差で読めます。レンズの設定はこのページ内で保持します。",
    uses: [
      "案内文の文字を拡大",
      "入力中も見え方を変更",
      "受付番号と状態の輪郭を強調",
      "図と数値の明暗差を切り替え",
    ],
  },
  tree: {
    source: ["19766", "糸満市のシンボル・市の木 ガジュマル"],
    type: "太いゴシック体で分岐点を示し、補足を一段小さく。幹と枝は24px離し、同じ枝の項目は12pxずつ区切ります。",
    layout:
      "濃緑の幹から細い線を伸ばし、選択した枝を若葉色で示します。前の選択肢を残し、担当窓口と次の操作を同じ枝に置きます。",
    roles:
      "市民が身近な用件を選ぶと担当窓口と時刻が現れます。職員は窓口ごとにまとまった予約を開き、引き継ぐ先を確認できます。",
    uses: [
      "分野別に相談と記事を案内",
      "回答に応じて必要な欄を表示",
      "担当係ごとに案件を表示",
      "全体から部署別の内訳へ",
    ],
  },
  light: {
    source: ["15729", "とっておきスポット・電照菊畑"],
    type: "濃紺に白のゴシック体。時刻と受付番号には幅のそろう数字を使い、交点の間に小さな暗い隙間を残します。",
    layout:
      "用件の行と時刻の列を固定し、灯りとチェックで選んだ枠を示します。状態は文字と記号でも伝え、該当しない交点は横線で示します。",
    roles:
      "市民は用件と時刻を一度に選択。職員は同じ座標で受付を見つけ、状態を絞っても位置を保ったまま詳細を開けます。",
    uses: [
      "分野と掲載時期から記事を探す",
      "希望日と時刻を同時に指定",
      "分野と開始時刻ごとに受付を確認",
      "分野と受付月ごとの件数を比較",
    ],
  },
  peace: {
    source: ["15614", "平和学習コース・摩文仁"],
    type: "本文と見出しは明朝体、操作と状態はゴシック体。本文は一行およそ36字、行の高さは文字の約2倍。段落の間に一行以上の余白を置きます。",
    layout:
      "生成りの紙に墨色の本文を置き、深い緑で決定を示します。説明の直後に選択肢を添え、一覧は判断が同じ案件を一つの節にまとめます。",
    roles:
      "市民は相談できる内容を読みながら選びます。職員は状態ごとの対応方針を先に読み、各予約の事情を一件ずつ確認できます。",
    uses: [
      "記事の本文から相談へ案内",
      "条件の説明に続けて入力欄を配置",
      "対応方針を添えた引き継ぎ",
      "数値に背景と注釈を併記",
    ],
  },
  tide: {
    source: ["15693", "自然景勝コース・米須山城海岸と大度海岸"],
    type: "時刻は太い等幅数字、案内はゴシック体。時刻の移り変わりには広い間隔を取り、同時刻の内容は細い線で区切ります。",
    layout:
      "藍色の線と丸印で前後の予定をつなぎます。選んだ時刻を塗り、同じ時刻の受付を一つの見出しの下に並べます。",
    roles:
      "市民は都合のよい開始時刻と終了時刻を見てから用件を選びます。職員は同時に始まる予約をまとめて読み、次の時間帯に進めます。",
    uses: [
      "掲載日順に新着を案内",
      "希望日時から申請を開始",
      "受付日と相談開始時刻を併記",
      "受付月ごとの処理状況を比較",
    ],
  },
};

const lenses = { large: false, contrast: false };
function mountLenses() {
  const bar = document.createElement("div");
  bar.className = "lenses";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "表示レンズ");
  bar.innerHTML = `<strong>表示レンズ</strong><button data-lens="large">文字を拡大</button><button data-lens="contrast">くっきり</button>`;
  screenRoot.querySelector(".banner").after(bar);
  function apply(button) {
    const key = button.dataset.lens;
    screenRoot.classList.toggle(key, lenses[key]);
    button.setAttribute("aria-pressed", lenses[key]);
  }
  for (const button of bar.querySelectorAll("button")) {
    apply(button);
    button.onclick = () => {
      const key = button.dataset.lens;
      lenses[key] = !lenses[key];
      apply(button);
    };
  }
}

function branch() {
  const s = services[state.topic];
  return s
    ? `<strong>${s.name} <span>${place(s)}</span></strong>`
    : "用件を選ぶと、担当窓口と希望時間が表示されます。";
}
function updateBranch() {
  screenRoot.querySelector(".branch-name").innerHTML = branch();
  screenRoot.querySelector(".branch-times").hidden = false;
}

function lightChoice() {
  const service = services[state.topic];
  return [
    service?.name || "相談内容未選択",
    slots[state.time] || "時間未選択",
    service && place(service),
  ]
    .filter(Boolean)
    .join("　／　");
}
function lightGrid(rows) {
  return `<div class="lights">
    <strong>相談内容</strong>${slots.map((time) => `<strong>${time}</strong>`).join("")}
    ${services
      .map((s, i) => {
        const matches = rows?.filter((b) => b.service === s);
        return `<div class="axis">${s.name}<small>${s.room}</small></div>
        ${slots
          .map((time, j) => {
            const label = `${s.name} ${time}`;
            if (!rows)
              return `<label><input type="radio" required name="pair" aria-label="${label}" value="${i}-${j}" ${state.topic === String(i) && state.time === String(j) ? "checked" : ""}><span aria-hidden="true"></span></label>`;
            const b = matches.find((b) => b.time === time);
            return b
              ? `<div class="lit-record" role="group" aria-label="${label}"><strong class="code">${b.id}</strong>${statusLabel(b.status)}${detailButton(b)}</div>`
              : '<span class="unlit">—</span>';
          })
          .join("")}
        ${matches ? matches.map(detail).join("") : ""}`;
      })
      .join("")}
  </div>`;
}
function lightPicker() {
  return `<fieldset><legend>相談内容と希望時間</legend>${lightGrid()}<p class="lit-choice" aria-live="polite">${lightChoice()}</p></fieldset>`;
}

function studyBooking(action) {
  const topic = (title, label) =>
    radios(
      "topic",
      title,
      services.map((s, i) => `<span>${label(s, i)}</span>`),
    );
  const topics = () =>
    topic(
      "相談内容",
      (s) =>
        `<strong>${s.name}</strong><small>${s.hint}　<span class="destination">${place(s)}</span></small>`,
    );
  function form(description, content) {
    return (
      banner("窓口相談の予約", description) +
      `<form class="booking">${content}</form>`
    );
  }
  switch (theme.id) {
    case "lens":
      return form(
        "相談内容と時間を一つずつ選んでください。",
        `
        ${topics()}<div class="when">${dateLine()}${timeChoice()}${action}</div>`,
      );
    case "tree":
      return form(
        "用件から担当窓口を探します。",
        `
        ${topic("どのようなご用件ですか？", (s, i) => icon(["paper", "heart", "leaf"][i]) + `<strong>${s.hint}</strong>`)}
        <div class="branch"><p class="branch-name" aria-live="polite">${branch()}</p>
        <div class="branch-times" ${state.topic === "" ? "hidden" : ""}>${dateLine()}${timeChoice()}${action}</div></div>`,
      );
    case "light":
      return form(
        "相談内容と時刻が交わるところを一つ選んでください。",
        `
        ${dateLine()}${lightPicker()}${action}`,
      );
    case "peace":
      return form(
        "相談できることをご案内します。",
        `
        ${topic("ご相談の前に", (s) => `<strong>${s.name}</strong><small>${s.hint}について、${s.floor}の${s.room}で伺います。</small>`)}
        <div class="when"><p>${day}の相談は、お一人につき30分です。ご都合のよい開始時刻をお選びください。</p>${timeChoice()}${action}</div>`,
      );
    case "tide":
      return form(
        "ご都合のよい時刻からお選びください。",
        `
        <div>${dateLine()}${radios(
          "time",
          "希望時間",
          slots.map(
            (time) =>
              `<strong>${time}</strong><small>〜 ${endTime(time)}</small>`,
          ),
        )}</div>
        <div>${topics()}${action}</div>`,
      );
  }
}

function endTime(time) {
  const [hour, minute] = time.split(":").map(Number);
  const end = hour * 60 + minute + 30;
  return [Math.floor(end / 60), end % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function studyDesk(rows) {
  function entry(b) {
    return `<article class="entry"><div class="entry-line">
      <div class="stamp">${theme.id === "tide" ? "" : `<strong>${b.time}</strong>`}<span class="code">${b.id}</span></div>
      ${theme.id === "tree" ? "" : `<div class="subject"><strong>${b.service.name}</strong><small>${place(b.service)}</small></div>`}
      ${theme.id === "peace" ? "" : statusLabel(b.status)}
      ${detailButton(b)}</div>${detail(b)}</article>`;
  }
  function grouped(keys, match, heading) {
    return keys
      .map((key) => {
        const items = rows.filter((b) => match(b, key));
        if (!items.length) return "";
        return `<section class="group"><h3>${heading(key)}</h3><div>${items.map(entry).join("")}</div></section>`;
      })
      .join("");
  }
  let body;
  switch (theme.id) {
    case "lens":
      body = rows.map(entry).join("");
      break;
    case "tree":
      body = grouped(
        services,
        (b, s) => b.service === s,
        (s) => `${s.name}<small>${place(s)}</small>`,
      );
      break;
    case "light":
      body = lightGrid(rows);
      break;
    case "peace":
      body = grouped(
        [2, 0, 1],
        (b, i) => b.status === i,
        (i) =>
          `${statusLabel(i)}${["相談内容と窓口を照合します。", "担当窓口の確認が済んだ予約です。", "先に担当窓口へ時刻を再確認します。"][i]}`,
      );
      break;
    case "tide":
      body = grouped(
        slots,
        (b, time) => b.time === time,
        (time) => `${time}<small>〜 ${endTime(time)}</small>`,
      );
      break;
  }
  return (
    banner("相談予約の管理", day + "　窓口受付分") +
    `
    <div class="desk">${filters()}
    <h2 aria-live="polite">${states[state.filter] || "すべての予約"}　${rows.length}件</h2>
    <div class="entries">${body}</div></div>`
  );
}
