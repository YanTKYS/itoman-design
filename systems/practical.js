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
  const observations = {
    blue: {
      portal:
        "相談への入口と新着を分け、青い見出しで行き先を示します。狭い画面では申請への入口が先に並びます。",
      apply:
        "番号で入力の順序を示し、見出しの右に残りの項目数を表示します。相談方法に応じて会場か機器も数に含めます。",
      office:
        "青い索引で現在の絞り込みを保ちながら、行の直下で状態を変えられます。狭い画面では索引を表の上に移します。",
      dashboard:
        "上段の主要指標から月別推移、分野別の明細へと読み進めます。件数の変化は隣り合う棒の高さで比べられます。",
    },
    hedge: {
      portal:
        "分野ごとの入口と記事を独立した面に分けました。記事数が増えるときは分野で絞ると目的の情報に近づけます。",
      apply:
        "用件をひとまとまり、日時と人数をもうひとまとまりに。入力項目が増えても、同じ枠内で相談方法と追加条件を確認できます。",
      office:
        "受付票の上段に番号・日付・状態をそろえ、下段に分野と担当・方法をまとめました。検索と絞り込みで比較する票を減らせます。",
      dashboard:
        "指標ごとに面を分け、内訳の全体感は円で、正確な件数は隣の数字で読めます。分野同士の比較には下の表を使います。",
    },
    horizon: {
      portal:
        "日付と分野をそろえ、新着を縦にたどれるようにしました。狭い画面では見出しを次の行に分けます。",
      apply:
        "入力欄と控えを照合できます。狭い画面では控えが下に回るため、確認ボタンを控えの直後に置きました。",
      office:
        "番号と担当を同じ位置で追える台帳です。狭い画面では列を折り返し、受付番号と状態を一行目に残します。",
      dashboard:
        "分野別の表を先に置き、月別の棒も左端をそろえました。狭い画面でも同じ指標の数字が縦に並び、分野間を比較できます。",
    },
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
  function startApplication(value) {
    draft.field = value;
    checking = false;
    validated = false;
  }

  function portal(id) {
    const links = fields
      .map(
        (f, i) => `
      <a data-view data-field="${i}" href="${destination(id, "apply")}&field=${i}">
        ${icon(f.icon)}<span><strong>${f.name}</strong><small>${f.hint}</small></span><b aria-hidden="true">→</b>
      </a>`,
      )
      .join("");
    const list = posts
      .map(([date, category, title, body], i) => {
        if (filter.category !== -1 && filter.category !== category) return "";
        const open = filter.openPost === i;
        return `<article>
        <button class="post-title" data-post="${i}" aria-expanded="${open}" aria-controls="post-${i}">
          <time datetime="2026-${date.replace(".", "-")}">${date}</time>
          <small>${fields[category].name}</small><strong>${title}</strong><b aria-hidden="true">${open ? "−" : "＋"}</b>
        </button>
        <div id="post-${i}" class="post-content" ${open ? "" : "hidden"}><p>${body}</p>
          <a data-view data-field="${category}" href="${destination(id, "apply")}&field=${category}">${fields[category].name}の相談を申し込む →</a>
        </div></article>`;
      })
      .join("");
    return (
      banner("暮らしの案内", "分野別の相談申請と、地域の新着情報") +
      `
      <div class="work-area">
        <aside class="urgent"><strong>重要</strong><span>7月1日（水）は設備点検のため、本館の相談窓口は午後から開きます。</span></aside>
        <div class="portal-layout">
          <section><h2>分野から相談を申し込む</h2><div class="paths">${links}</div></section>
          <section><h2>新着情報</h2><div class="categories" role="group" aria-label="分野で絞り込む">
            ${["すべて", ...fields.map((f) => f.name)].map((name, i) => `<button data-category="${i - 1}" aria-pressed="${filter.category === i - 1}">${name}</button>`).join("")}
          </div><div class="posts">${list}</div></section>
        </div>
      </div>`
    );
  }

  // 相談方法ごとに必要な項目だけを表示・検証・確認する。
  function extraField() {
    if (draft.way === "0") return "room";
    if (draft.way === "1") return "device";
    return null;
  }
  function formGroups() {
    return [
      ["相談内容", ["field", "way", extraField()].filter(Boolean)],
      ["日時と人数", ["date", "time", "people"]],
    ];
  }
  function error(name) {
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
  function input(name) {
    const issue = validated ? error(name) : "";
    const attrs = `id="request-${name}" name="${name}" required aria-invalid="${Boolean(issue)}" aria-describedby="err-${name}"`;
    const control =
      name === "people"
        ? `<input type="text" inputmode="numeric" autocomplete="off" ${attrs}>`
        : `<select ${attrs}><option value="">選んでください</option>${options[name].map((opt, i) => `<option value="${i}" ${draft[name] === String(i) ? "selected" : ""}>${opt}</option>`).join("")}</select>`;
    return `<div class="form-row"><label for="request-${name}">${labels[name]}${name === "people" ? "（1〜5人）" : ""}</label>
      <div>${control}<span class="invalid" id="err-${name}">${issue}</span></div></div>`;
  }
  function recap() {
    return `<dl class="receipt">${formGroups()
      .flatMap(([, names]) =>
        names.map(
          (name) => `
      <div><dt>${labels[name]}</dt><dd>${displayValue(name)}</dd></div>`,
        ),
      )
      .join("")}</dl>`;
  }
  function application(id) {
    if (checking)
      return (
        banner(
          "申請内容の確認",
          "この試作は確認までです。申請内容は送信されません。",
        ) +
        `<div class="panel review"><h2 tabindex="-1">暮らしの相談申請</h2>${recap()}
        <button class="primary" data-edit>入力内容を修正する</button></div>`
      );
    const blocks = formGroups()
      .map(
        ([title, names], i) => `
      <fieldset><legend>${id === "blue" ? `<span>${i + 1}</span>${title}<small class="step-status"></small>` : title}</legend>
      ${names.map(input).join("")}</fieldset>`,
      )
      .join("");
    return (
      banner(
        "暮らしの相談申請",
        "すべての項目が必須です。架空の内容でお試しください。",
      ) +
      `<form id="request" class="work-area" novalidate>
        <div class="form-blocks">${blocks}</div>
        <aside>${id === "horizon" ? '<h2>入力中の控え</h2><div id="draft-summary">' + recap() + "</div>" : ""}
          <p role="alert" class="invalid" id="error-count"></p>
          <button class="primary">入力内容を確認する →</button></aside>
      </form>`
    );
  }
  function updateFeedback(form) {
    let count = 0;
    for (const step of form.querySelectorAll("fieldset")) {
      let remaining = 0;
      for (const item of step.elements) {
        const issue = error(item.name);
        if (issue) remaining++;
        if (validated) {
          item.setAttribute("aria-invalid", Boolean(issue));
          form.querySelector("#err-" + item.name).textContent = issue;
        }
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
    return count === 0;
  }

  function statusBadge(index) {
    return `<span class="badge status-${index}"><b aria-hidden="true">${["○", "✓", "◷"][index]}</b>${statuses[index]}</span>`;
  }
  function searchResults() {
    const query = filter.query.trim().normalize("NFKC").toLowerCase();
    return cases.filter((c) => {
      const f = fields[c.field];
      return [c.id, f.name, f.team, c.way].some((text) =>
        text.toLowerCase().includes(query),
      );
    });
  }
  function officeRow(c, id) {
    const field = fields[c.field];
    const active = filter.selected === c.id;
    const toggle = `<button class="secondary" data-case="${c.id}" aria-expanded="${active}" aria-controls="case-${c.id}" aria-label="${c.id} の詳細を${active ? "閉じる" : "開く"}">${active ? "閉じる −" : "詳細 ＋"}</button>`;
    const detail = `<div id="case-${c.id}" class="case-detail" ${active ? "" : "hidden"}>
      <p><strong>${field.name}の相談</strong>　<span class="method">${c.way}・${c.time}開始</span></p>
      <p>${field.team} ／ ${c.way === "窓口" ? services[c.field].room : "ビデオ相談"}</p>
      <label>状態を変更<select id="status-${c.id}">${statuses.map((label, i) => `<option value="${i}" ${i === (c.pendingStatus ?? c.status) ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <button class="primary" data-save="${c.id}">状態を反映</button>
    </div>`;
    const team = `${field.team} <span class="method">${c.way}</span>`;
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
  function resultList(id) {
    const found = searchResults();
    const rows = found.filter(
      (c) => filter.status === -1 || c.status === filter.status,
    );
    const start = filter.page * pageSize;
    const visible = rows.slice(start, start + pageSize);
    const items = visible.map((c) => officeRow(c, id)).join("");
    const pages = Math.ceil(rows.length / pageSize);
    return `<div class="filters" role="group" aria-label="処理状態で絞り込む">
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
      ${
        !rows.length
          ? ""
          : id === "hedge"
            ? `<div class="cases">${items}</div>`
            : `<table><caption>相談申請の受付台帳</caption><thead><tr><th>受付番号</th><th>受付日</th><th>分野</th><th>担当・方法</th><th>状態</th><th>操作</th></tr></thead>${items}</table>`
      }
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
      `<div class="work-area"><div class="search-case">
        <label for="case-search">案件検索</label>
        <input type="search" id="case-search" placeholder="受付番号・分野・担当・方法" autocomplete="off">
        <button class="secondary" data-reset>条件をクリア</button></div>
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
    const series = months
      .slice(-filter.period)
      .map((m) => stats(rows.filter((c) => c.month === m)));
    const max = Math.max(...series.map((s) => s.total));
    return `<section class="trend"><h2>月別の受付と完了</h2>
      <p class="legend"><span>受付</span><span>完了</span>（件）</p>
      <div class="plot">${series
        .map(
          (
            s,
            i,
          ) => `<div class="column" role="img" aria-label="${7 - filter.period + i}月、受付${s.total}件、完了${s.counts[1]}件">
        <div class="pair">${[s.total, s.counts[1]].map((n) => `<div style="--measure:${(n / max) * 100}%"><span>${n}</span></div>`).join("")}</div>
        <strong>${7 - filter.period + i}月</strong></div>`,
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
      <div class="work-area report">
        <div class="period"><h2>処理状況</h2><div class="categories" role="group" aria-label="集計期間">
          ${[3, 6].map((n) => `<button data-period="${n}" aria-pressed="${filter.period === n}">${7 - n}〜6月</button>`).join("")}</div></div>
        <dl class="metrics">${metrics.map(([name, n, unit]) => `<div><dt>${name}</dt><dd>${n}<small>${unit}</small></dd></div>`).join("")}</dl>
        <div class="graphs">${trend(rows)}${breakdown(total, id)}</div>
        <section class="comparison"><h2>分野別の比較</h2>
          <table><caption>分野別の受付件数と完了率</caption>
          <thead><tr>${["分野", "受付", "未処理", "対応中", "完了", "完了率"].map((name) => `<th scope="col">${name}</th>`).join("")}</tr></thead>
          <tbody>${fields
            .map((f, i) => {
              const s = stats(rows.filter((c) => c.field === i));
              return `<tr><th scope="row">${f.name}</th><td data-title="受付">${s.total}</td><td data-title="未処理">${s.counts[0]}</td><td data-title="対応中">${s.counts[2]}</td><td data-title="完了">${s.counts[1]}</td><td data-title="完了率">${s.rate}%</td></tr>`;
            })
            .join("")}</tbody></table>
        </section>
      </div>`
    );
  }

  function bindForm(root, id, refresh) {
    const form = root.querySelector("#request");
    if (!form) {
      root.querySelector("[data-edit]").onclick = () => {
        checking = false;
        refresh("#request-field");
      };
      return;
    }
    form.elements.people.value = draft.people;
    updateFeedback(form);
    form.oninput = (event) => {
      const control = event.target;
      draft[control.name] = control.value.normalize("NFKC").trim();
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
      if (!updateFeedback(form)) {
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }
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
      list.innerHTML = resultList(id);
      if (focus) list.querySelector(focus).focus();
    }
    function clearPage() {
      filter.page = 0;
      filter.selected = null;
    }
    search.oninput = () => {
      filter.query = search.value;
      clearPage();
      update();
    };
    root.querySelector("[data-reset]").onclick = () => {
      filter.status = -1;
      search.value = "";
      search.oninput();
      search.focus();
    };
    list.onchange = (event) => {
      const current = cases.find((c) => c.id === filter.selected);
      current.pendingStatus = Number(event.target.value);
    };
    list.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const data = button.dataset;
      if (data.state) {
        filter.status = Number(data.state);
        clearPage();
        update('[aria-pressed="true"]');
      } else if (data.page) {
        filter.page += Number(data.page);
        filter.selected = null;
        update("#found");
        list.querySelector("#found").scrollIntoView({ block: "start" });
      } else if (data.case) {
        filter.selected = filter.selected === data.case ? null : data.case;
        update(`[data-case="${data.case}"]`);
      } else if (data.save) {
        const c = cases.find((c) => c.id === data.save);
        c.status = Number(list.querySelector("#status-" + c.id).value);
        delete c.pendingStatus;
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
          `${c.id} を「${statuses[c.status]}」に設定しました。${removed ? "絞り込みの対象から外れました。" : ""}`,
        );
      }
    };
  }

  const screens = { portal, apply: application, office, dashboard };
  function render(screen, view, id) {
    screen.innerHTML = `<div class="practical ${view}">${screens[view](id)}</div>`;
    const root = screen.firstElementChild;
    function refresh(selector) {
      render(screen, view, id);
      screen.querySelector(selector).focus();
    }
    if (view === "apply") bindForm(root, id, refresh);
    if (view === "office") bindOffice(root, id);
    root.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const data = button.dataset;
      if (data.category) {
        filter.category = Number(data.category);
        filter.openPost = null;
        refresh('[data-category][aria-pressed="true"]');
      } else if (data.post) {
        const i = Number(data.post);
        filter.openPost = filter.openPost === i ? null : i;
        refresh(`[data-post="${i}"]`);
      } else if (data.period) {
        filter.period = Number(data.period);
        refresh('[data-period][aria-pressed="true"]');
      }
    };
  }
  const initial = new URLSearchParams(location.search);
  if (initial.get("view") === "apply" && /^[0-2]$/.test(initial.get("field")))
    startApplication(initial.get("field"));
  return { views, symbols, observations, render, startApplication };
})();
