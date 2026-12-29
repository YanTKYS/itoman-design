// 実用画面の比較。操作状態はこのタブのメモリだけに保持する。
const practical = (() => {
  const views = {
    portal: "ポータル",
    apply: "電子申請",
    office: "庁内業務",
    dashboard: "ダッシュボード",
  };
  const symbols = {
    portal: "resident",
    apply: "paper",
    office: "staff",
    dashboard: "chart",
  };
  const fields = [
    {
      name: "暮らしの手続き",
      icon: "paper",
      hint: "転居・証明書・届け出",
      team: "暮らし支援係",
    },
    {
      name: "子育て",
      icon: "heart",
      hint: "保育・親子の交流・育児",
      team: "子育て支援係",
    },
    {
      name: "ごみ・資源",
      icon: "leaf",
      hint: "回収日・分別・リユース",
      team: "資源循環係",
    },
  ];
  const posts = [
    [
      "06.26",
      2,
      "資源回収日が変わります",
      "海辺地区の資源回収は7月から毎週金曜日です。当日の朝8時までに集積所へお出しください。",
    ],
    [
      "06.24",
      1,
      "親子で楽しむ絵本のひろば",
      "7月8日午前10時から、交流室で読み聞かせを行います。事前予約は不要です。",
    ],
    [
      "06.22",
      0,
      "引っ越しに伴う手続きのご案内",
      "転居に伴う届け出や必要な書類は生活相談室でまとめて案内します。",
    ],
    [
      "06.20",
      2,
      "小型家電の回収窓口を増設",
      "交流センターの入口にも回収箱を設置しました。電池を外してお持ちください。",
    ],
    [
      "06.18",
      0,
      "窓口での証明書の受け取りについて",
      "証明書の種類によって受け取り場所が異なります。事前に相談窓口で確認できます。",
    ],
    [
      "06.16",
      1,
      "保育施設の見学相談を受け付けます",
      "見学できる時間や施設ごとの持ち物について、親子相談室が案内します。",
    ],
  ];
  const ways = ["窓口", "オンライン"];
  const statuses = ["未処理", "完了", "対応中"];
  const months = [1, 2, 3, 4, 5, 6];
  const pageSize = 12;
  // 各月の受付数を固定し、台帳と集計の両方で同じ案件を参照する。
  const cases = [12, 16, 14, 20, 15, 19]
    .flatMap((count, i) =>
      Array.from({ length: count }, (_, j) => {
        const day = Math.floor(((j + 1) * 28) / count);
        const key = (j * 7 + i * 11) % 13;
        return {
          id: `S-${i + 1}${String(j + 1).padStart(3, "0")}`,
          date: `0${i + 1}/${String(day).padStart(2, "0")}`,
          month: i + 1,
          field: (j + i * 3) % 7 < 3 ? 0 : ((j + i) % 2) + 1,
          way: ways[(i + j) % 2],
          time: ["09:30", "11:00", "14:00"][(i + j) % 3],
          status: key < 9 - i ? 1 : key % 2 === 0 ? 0 : 2,
        };
      }),
    )
    .reverse();

  const filter = {
    category: -1,
    openPost: null,
    query: "",
    officeField: -1,
    status: -1,
    page: 0,
    selected: null,
    period: 6,
  };
  const draft = {
    field: "",
    date: "",
    time: "",
    way: "",
    room: "",
    device: "",
    people: "",
  };
  let checking = false;
  let validated = false;
  let message = "";
  const labels = {
    field: "相談分野",
    way: "相談方法",
    room: "希望会場",
    device: "利用する機器",
    date: "希望日",
    time: "希望時間",
    people: "参加人数",
  };
  const options = {
    field: fields.map((f) => f.name),
    way: ways,
    room: ["本館 1階", "海辺交流センター", "丘の上公民館"],
    device: ["スマートフォン", "パソコン", "タブレット"],
    date: ["7月6日（月）", "7月7日（火）", "7月8日（水）"],
    time: ["09:30", "11:00", "14:00"],
  };
  // 参照元は申請の入口でだけ更新する。閲覧中の記事や職員の台帳とは独立。
  let sourcePost;
  const recentCases = [];
  let pairedField = 0;
  let relation = null;
  // 職員側の併読用。申請で参照した記事とは共有しない。
  const officeNotices = new Set();
  const studies = createAppliedStudies({
    fields,
    posts,
    cases,
    filter,
    draft,
    options,
    labels,
    statuses,
    stats,
    error,
    displayValue,
    statusBadge,
  });
  // 追加7案（Issue #59）の実用画面。共通の状態・検証・集計は渡すだけで、値の意味は変えない。
  const added = createAddedApplied({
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
    isChecking: () => checking,
  });
  const coastal = createCoastApplied({
    fields, posts, cases, labels, statuses, filter, draft, pageSize, stats, error, displayValue, formGroups,
  });
  const isAdded = () => Boolean(theme.kimiOpus || theme.revisit);
  const ext = () => (isAdded() ? added : studies);
  const emptyDraft = { ...draft };
  const savedDrafts = [];
  let confirmed, previous;
  // うみふぞーの分野移動時だけ下書きを交換。他案への切替では共通の draft をそのまま使う。
  function switchDraft(field, index) {
    if (draft.field === field && index === undefined) return;
    // 他案で編集中の分野を変えても、同じ分野の仮置きを上書きしない。
    const target =
      index ?? savedDrafts.findIndex((item) => item.values.field === field);
    const saved = target >= 0 ? savedDrafts.splice(target, 1)[0] : undefined;
    if (draft.field) {
      savedDrafts.push({
        values: { ...draft },
        sourcePost,
        confirmed,
        previous,
        validated,
      });
    }
    if (draft.field || saved) {
      Object.assign(draft, saved?.values ?? emptyDraft);
      sourcePost = saved?.sourcePost;
      confirmed = saved?.confirmed;
      previous = saved?.previous;
      validated = saved?.validated ?? false;
    }
    draft.field = field;
  }
  function startApplication(value, article, id) {
    if (id === "casebook") switchDraft(value);
    sourcePost = posts[article];
    draft.field = value;
    checking = false;
    validated = false;
  }

  function fieldStamp(i) {
    return `<span class="field-stamp">${secondStudies.letters[i]}</span>`;
  }
  function rememberNotices(root) {
    // 詳細を切り替える直前に、職員が併読中の案内を記録する。
    for (const item of root.querySelectorAll("[data-notice]")) {
      const index = Number(item.dataset.notice);
      if (item.open) officeNotices.add(index);
      else officeNotices.delete(index);
    }
  }
  function relatedPosts(field, office = false) {
    return posts
      .map(([date, category, title, body], index) => {
        if (category !== field) return "";
        const attrs = office
          ? `data-notice="${index}" ${officeNotices.has(index) ? "open" : ""}`
          : "";
        return `<details ${attrs}><summary>${date}　${title}</summary><p>${body}</p></details>`;
      })
      .join("");
  }
  function portal(id) {
    const links = fields.map(
      (f, i) => `
      <a data-view data-field="${i}" href="${destination(id, "apply")}&field=${i}">
        ${id === "auction" ? fieldStamp(i) : icon(f.icon)}<span><strong>${f.name}${id === "tree" ? "の相談を申し込む" : ""}</strong><small>${ext().pathHint(id, i)}</small></span><b aria-hidden="true">→</b>
      </a>`,
    );
    const articles = posts.map(([date, category, title, body], i) => {
      if (filter.category !== -1 && filter.category !== category) return "";
      const open = filter.openPost === i;
      const related =
        id === "knot"
          ? posts.findIndex((p, j) => j !== i && p[1] === category)
          : -1;
      return `<article>
        <button class="post-title" data-post="${i}" aria-expanded="${open}" aria-controls="post-${i}">
          <time datetime="2026-${date.replace(".", "-")}">${date}</time>
          <small>${id === "auction" ? fieldStamp(category) : ""}${fields[category].name}</small><strong>${id === "traces" && studies.isRevision(i) ? '<span class="revision">改訂例</span> ' : ""}${title}</strong>${isAdded() ? added.lead(id, i) : ""}<b aria-hidden="true">${open ? "−" : "＋"}</b>
        </button>
        <div id="post-${i}" class="post-content" ${open ? "" : "hidden"}>${ext().article(id, i, body)}
          <a data-view data-article="${i}" data-field="${category}" href="${destination(id, "apply")}&field=${category}">${fields[category].name}の相談を申し込む →</a>
          ${related < 0 ? "" : `<button class="related" data-related="${related}">同じ分野の記事へ　${posts[related][2]} →</button>`}
        </div></article>`;
    });
    const categories = `<div class="categories" role="group" aria-label="分野で絞り込む">
        ${["すべて", ...fields.map((f) => f.name)].map((name, i) => `<button data-category="${i - 1}" aria-pressed="${filter.category === i - 1}">${name}</button>`).join("")}
      </div>`;
    const paths = `<section><h2>分野から相談を申し込む</h2>${ext().portalTools(id)}<div class="paths">${links.join("")}</div></section>`;
    let news = `<div class="posts">${articles.join("")}</div>`;
    if (id === "tree") {
      news = fields
        .map((f, i) =>
          filter.category !== -1 && filter.category !== i
            ? ""
            : `
        <section class="bough"><h3>${f.name}　<small>${f.team}</small></h3>
        <div class="twigs"><div class="paths">${links[i]}</div>
        <div class="posts">${articles.filter((_, j) => posts[j][1] === i).join("")}</div></div></section>`,
        )
        .join("");
    }
    if (id === "light") {
      news = `<div class="news-grid">${fields
        .map(
          (f, i) => `
        <section><h3>${f.name}</h3>
        ${[
          ["6月21〜30日", 21, 30],
          ["6月11〜20日", 11, 20],
        ]
          .map(([label, min, max]) => {
            const matches = articles
              .filter((_, j) => {
                const day = Number(posts[j][0].slice(3));
                return posts[j][1] === i && day >= min && day <= max;
              })
              .join("");
            return `<div class="news-cell"><small>${label}</small>${matches || "—"}</div>`;
          })
          .join("")}</section>`,
        )
        .join("")}</div>`;
    }
    let intro = "";
    if (id === "market") {
      const order = fields
        .map((_, i) => i)
        .sort(
          (a, b) =>
            Number(b === filter.category) - Number(a === filter.category),
        );
      news = `<div class="stalls">${order.map((i) => `<section class="stall-${i}"><div class="paths">${links[i]}</div>${filter.category === -1 || filter.category === i ? `<div class="posts">${articles.filter((_, j) => posts[j][1] === i).join("")}</div>` : ""}</section>`).join("")}</div>`;
    }
    if (id === "glass") {
      intro = secondStudies.meter(
        articles.filter(Boolean).length,
        posts.length,
        "表示中 / 全記事",
        fields[filter.category]?.name || "すべての分野",
      );
    }
    if (id === "alley") {
      const started = Object.values(draft).some(Boolean);
      intro = `<div class="route-bar"><strong>案内</strong> → ${fields[filter.category]?.name || "すべての分野"}${filter.openPost === null ? "" : ` → <button data-related="${filter.openPost}">${posts[filter.openPost][2]}</button>`}
      ${started ? `<a data-view data-resume href="${destination(id, "apply")}">${checking ? "確認画面に戻る" : "申請の続きへ"}（模擬） →</a>` : ""}</div>`;
    }
    const newsFirst = id === "peace" || id === "tide";
    const heading = newsFirst
      ? `<div class="news-heading"><h2>新着情報</h2>
         <button data-paths>相談の申請先へ <span aria-hidden="true">↓</span></button></div>`
      : `<h2>${id === "tree" ? "分野別の相談と新着情報" : "新着情報"}</h2>`;
    const updates = `<section>${heading}${categories}${id === "glass" ? intro : ""}${news}</section>`;
    let layout = `${id === "alley" ? intro : ""}
          ${id === "tree" || id === "market" ? updates : newsFirst ? updates + paths : paths + updates}`;
    if (theme.coast)
      layout = coastal.portal(id, { articles, paths, categories, heading });
    if (isAdded())
      layout = added.portal(id, { links, articles, categories, news, paths, updates, layout });
    return (
      banner("暮らしの案内", "分野別の相談申請と、地域の新着情報") +
      `<div class="work-area">
        <aside class="urgent"><strong>重要</strong><span>7月1日（水）は設備点検のため、本館の相談窓口は午後から開きます。</span>${id === "watch" ? "<button data-paths>相談先を確認 ↓</button>" : ""}</aside>
        <div class="portal-layout">${layout}</div>
      </div>`
    );
  }

  // 相談方法ごとに必要な項目だけを表示・検証・確認する。
  function extraField() {
    if (draft.way === "0") return "room";
    if (draft.way === "1") return "device";
    return null;
  }
  function formGroups(id) {
    if (id === "yuhi" && coast.reverse("apply")) return formGroups().reverse();
    if (id === "suisha")
      return [
        ["相談内容と時間", ["field", "time"]],
        ["方法・日付・人数", ["way", extraField(), "date", "people"].filter(Boolean)],
      ];
    if (id === "tide" || id === "koyomi")
      return [
        ["相談の予定", ["date", "time"]],
        [
          "相談内容と人数",
          ["field", "way", extraField(), "people"].filter(Boolean),
        ],
      ];
    return [
      ["相談内容", ["field", "way", extraField()].filter(Boolean)],
      ["日時と人数", ["date", "time", "people"]],
    ];
  }
  function error(name) {
    if (name === "slot")
      return draft.date && draft.time
        ? ""
        : "希望日と時間の交点を選んでください。";
    if (!draft[name])
      return name === "people"
        ? "人数を入力してください。"
        : labels[name] + "を選んでください。";
    if (name === "people" && !/^[1-5]$/.test(draft.people))
      return "1〜5の整数で入力してください。";
    return "";
  }
  function displayValue(name) {
    if (error(name)) return draft[name] ? "入力を確認" : "未選択";
    return name === "people" ? draft.people + "人" : options[name][draft[name]];
  }
  function optionText(name, opt, i) {
    if (theme.id === "auction") {
      if (name === "field") return secondStudies.letters[i] + "　" + opt;
      if (name === "time") return secondStudies.numbers[i] + "　" + opt;
    }
    return opt;
  }
  function input(name) {
    const issue = validated ? error(name) : "";
    const attrs = `id="request-${name}" name="${name}" required aria-invalid="${Boolean(issue)}" aria-describedby="err-${name}"`;
    const control =
      name === "people"
        ? `<input type="text" inputmode="numeric" autocomplete="off" ${attrs}>`
        : `<select ${attrs}><option value="">選んでください</option>${options[name].map((opt, i) => `<option value="${i}" ${draft[name] === String(i) ? "selected" : ""}>${optionText(name, opt, i)}</option>`).join("")}</select>`;
    return `<div class="form-row"><label for="request-${name}">${labels[name]}${name === "people" ? "（1〜5人）" : ""}</label>
      <div>${control}${theme.id === "hata" ? coastal.fieldFlag(name) : ""}<span class="invalid" id="err-${name}">${issue}</span></div></div>`;
  }
  function recap(id) {
    return `<dl class="receipt">${formGroups(id)
      .flatMap(([, names]) =>
        names.map(
          (name) => `
      <div><dt>${labels[name]}</dt><dd>${displayValue(name)}</dd>${id === "alley" ? `<button data-return-field="${name}" aria-label="${labels[name]}を修正">修正</button>` : ""}</div>`,
        ),
      )
      .join("")}</dl>`;
  }
  function appointmentGrid() {
    const value = `${draft.date}-${draft.time}`;
    return `<div class="lights" role="radiogroup" aria-label="希望日と希望時間" aria-describedby="err-slot">
      <strong>希望日</strong>${options.time.map((time) => `<strong>${time}</strong>`).join("")}
      ${options.date
        .map(
          (date, i) => `<div class="axis">${date}</div>
        ${options.time.map((time, j) => `<label><input type="radio" required name="slot" value="${i}-${j}" aria-label="${date} ${time}" aria-describedby="err-slot" ${value === `${i}-${j}` ? "checked" : ""}><span aria-hidden="true"></span></label>`).join("")}`,
        )
        .join("")}
      </div><span class="invalid" id="err-slot"></span>
      <p class="lit-choice" aria-live="polite">${appointmentText()}</p>`;
  }
  function appointmentText() {
    return [
      options.date[draft.date] || "希望日未選択",
      options.time[draft.time] || "時間未選択",
    ].join("　");
  }
  function formContent(id, names) {
    const custom = isAdded() && added.formContent(id, names);
    if (custom) return custom;
    if (id === "light" && names.includes("date"))
      return appointmentGrid() + input("people");
    if (id === "tree" && names.includes("field"))
      return `${input("field")}
      <div class="twigs"><p id="assigned" aria-live="polite">${assignment()}</p>
      ${input("way")}${extraField() ? `<div class="twigs">${input(extraField())}</div>` : ""}</div>`;
    if (id === "peace") {
      const intro = names.includes("field")
        ? "窓口での相談には希望会場、オンラインでの相談には使用する機器の選択が必要です。"
        : "ご希望の開始時刻を選び、一緒に相談する方を含めた人数を入力してください。";
      const help = {
        room: "当日お越しになる会場を選びます。",
        device: "相談に使う機器に合わせて接続方法をご案内します。",
      };
      return (
        `<p class="explain">${intro}</p>` +
        names
          .map(
            (name) =>
              (help[name] ? `<p class="explain">${help[name]}</p>` : "") +
              input(name),
          )
          .join("")
      );
    }
    return names.map(input).join("");
  }
  function assignment() {
    return fields[draft.field]
      ? "担当　" + fields[draft.field].team
      : "分野を選ぶと担当係が表示されます。";
  }
  function formGuide(id) {
    const names = formGroups(id).flatMap(([, items]) => items);
    if (theme.coast) return checking && id === "hata" ? "" : coastal.guidance(id, names);
    if (isAdded()) return added.application(id, names, checking);
    if (theme.exploration)
      return studies.application(
        id,
        names,
        checking,
        checking ? previous : confirmed,
        savedDrafts,
      );
    if (id === "alley") {
      const next = names.find((name) => error(name));
      return `<h2>申請の道しるべ</h2><p>項目を押すと入力欄に移動します。再読み込みで入力は消えます。</p>
        <nav aria-label="入力欄に移動">${names
          .map(
            (name, i) => `<button type="button" data-return-field="${name}">
        <span class="marker" ${name === next ? 'aria-current="step"' : ""}>${i + 1}</span>
        <span>${labels[name]}<small>${name === next ? (draft[name] ? "ここを修正" : "ここから入力") : displayValue(name)}</small></span></button>`,
          )
          .join("")}</nav>`;
    }
    if (id === "knot") {
      const side = (name, title, value) =>
        `<button type="button" data-return-field="${name}">${title}を変更<strong>${value}</strong></button>`;
      const method = extraField();
      return `<div class="binding">${side("field", "相談内容", displayValue("field") + "・" + displayValue("way"))}<span aria-hidden="true">結</span>
        ${side("date", "予定", appointmentText())}</div>
        <p>${method ? `${labels[method]}　${displayValue(method)}　／　${method === "room" ? "機器" : "会場"}の指定は不要です。` : "相談方法で会場・機器のどちらを指定するかが決まります。"}</p>`;
    }
    if (id === "market") {
      return `<div class="reference">${
        sourcePost
          ? `<h2>参照した案内 <small>${fields[sourcePost[1]].name}</small></h2>
      <strong>${sourcePost[0]}　${sourcePost[2]}</strong><p>${sourcePost[3]}</p>`
          : "参照した案内はありません。"
      }
      <p class="current-field">現在の申請分野 <strong>${displayValue("field")}</strong>${sourcePost && draft.field && Number(draft.field) !== sourcePost[1] ? "<small>案内とは別の分野を選択中</small>" : ""}</p></div>`;
    }
    if (id === "glass") {
      const missing = names.filter((n) => !draft[n]).length;
      const invalid = names.filter((n) => draft[n] && error(n)).length;
      return (
        secondStudies.meter(
          names.length - missing - invalid,
          names.length,
          "入力済み / 表示中の必須項目",
          `未入力 ${missing}件　<span class="${invalid ? "needs-check" : ""}">要確認 ${invalid}件</span>`,
        ) + (checking ? "" : recap(id))
      );
    }
    if (id === "auction") {
      return `<div class="stub"><b>照合符号</b><strong>${secondStudies.code(draft.field, draft.time)}</strong></div>
        <p>分野と開始時刻の組です。受付番号は発行されません。</p>${checking ? "" : recap(id)}`;
    }
    return "";
  }
  function application(id) {
    if (checking)
      return (
        banner(
          "申請内容の確認",
          "この試作は確認までです。申請内容は送信されません。",
        ) +
        `<div class="panel review"><h2 tabindex="-1">暮らしの相談申請</h2>${id === "alley" ? "" : formGuide(id)}${recap(id)}
        <button class="primary" data-edit>入力内容を修正する</button></div>`
      );
    const blocks = formGroups(id)
      .map(
        ([title, names], i) => coastal.group(id, title, names, `
      <fieldset><legend>${id === "blue" ? `<span>${i + 1}</span>${title}<small class="step-status"></small>` : title}</legend>
      ${formContent(id, names)}</fieldset>`),
      )
      .join("");
    return (
      banner(
        "暮らしの相談申請",
        "すべての項目が必須です。架空の内容でお試しください。",
      ) +
      `<form id="request" class="work-area" novalidate>
        ${secondStudy || theme.exploration || theme.coast || isAdded() ? '<div class="form-guide" aria-live="polite"></div>' : ""}
        <div class="form-blocks">${blocks}</div>
        <aside>${id === "horizon" ? '<h2>入力中の控え</h2><div id="draft-summary">' + recap() + "</div>" : ""}
          <p role="alert" class="invalid" id="error-count"></p>
          <button class="primary">入力内容を確認する →</button></aside>
      </form>`
    );
  }
  function updateFeedback(form, submitting = false) {
    const guide = form.querySelector(".form-guide");
    if (guide) guide.innerHTML = formGuide(theme.id);
    // 入力中の案内と同時に、値が入っている欄にも理由を表示する。
    const updateErrors =
      validated || theme.id === "glass" || theme.id === "watch";
    let count = 0;
    for (const step of form.querySelectorAll("fieldset")) {
      // 日時のラジオボタンは、同じ名前の選択肢全体を1項目として扱う。
      const issues = new Map();
      for (const item of step.elements) {
        if (item.hasAttribute("data-flag")) continue;
        if (!issues.has(item.name)) issues.set(item.name, error(item.name));
        if (updateErrors)
          item.setAttribute(
            "aria-invalid",
            Boolean((validated || draft[item.name]) && issues.get(item.name)),
          );
      }
      let remaining = 0;
      for (const [name, issue] of issues) {
        if (issue) remaining++;
        if (updateErrors)
          form.querySelector("#err-" + name).textContent =
            validated || draft[name] ? issue : "";
      }
      count += remaining;
      const status = step.querySelector(".step-status");
      if (status)
        status.textContent = remaining
          ? `${validated ? "要確認" : "残り"} ${remaining}項目`
          : "入力済み";
    }
    form.querySelector("#error-count").textContent =
      validated && count ? `${count}項目を確認してください。` : "";
    if (theme.id === "tsutsumi") coastal.feedback(form, validated, submitting);
    if (theme.id === "hata") coast.recount(form);
    if (isAdded()) added.feedback(form);
    return count === 0;
  }

  function statusBadge(index) {
    return `<span class="badge status-${index}"><b aria-hidden="true">${["○", "✓", "◷"][index]}</b>${statuses[index]}</span>`;
  }
  function caseCode(c) {
    return secondStudies.code(c.field, options.time.indexOf(c.time));
  }
  // 符号は複数の受付に対応する。検索条件を保つため、どのテーマでも完全一致で検索できる。
  function queryResults() {
    const query = filter.query.trim().normalize("NFKC").toLowerCase();
    if (/^[a-c]-0[1-3]$/.test(query))
      return cases.filter((c) => caseCode(c) === query.toUpperCase());
    return cases.filter((c) => {
      const f = fields[c.field];
      return [c.id, f.name, f.team, c.way].some((text) =>
        text.toLowerCase().includes(query),
      );
    });
  }
  function searchResults(matches = queryResults()) {
    return filter.officeField === -1
      ? matches
      : matches.filter((c) => c.field === filter.officeField);
  }
  function officeRow(c, id) {
    const field = fields[c.field];
    const active = filter.selected === c.id;
    const toggle = `<button class="secondary" data-case="${c.id}" aria-expanded="${active}" aria-controls="case-${c.id}" aria-label="${c.id} の詳細を${active ? "閉じる" : "開く"}">${active ? "閉じる −" : "詳細 ＋"}</button>`;
    const place = c.way === "窓口" ? services[c.field].room : "ビデオ相談";
    const summary =
      id === "relay"
        ? studies.handoff(c, place)
        : `<p><strong>${field.name}の相談</strong>　<span class="method">${c.way}・${c.time}開始</span></p>
      <p>${field.team} ／ ${place}</p>`;
    const detail = `<div id="case-${c.id}" class="case-detail" ${active ? "" : "hidden"}>
      ${summary}
      <label>状態を変更<select id="status-${c.id}">${statuses.map((label, i) => `<option value="${i}" ${i === (c.pendingStatus ?? c.status) ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <button class="primary" data-save="${c.id}">状態を反映</button>
    </div>`;
    if (id === "hata") return coastal.officeRow(c, statusBadge(c.status), toggle, detail);
    if (isAdded()) {
      const own = added.row(c, id, toggle, detail);
      if (own) return own;
    } else if (theme.exploration) return studies.row(c, id, toggle, detail);
    if (secondStudy) {
      const number = `<strong class="code">${c.id}</strong>`;
      const label = `${id === "auction" ? `<span class="case-id">受付番号 ${number}</span>` : number}<span class="received">受付 ${c.date}</span>`;
      const topic = `<strong>${field.name}</strong><small>${field.team}</small>`;
      const method = `<span class="method">${c.way}</span>`;
      const when = `<span class="slot-time">相談 ${c.time}</span>`;
      const actions = statusBadge(c.status) + toggle;
      let body;
      if (id === "knot") {
        const match = (key, content) => {
          const active =
            relation?.key === key && relation.value === String(c[key]);
          return `<button class="match" data-pair="${key}" data-value="${c[key]}" aria-pressed="${active}"><span>${content}</span>${active ? '<span class="unpair">解除</span>' : ""}</button>`;
        };
        body = `${label}${match("field", topic)}<span class="joint" aria-hidden="true"></span>${match("time", when)}${method}${actions}`;
      } else if (id === "market") body = `${label}${method}${when}${actions}`;
      else if (id === "glass")
        body = `<div class="case-head">${label}${statusBadge(c.status)}</div><div class="case-topic">${topic}</div><div class="case-foot">${method}${when}${toggle}</div>`;
      else
        body = `${id === "auction" ? `<strong class="tag">${caseCode(c)}</strong>` : ""}${label}<span class="case-topic">${topic}</span>${method}${when}${actions}`;
      return `<article class="slip"><div class="case-line">${body}</div>${detail}</article>`;
    }
    const team = `${field.team} <span class="method">${c.way}</span>`;
    if (id === "light")
      return `<article class="case-ticket">
      <div class="ticket-head"><strong class="code">${c.id}</strong>${statusBadge(c.status)}</div>
      <div class="ticket-foot"><span>${c.date}　${c.way}</span>${toggle}</div>${detail}</article>`;
    if (["tree", "peace", "tide"].includes(id)) {
      const assignment =
        id === "tree"
          ? c.way
          : `<span><strong>${field.name}</strong> ${team}</span>`;
      const startTime =
        id === "tide"
          ? `<span class="start-time">相談開始 ${c.time}</span>`
          : "";
      return `<article class="docket">
      <div class="docket-line">
        <span class="date-stamp">${id === "tide" ? "<small>受付</small>" : ""}${c.date}</span>
        <strong class="code">${c.id}</strong>
        <span class="assignment">${assignment}${startTime}</span>
        ${id === "peace" ? "" : statusBadge(c.status)}${toggle}
      </div>${detail}</article>`;
    }
    if (id === "hedge")
      return `<article class="panel">
      <div class="case-head"><span class="code">${c.id}</span><span>${c.date}</span>${statusBadge(c.status)}</div>
      <div class="case-summary"><div><h3>${field.name}</h3><p>${team}</p></div>${toggle}</div>
      ${detail}</article>`;
    return `<tbody><tr>
      <th scope="row" class="code">${c.id}</th><td>${c.date}</td>
      <td class="subject">${field.name}</td><td class="office">${team}</td>
      <td>${statusBadge(c.status)}</td><td>${toggle}</td></tr>
      <tr class="extra"><td colspan="6">${detail}</td></tr></tbody>`;
  }
  function caseList(id, visible, rows) {
    const entries = (items) => items.map((c) => officeRow(c, id)).join("");
    if (id === "hata") return entries(visible);
    if (id === "tsutsumi") return coastal.monthly(visible, group => caseTable(entries(group)));
    if (isAdded()) return added.office(id, visible, rows, entries);
    if (theme.exploration) return studies.office(id, visible, rows, entries);
    if (id === "alley") return `<div class="trail">${entries(visible)}</div>`;
    if (id === "glass") return `<div class="vessels">${entries(visible)}</div>`;
    if (id === "auction") return entries(visible);
    if (id === "knot") {
      const matches = (c) => String(c[relation.key]) === relation.value;
      const count = relation
        ? `${relation.label}で一致　このページ ${visible.filter(matches).length}件 ／ 絞り込み全体 ${rows.filter(matches).length}件`
        : "分野か相談時刻を押すと、同じ条件の受付を示します。";
      return `<div class="relations"><span role="status">${count}</span>${relation ? "<button data-unpair>強調を解除</button>" : ""}</div>${entries(visible)}`;
    }
    if (id === "market") {
      return fields
        .map((f, i) => {
          const group = visible.filter((c) => c.field === i);
          return group.length
            ? `<section class="market-group stall-${i}"><aside><h3>${f.name} <small>このページ ${group.length}件</small></h3>
        <p>${f.team} ｜ 関連案内</p>${relatedPosts(i, true)}</aside><div>${entries(group)}</div></section>`
            : "";
        })
        .join("");
    }
    if (id === "light") {
      // ページングの後に分類する。交点の全件数は検索・状態で絞った全ページから数える。
      return `<p class="key-note">分野 × 相談開始時刻　全件数は現在の検索・絞り込み条件に基づきます。</p>
        ${fields
          .map(
            (f, i) => `<section class="case-matrix">
          <h3>${f.name}　<small>${f.team}</small></h3>
          <div>${options.time
            .map((time) => {
              const matches = (c) => c.field === i && c.time === time;
              const here = visible.filter(matches);
              const all = rows.filter(matches);
              let content = entries(here);
              if (!here.length && all.length) {
                const page = Math.floor(rows.indexOf(all[0]) / pageSize);
                content = `<button class="cell-jump" data-jump="${page}" data-target="${all[0].id}" aria-label="${f.name} ${time}の案件を${page + 1}ページ目で見る">${page + 1}ページ目で見る →</button>`;
              }
              return `<section class="case-cell"><h4>${time} <small>このページ <b>${here.length}件</b>　全${all.length}件</small></h4>
            ${content || '<span class="unlit">該当なし</span>'}</section>`;
            })
            .join("")}</div></section>`,
          )
          .join("")}`;
    }
    if (id === "tree") {
      const branches = fields
        .map((f, i) => {
          const group = visible.filter((c) => c.field === i);
          return group.length
            ? `<section class="bough"><h3>${f.team}　<small>${f.name} ・ このページ ${group.length}件</small></h3><div class="twigs">${entries(group)}</div></section>`
            : "";
        })
        .join("");
      return `<div class="teams">${branches}</div>`;
    }
    if (id === "peace") {
      const policy = [
        "まず相談分野と担当係を照合します。",
        "対応を終えた案件です。必要に応じて記録を確認します。",
        "詳細で相談方法と開始時刻を確認し、対応を進めます。",
      ];
      return [0, 2, 1]
        .map((index) => {
          const group = visible.filter((c) => c.status === index);
          return group.length
            ? `<section class="policy"><h3>${statusBadge(index)}${policy[index]}</h3>${entries(group)}</section>`
            : "";
        })
        .join("");
    }
    if (id === "tide")
      return [...new Set(visible.map((c) => c.month))]
        .map(
          (month) => `
      <section class="month-log"><h3>${month}月の受付</h3>${entries(visible.filter((c) => c.month === month))}</section>`,
        )
        .join("");
    if (id === "hedge") return `<div class="cases">${entries(visible)}</div>`;
    return caseTable(entries(visible));
  }
  function caseTable(body) {
    return `<table><caption>相談申請の受付台帳</caption><thead><tr><th>受付番号</th><th>受付日</th><th>分野</th><th>担当・方法</th><th>状態</th><th>操作</th></tr></thead>${body}</table>`;
  }

  function officeSummary(id, rows, found) {
    if (theme.coast) return coastal.summary(id, rows);
    if (isAdded()) return added.summary(id, rows, found);
    if (id === "casebook") return studies.shelf();
    if (id === "alley") {
      const links = recentCases.map((c) => {
        const conditions = document.createElement("span");
        conditions.textContent = `${c.query.trim() || "検索なし"}${c.officeField === -1 ? "" : " ・ " + fields[c.officeField].name} ・ ${statuses[c.status] || "すべて"}`;
        return `<button data-revisit="${c.id}"><b>↶ ${c.id}</b>${conditions.outerHTML}</button>`;
      });
      return `<div class="recent"><strong>最近開いた案件</strong>${links.join("") || "直近3件の検索条件と案件に戻れます（模擬）。"}</div>`;
    }
    if (id === "glass")
      return secondStudies.meter(
        rows.length,
        cases.length,
        "一致件数 / 全件",
        `処理状態　${statuses[filter.status] || "すべて"}　・　検索${filter.query.trim() ? "あり" : "なし"}`,
      );
    return "";
  }
  function codeIndex(rows, report = false) {
    return `<div class="code-index">${fields
      .map(
        (f, i) => `<section><h3>${fieldStamp(i)}${f.name}</h3>
      ${options.time
        .map((time, j) => {
          const code = secondStudies.code(i, j);
          const group = rows.filter((c) => caseCode(c) === code);
          if (!report)
            return `<button data-code="${code}"><b>${code}</b> <span>${time}</span> ${group.length}件</button>`;
          const key = `<b>${code}</b>　${time}　${group.length}件`;
          return `<details><summary>${key}（完了 ${group.filter((c) => c.status === 1).length}件）</summary>
          ${group.map((c) => `<p><strong>${c.id}</strong>　${c.date}${statusBadge(c.status)}</p>`).join("")}</details>`;
        })
        .join("")}</section>`,
      )
      .join("")}</div>`;
  }
  function resultList(id) {
    const matches = queryResults();
    const found = searchResults(matches);
    const rows = found.filter(
      (c) => filter.status === -1 || c.status === filter.status,
    );
    if (id === "yuhi" && coast.reverse("office")) rows.reverse();
    const start = filter.page * pageSize;
    const visible = rows.slice(start, start + pageSize);
    const pages = Math.ceil(rows.length / pageSize);
    // レーンは全分野を比較し、状態別件数は選択中の分野に限る。
    const summary = officeSummary(id, rows, id === "hare" ? matches : found);
    const field = fields[filter.officeField];
    const fieldFilter = field && id !== "budo"
      ? `<button class="secondary" data-clear-field>分野「${field.name}」を解除</button>`
      : "";
    return `${fieldFilter}${summary}<div class="filters" role="group" aria-label="処理状態で絞り込む">
      ${["すべて", ...statuses]
        .map(
          (
            name,
            i,
          ) => `<button data-state="${i - 1}" aria-pressed="${filter.status === i - 1}">${name}
        <strong>${i === 0 ? found.length : found.filter((c) => c.status === i - 1).length}<small>件</small></strong></button>`,
        )
        .join("")}
      </div><section>
      <h2 tabindex="-1" id="found" aria-live="polite">${rows.length ? `${rows.length}件中 ${start + 1}〜${start + visible.length}件` : "該当する案件はありません"}</h2>
      ${rows.length || id === "light" ? caseList(id, visible, rows) : ""}
      ${
        pages > 1
          ? `<nav class="pager" aria-label="案件のページ">
        <button class="secondary" data-page="-1" ${filter.page === 0 ? "disabled" : ""}>← 前へ</button>
        <span>${filter.page + 1} / ${pages}</span>
        <button class="secondary" data-page="1" ${filter.page + 1 === pages ? "disabled" : ""}>次へ →</button>
      </nav>`
          : ""
      }</section>`;
  }
  function office(id) {
    return (
      banner("相談申請の受付", "2026年1〜6月　詳細で状態を変更できます。") +
      `<div class="work-area">
        ${isAdded() ? added.officeTools(id) : ""}
        ${id === "auction" ? `<details class="lookup-index"><summary>符号で検索　分野 × 相談開始時刻</summary><p>全96件の内訳です。符号を選ぶと検索条件を置き換え、全状態を表示します。</p>${codeIndex(cases)}</details>` : ""}
        <div class="search-case">
        <label for="case-search">案件検索</label>
        <input type="search" id="case-search" placeholder="${id === "auction" ? "符号・受付番号・分野・担当・方法" : "受付番号・分野・担当・方法"}" autocomplete="off">
        <button class="secondary" data-reset>全条件をクリア</button></div>
        <p id="saved" role="status">${message}</p>
        <div class="results">${resultList(id)}</div>
      </div>`
    );
  }

  function stats(rows) {
    const counts = statuses.map(
      (_, i) => rows.filter((c) => c.status === i).length,
    );
    return {
      total: rows.length,
      counts,
      rate: Math.round((counts[1] * 100) / rows.length),
    };
  }
  function trend(rows) {
    const axis = months.slice(-filter.period);
    if (theme.id === "yuhi" && coast.reverse("dashboard")) axis.reverse();
    const series = axis
      .map((m) => stats(rows.filter((c) => c.month === m)));
    const max = Math.max(...series.map((s) => s.total));
    return `<section class="trend"><h2>月別の受付と完了</h2>
      <p class="legend"><span>受付</span><span>完了</span>（件）</p>
      <div class="plot">${series
        .map(
          (
            s,
            i,
          ) => `<div class="column" role="img" aria-label="${axis[i]}月、受付${s.total}件、完了${s.counts[1]}件">
        <div class="pair">${[s.total, s.counts[1]].map((n) => `<div style="--measure:${(n / max) * 100}%"><span>${n}</span></div>`).join("")}</div>
        <strong>${axis[i]}月</strong></div>`,
        )
        .join("")}
      </div></section>`;
  }
  function breakdown(totals, id) {
    const [pending, done] = totals.counts;
    const first = (pending / totals.total) * 100;
    const second = ((pending + done) / totals.total) * 100;
    const ring =
      id === "hedge"
        ? `<div class="ring" aria-hidden="true" style="--first:${first}%;--second:${second}%"><b>${totals.total}件</b></div>`
        : "";
    return `<section class="breakdown"><h2>処理状態の内訳</h2>${ring}
      ${statuses
        .map(
          (s, i) => `<div class="part">${statusBadge(i)}
        <span class="track"><i style="width:${(totals.counts[i] / totals.total) * 100}%"></i></span>
        <strong>${totals.counts[i]}件</strong></div>`,
        )
        .join("")}</section>`;
  }
  function monthGrid(rows) {
    const period = months.slice(-filter.period);
    const counts = fields.map((_, i) =>
      period.map(
        (m) => rows.filter((c) => c.month === m && c.field === i).length,
      ),
    );
    const max = Math.max(...counts.flat());
    return `<section class="heat"><h2>分野と受付月</h2>
      <p>明るいほど受付件数が多い月です（期間内の最大 ${max}件）。</p>
      <div style="--months:${period.length}"><strong>分野</strong>${period.map((m) => `<strong>${m}月</strong>`).join("")}
        ${fields.map((f, i) => `<strong>${f.name}</strong>${counts[i].map((n, j) => `<span style="--heat:${n / max}" role="img" aria-label="${f.name} ${period[j]}月 ${n}件">${n}</span>`).join("")}`).join("")}
      </div></section>`;
  }
  function reportNotes(id, rows, total) {
    if (isAdded()) return added.report(id, rows, total);
    if (theme.exploration) return studies.report(id, rows, total);
    if (id === "alley")
      return `<nav class="route-bar" aria-label="集計の道しるべ">
      <strong>${7 - filter.period}〜6月の受付</strong>
      ${["月別の推移", "状態の内訳", "分野別の比較"].map((text, i) => `<button data-section="${["trend", "breakdown", "comparison"][i]}">${text} ↓</button>`).join("")}</nav>`;
    if (id === "knot") {
      const group = rows.filter((c) => c.field === pairedField);
      return `<section class="paired-report"><h2>同じ分野の相談方法を比較</h2>
        <div class="categories" role="group" aria-label="比較する分野">${fields.map((f, i) => `<button data-paired-field="${i}" aria-pressed="${pairedField === i}">${f.name}</button>`).join("")}</div>
        <div class="binding">${ways
          .map((way) => {
            const items = group.filter((c) => c.way === way);
            return `<div>${way}<strong>受付 ${items.length}件　完了 ${items.filter((c) => c.status === 1).length}件</strong></div>`;
          })
          .join(`<span aria-hidden="true">結</span>`)}</div></section>`;
    }
    if (id === "market")
      return `<section class="field-news"><h2>分野別の受付と関連案内</h2><p>分野ごとの受付件数です。記事経由の件数は記録していません。</p>
      <div class="stalls">${fields.map((f, i) => `<section class="stall-${i}"><h3>${f.name}　${rows.filter((c) => c.field === i).length}件</h3>${relatedPosts(i)}</section>`).join("")}</div></section>`;
    if (id === "glass")
      return `<div class="progress-summary" role="status">${secondStudies.meter(total.counts[1], total.total, `${7 - filter.period}〜6月の完了数 / 受付件数`, `未完了の内訳　未処理 ${total.counts[0]}件 ・ 対応中 ${total.counts[2]}件`)}</div>`;
    if (id === "auction")
      return `<section class="field-news"><h2>符号別の受付と処理結果</h2><p>分野と開始時刻の組を開くと、集計期間内の受付番号・受付日・状態を照合できます。</p>${codeIndex(rows, true)}</section>`;
    if (id === "light") return monthGrid(rows);
    if (id === "tree")
      return `<section class="bough"><h2>全受付 ${total.total}件の内訳</h2>
      <div class="twigs">${fields
        .map((f, i) => {
          const group = stats(rows.filter((c) => c.field === i));
          return `<div class="share"><strong>${f.name}　${f.team}</strong><span class="track"><i style="width:${(group.total / total.total) * 100}%"></i></span>
          <b>${group.total}件</b><span>完了率 ${group.rate}%</span></div>`;
        })
        .join("")}</div></section>`;
    if (id === "peace")
      return `<p class="explain">期間中に受け付けた${total.total}件のうち、${total.counts[1]}件が完了しています。完了率はこの割合を四捨五入した値です。未完了には未処理の${total.counts[0]}件と対応中の${total.counts[2]}件を含みます。</p>`;
    if (id === "tide")
      return '<p class="key-note">受付月ごとの推移です。完了は、その月に受け付けた相談のうち、現在までに対応を終えた件数です。</p>';
    return "";
  }
  function dashboard(id) {
    const rows = cases.filter((c) => c.month > 6 - filter.period);
    const total = stats(rows);
    const metrics = [
      ["受付件数", total.total, "件"],
      ["処理完了", total.counts[1], "件"],
      ["未完了", total.total - total.counts[1], "件"],
      ["完了率", total.rate, "%"],
    ];
    return (
      banner(
        "相談受付の集計",
        `2026年${7 - filter.period}〜6月の受付分　／　庁内業務での変更を反映`,
      ) +
      `
      <div class="work-area report">${dashboardBody(id, rows, total, metrics)}</div>`
    );
  }
  function dashboardBody(id, rows, total, metrics) {
    const parts = {
      period: `<div class="period"><h2>処理状況</h2><div class="categories" role="group" aria-label="集計期間">
          ${[3, 6].map((n) => `<button data-period="${n}" aria-pressed="${filter.period === n}">${7 - n}〜6月</button>`).join("")}</div></div>`,
      metrics: `<dl class="metrics">${metrics.map(([name, n, unit]) => `<div><dt>${name}</dt><dd>${n}<small>${unit}</small></dd></div>`).join("")}</dl>`,
      notes: reportNotes(id, rows, total),
      graphs: `<div class="graphs">${trend(rows)}${breakdown(total, id)}</div>`,
      comparison: `<section class="comparison"><h2>分野別の比較</h2>
          <table><caption>分野別の受付件数と完了率</caption>
          <thead><tr>${["分野", "受付", "未処理", "対応中", "完了", "完了率"].map((name) => `<th scope="col">${name}</th>`).join("")}</tr></thead>
          <tbody>${fields
            .map((f, i) => {
              const s = stats(rows.filter((c) => c.field === i));
              return `<tr><th scope="row">${f.name}</th><td data-title="受付">${s.total}</td><td data-title="未処理">${s.counts[0]}</td><td data-title="対応中">${s.counts[2]}</td><td data-title="完了">${s.counts[1]}</td><td data-title="完了率">${s.rate}%</td></tr>`;
            })
            .join("")}</tbody></table>
        </section>`,
    };
    if (theme.coast) return coastal.dashboard(id, rows, total, parts);
    return isAdded()
      ? added.dashboard(id, parts)
      : Object.values(parts).join("");
  }

  function resume(root) {
    if (checking) return root.querySelector(".review h2").focus();
    const next = formGroups("alley")
      .flatMap(([, names]) => names)
      .find((name) => error(name));
    root.querySelector(next ? "#request-" + next : "#request .primary").focus();
  }

  function bindForm(root, id, refresh) {
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button?.dataset.method) {
        draft.way = button.dataset.method;
        refresh('[data-method][aria-pressed="true"]');
        return;
      }
      if (button?.dataset.draft) {
        switchDraft(button.dataset.draft, button.dataset.saved);
        refresh('[data-draft][aria-pressed="true"]');
        return;
      }
      const jump = event.target.closest("[data-return-field]");
      if (!jump) return;
      const selector = "#request-" + jump.dataset.returnField;
      if (checking) {
        checking = false;
        refresh(selector);
      }
      const target = screenRoot.querySelector(selector);
      target.focus();
      target.scrollIntoView({ block: "center" });
    });
    const form = root.querySelector("#request");
    if (!form) {
      root.querySelector("[data-edit]").onclick = () => {
        checking = false;
        refresh(
          id === "tide" || id === "koyomi" ? "#request-date" : "#request-field",
        );
      };
      return;
    }
    form.elements.people.value = draft.people;
    updateFeedback(form);
    form.oninput = (event) => {
      const control = event.target;
      if (control.hasAttribute("data-flag")) return;
      if (id === "casebook" && control.name === "field") {
        switchDraft(control.value);
        refresh("#request-field");
        return;
      }
      if (control.name === "slot") {
        [draft.date, draft.time] = control.value.split("-");
        form.querySelector(".lit-choice").textContent = appointmentText();
      } else draft[control.name] = control.value.normalize("NFKC").trim();
      if (id === "hata") {
        const mark = form.querySelector(`[data-flag="field${control.name}"]`);
        mark.checked = false;
        coast.invalidate(mark.dataset.flag);
        mark.dataset.version = displayValue(control.name);
        if (control.name === "way") {
          coast.invalidate("fielddevice");
          coast.invalidate("fieldroom");
        }
      }
      if (id === "tree" && control.name === "field")
        form.querySelector("#assigned").textContent = assignment();
      if (control.name === "way") {
        refresh("#request-way");
        return;
      }
      updateFeedback(form);
      if (id === "horizon")
        root.querySelector("#draft-summary").innerHTML = recap();
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      validated = true;
      if (!updateFeedback(form, true)) {
        const priority =
          id === "watch" && form.querySelector("[data-return-field]");
        if (priority) form.elements[priority.dataset.returnField].focus();
        else form.querySelector('[aria-invalid="true"]').focus();
        return;
      }
      previous = confirmed;
      confirmed = studies.snapshot(
        formGroups(id).flatMap(([, names]) => names),
      );
      checking = true;
      validated = false;
      refresh(".review h2");
    };
  }

  function bindOffice(root, id) {
    const search = root.querySelector("#case-search");
    const list = root.querySelector(".results");
    search.value = filter.query;
    function update(focus, notification = "") {
      message = notification;
      root.querySelector("#saved").textContent = message;
      if (id === "market") rememberNotices(list);
      list.innerHTML = resultList(id);
      if (id === "hata") coast.recount(list);
      if (focus) list.querySelector(focus).focus();
    }
    function clearPage() {
      relation = null;
      filter.page = 0;
      filter.selected = null;
    }
    search.oninput = () => {
      filter.query = search.value;
      clearPage();
      update();
    };
    root.querySelector("[data-reset]").onclick = () => {
      filter.officeField = -1;
      filter.status = -1;
      search.value = "";
      search.oninput();
      search.focus();
    };
    list.onchange = (event) => {
      if (event.target.hasAttribute("data-flag")) return;
      const current = cases.find((c) => c.id === filter.selected);
      current.pendingStatus = Number(event.target.value);
      if (id === "casebook")
        list.querySelector(".shelf").outerHTML = studies.shelf();
    };
    const index = root.querySelector(".lookup-index");
    if (index)
      index.onclick = (event) => {
        const button = event.target.closest("[data-code]");
        if (!button) return;
        filter.status = -1;
        filter.officeField = -1;
        search.value = button.dataset.code;
        search.oninput();
        index.open = false;
        list.querySelector("#found").focus();
      };
    list.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const data = button.dataset;
      if (data.order === "office") {
        if (button.getAttribute("aria-pressed") === "true") return;
        coast.turn("office");
        clearPage();
        update('[data-order][aria-pressed="true"]');
      } else if (data.keep) {
        const c = cases.find((row) => row.id === data.keep);
        if (studies.working.has(c)) studies.working.delete(c);
        else studies.working.add(c);
        update(`[data-keep="${c.id}"]`);
      } else if (data.work) {
        const c = cases.find((row) => row.id === data.work);
        let rows = searchResults().filter(
          (row) => filter.status === -1 || row.status === filter.status,
        );
        const clear = !rows.includes(c);
        if (clear) {
          filter.query = search.value = "";
          filter.status = -1;
          filter.officeField = -1;
          rows = cases;
        }
        relation = null;
        filter.page = Math.floor(rows.indexOf(c) / pageSize);
        filter.selected = c.id;
        update(
          `[data-case="${c.id}"]`,
          clear ? "対象の案件を開くため検索と絞り込みを解除しました。" : "",
        );
        list
          .querySelector(`[data-case="${c.id}"]`)
          .scrollIntoView({ block: "center" });
      } else if (data.revisit) {
        relation = null;
        const saved = recentCases.find((c) => c.id === data.revisit);
        filter.query = search.value = saved.query;
        filter.officeField = saved.officeField;
        filter.status = saved.status;
        const target = cases.find((c) => c.id === saved.id);
        const changed = filter.status !== -1 && filter.status !== target.status;
        if (changed) filter.status = -1;
        const rows = searchResults().filter(
          (c) => filter.status === -1 || filter.status === c.status,
        );
        filter.page = Math.floor(rows.indexOf(target) / pageSize);
        filter.selected = target.id;
        update(
          `[data-case="${target.id}"]`,
          changed
            ? "案件の状態が変わったため、状態の絞り込みを解除しました。"
            : "開いたときの検索条件に戻りました。",
        );
      } else if (button.hasAttribute("data-unpair")) {
        relation = null;
        update("#found");
      } else if (data.pair) {
        relation =
          button.getAttribute("aria-pressed") === "true"
            ? null
            : {
                key: data.pair,
                value: data.value,
                label:
                  data.pair === "field" ? fields[data.value].name : data.value,
              };
        const ref = button.closest(".slip").querySelector("[data-case]")
          .dataset.case;
        update(`.slip:has([data-case="${ref}"]) [data-pair="${data.pair}"]`);
      } else if (button.hasAttribute("data-clear-field")) {
        filter.officeField = -1;
        clearPage();
        update("#found");
      } else if (data.state) {
        filter.status = Number(data.state);
        clearPage();
        update('[data-state][aria-pressed="true"]');
      } else if (data.page || data.jump) {
        filter.page = data.jump
          ? Number(data.jump)
          : filter.page + Number(data.page);
        filter.selected = null;
        const target = data.target ? `[data-case="${data.target}"]` : "#found";
        update(target);
        list
          .querySelector(target)
          .scrollIntoView({ block: data.target ? "center" : "start" });
      } else if (data.case) {
        filter.selected = filter.selected === data.case ? null : data.case;
        if (id === "alley" && filter.selected) {
          const i = recentCases.findIndex((c) => c.id === data.case);
          if (i !== -1) recentCases.splice(i, 1);
          recentCases.unshift({
            id: data.case,
            query: filter.query,
            officeField: filter.officeField,
            status: filter.status,
          });
          recentCases.splice(3);
        }
        update(`[data-case="${data.case}"]`);
      } else if (data.save) {
        const c = cases.find((c) => c.id === data.save);
        const next = Number(list.querySelector("#status-" + c.id).value);
        applyStatus(c, next);
        const removed = filter.status !== -1 && filter.status !== c.status;
        if (removed) {
          filter.selected = null;
          const remaining = searchResults().filter(
            (row) => row.status === filter.status,
          ).length;
          filter.page = Math.min(
            filter.page,
            Math.max(0, Math.ceil(remaining / pageSize) - 1),
          );
        }
        update(
          removed ? "#found" : `[data-case="${c.id}"]`,
          `${c.id}${id === "auction" ? "（符号 " + caseCode(c) + "）" : ""} を「${statuses[c.status]}」に設定しました。${removed ? "絞り込みの対象から外れました。" : ""}`,
        );
      }
    };
  }

  const screens = { portal, apply: application, office, dashboard };
  function render(screen, view, id) {
    rememberNotices(screen);
    screen.innerHTML = `<div class="practical ${view}" ${isAdded() ? added.attrs(id) : ""}>${screens[view](id)}</div>`;
    const root = screen.firstElementChild;
    if (id === "lens") mountLenses();
    function refresh(selector) {
      render(screen, view, id);
      const target = screen.querySelector(selector);
      const packet = target.closest(".packet");
      if (packet) packet.open = true;
      target.focus();
    }
    if (view === "dashboard" && id === "alley") {
      for (const section of root.querySelectorAll(
        ".trend,.breakdown,.comparison",
      )) {
        section.querySelector("h2").tabIndex = -1;
        section.insertAdjacentHTML(
          "beforeend",
          '<button data-section="period">↑ 集計期間に戻る</button>',
        );
      }
    }
    if (view === "dashboard" && id === "watch")
      root.querySelector(".comparison h2").tabIndex = -1;
    if (theme.coast) coast.bind(root);
    if (view === "apply") bindForm(root, id, refresh);
    if (view === "office") bindOffice(root, id);
    root.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const data = button.dataset;
      if (data.order && view !== "office") {
        if (button.getAttribute("aria-pressed") === "true") return;
        coast.turn(data.order);
        refresh('[data-order][aria-pressed="true"]');
        return;
      }
      if (theme.exploration && studies.handle(data, refresh, view)) return;
      if (isAdded() && added.handle(data, refresh, view, id)) return;
      if (button.hasAttribute("data-paths")) {
        const paths = root.querySelector(".paths");
        paths.querySelector("a").focus({ preventScroll: true });
        paths.parentElement.scrollIntoView({ block: "start" });
      } else if (data.category) {
        filter.category = Number(data.category);
        filter.openPost = null;
        refresh('[data-category][aria-pressed="true"]');
      } else if (data.related) {
        filter.openPost = Number(data.related);
        refresh(`[data-post="${data.related}"]`);
        screen
          .querySelector(`[data-post="${data.related}"]`)
          .scrollIntoView({ block: "center" });
      } else if (data.post) {
        const i = Number(data.post);
        filter.openPost = filter.openPost === i ? null : i;
        refresh(`[data-post="${i}"]`);
      } else if (data.section) {
        const target = root.querySelector(
          data.section === "period"
            ? '[data-period][aria-pressed="true"]'
            : `.${data.section} h2`,
        );
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      } else if (data.pairedField) {
        pairedField = Number(data.pairedField);
        refresh('[data-paired-field][aria-pressed="true"]');
      } else if (data.period) {
        filter.period = Number(data.period);
        refresh('[data-period][aria-pressed="true"]');
      }
    };
  }
  function applyStatus(c, next) {
    if (next !== c.status) {
      c.previousStatus = c.status;
      coast.invalidate("case"+c.id);
      coast.invalidate("month"+c.month);
    }
    c.status = next;
    delete c.pendingStatus;
  }

  // 比較ペインごとに新しい文書の初回だけ設定。通常のテーマ切替では実行しない。
  function startScenario(id) {
    if (id === "article") {
      filter.category = posts[0][1];
      filter.openPost = 0;
    } else if (id === "category") filter.category = 1;
    else if (["error", "review", "revision"].includes(id)) {
      startApplication("2", 0);
      Object.assign(draft, { date: "0", time: "2", people: "2" });
      if (id === "error") {
        Object.assign(draft, { way: "1", people: "6" });
        validated = true;
        return;
      }
      Object.assign(draft, { way: "0", room: "0" });
      confirmed = studies.snapshot(formGroups().flatMap(([, names]) => names));
      checking = id === "review";
      if (!checking)
        Object.assign(draft, { field: "1", way: "1", device: "1" });
    } else if (id === "search") filter.query = ways[1];
    else if (id === "pending") {
      filter.status = 0;
      filter.selected = "S-6019";
    } else if (id === "quarter" || id === "updated") {
      filter.period = 3;
      if (id === "updated")
        applyStatus(
          cases.find((c) => c.id === "S-6019"),
          1,
        );
    }
  }

  const initial = new URLSearchParams(location.search);
  const scenario =
    window !== window.top &&
    scenarios.find(
      (s) => s.id === initial.get("scene") && s.view === initial.get("view"),
    );
  if (scenario) startScenario(scenario.id);
  else if (
    initial.get("view") === "apply" &&
    /^[0-2]$/.test(initial.get("field"))
  )
    startApplication(initial.get("field"));
  return {
    views,
    symbols,
    render,
    startApplication,
    resume,
    scenario,
  };
})();
