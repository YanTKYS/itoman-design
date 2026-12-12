"use strict";

// 新規研究は初期試作だけで使う。予約と絞り込みの正本は共通の state。
const explorations = (() => {
  const guides = {
    stand: {
      source: ["15729", "とっておきスポット・道の駅いとまん"],
      type: "見出しは明朝体、比較する情報はゴシック体。候補の間を16px空け、同じ属性の文字の高さをそろえます。",
      layout:
        "比較する軸を先に選び、全候補の該当箇所を同じ位置に太字で表示。選択枠は果皮の紫、通知は淡い杏色。小さな画面では各候補の中で同じ順に読みます。",
      roles:
        "市民は相談例と場所を切り替えて窓口を選べます。職員は表示中の予約を時刻別・窓口別にまとめ直して混み具合を見比べます。",
      uses: [
        "必要書類や利用条件を選んで比較",
        "申請方法ごとの費用・日数を併記",
        "担当別と期限別の一覧を切り替え",
        "複数分野を選んだ指標で比較",
      ],
    },
    casebook: {
      source: ["1834", "糸満海人工房・資料館"],
      type: "太いゴシック体の用件名と桁幅をそろえた時刻。作業中の見出しと中身は隙間なく接続し、別の作業とは8px離します。",
      layout:
        "濃い青緑の帯を切り替えの起点にします。開いた面は白く、対象を示す線は黄。通知や表の詳細も、どの用件に属するか分かる位置に置きます。",
      roles:
        "市民は用件ごとに別の希望時間を仮置きし、一つだけ確認します。職員は開いたままの詳細へ移動できます。仮置きはこのページ内だけで、再読み込みで消えます。",
      uses: [
        "閲覧中の用件を並べて往復",
        "用件別の下書きを切り替え",
        "作業中の案件と処理状態を一覧化",
        "複数の集計条件を個別に保持",
      ],
    },
    traces: {
      source: ["1877", "シリーンカー"],
      type: "明朝体の見出しに、値は桁幅のそろうゴシック体。新旧の値には8px、項目の境目にはその倍の余白を取ります。",
      layout:
        "変更前から現在へ読み、変わった行だけに青い縁と「変更」の文字を付けます。通知と表では変更した値の近くに元の内容を残します。",
      roles:
        "市民は確認後に「選び直す」と、用件変更に伴う窓口の変更も確認できます。職員には変更前の架空例を併記。実際の履歴は収集しません。",
      uses: [
        "お知らせの改訂箇所を併記",
        "修正に連動する項目も強調",
        "差し戻し前の内容と再提出分を照合",
        "前期からの増減とその内訳",
      ],
    },
    watch: {
      source: ["1843", "照屋の石彫獅子"],
      type: "太いゴシック体と大きな件数。注意帯には16px以上の余白を取り、通常の行は上下を詰めて短く読み切れるようにします。",
      layout:
        "注意帯を黒と黄で区切り、今見る箇所に赤茶の目印を置きます。通知には理由と次の操作を併記。表では状態名と記号を必ず一緒に示します。",
      roles:
        "市民は未選択の欄へ直接移れます。職員には要対応、未確認、確認済みの順で示し、各グループでは開始時刻を優先します。優先度は試作用の設定です。",
      uses: [
        "対象者に必要な注意を最初に提示",
        "未入力や不整合の箇所へ移動",
        "要対応の理由から詳細を開く",
        "例外件数から該当する内訳へ",
      ],
    },
    relay: {
      source: ["15968", "いとまんの特産品・名産品・マグロ"],
      type: "ゴシック体の担当名を太く、補足は一段小さく。役割の間に矢印の幅を取り、担当内の行間は狭く保ちます。",
      layout:
        "紺の帯は渡す側、白い面は受け取る側。朱色の線で次の担当に視線を送ります。通知と表には、状態に加えて次に確認する内容を添えます。",
      roles:
        "市民は選んだ内容がどの窓口で確認されるかを読めます。職員は受付から担当への申し送り例を開けます。担当と分担は架空で、送信も共同編集も行いません。",
      uses: [
        "問い合わせ先と回答担当を案内",
        "確認事項を提出先別に表示",
        "前の担当と次の確認事項を併記",
        "担当間で確認待ちの件数を集計",
      ],
    },
  };
  const heading = {
    stand: [
      "どこに相談するか、三つの窓口を比べられます。",
      "同じ条件の予約を並べて見比べます。",
    ],
    casebook: [
      "用件ごとに時間を仮置きし、一つを選んで確認します。",
      "詳細を複数開いたまま、作業する受付を切り替えられます。",
    ],
    traces: [
      "確認後に選び直すと、変わった箇所を表示します。",
      "前の内容を添えて変更箇所を示します。",
    ],
    watch: [
      "先に確認する項目を、選択に合わせてお知らせします。",
      "時間の再確認が必要な予約を優先します。",
    ],
    relay: [
      "相談内容と、窓口へ伝える情報を確認します。",
      "次に誰が何を確認するかを示します。",
    ],
  };
  const choices = () =>
    selectBox(
      "topic",
      "相談内容",
      services.map((s) => s.name),
    );
  const topics = () =>
    radios(
      "topic",
      "相談内容",
      services.map(
        (s) =>
          `<span><strong>${s.name}</strong><small>${s.hint}</small></span>`,
      ),
    );
  const current = () => services[state.topic];
  const time = () => slots[state.time];
  const note = (html) =>
    `<div class="live-note" aria-live="polite">${html}</div>`;

  let byPlace = false;
  function axis() {
    return `<div class="axis-choice" role="group" aria-label="比較する項目"><strong>${view === "staff" ? "まとめ方" : "比べる項目"}</strong>
   ${(view === "staff" ? ["開始時刻", "担当窓口"] : ["相談例", "場所"]).map((label, i) => `<button type="button" data-axis="${i}" aria-pressed="${byPlace === Boolean(i)}">${label}</button>`).join("")}</div>`;
  }
  function counter() {
    return (
      axis() +
      radios(
        "topic",
        "相談内容",
        services.map(
          (s, i) => `
   <span class="produce">${icon(["paper", "heart", "leaf"][i])}<strong>${s.name}</strong></span>
   <span class="criterion">${byPlace ? place(s) : s.hint}</span><small>${byPlace ? s.hint : place(s)}</small>`,
        ),
      )
    );
  }
  // 用件を切り替える時だけ、直前の用件の時間を退避する。
  const held = new Map();
  function switchCase(value) {
    if (state.topic !== "") held.set(state.topic, state.time);
    state.time = held.get(value) ?? (state.topic === "" ? state.time : "");
    screenRoot
      .querySelectorAll('[name="time"]')
      .forEach((input) => (input.checked = input.value === state.time));
  }
  function lids() {
    return radios(
      "topic",
      "相談する用件",
      services.map(
        (s) => `<span><strong>${s.name}</strong><small></small></span>`,
      ),
    );
  }
  function work() {
    const s = current();
    return s
      ? `<h2>${s.name}</h2><p>${s.hint}</p><p>${place(s)}</p>`
      : "<p>用件を選ぶと、相談先をここに表示します。</p>";
  }
  // 別の案で確認・修正した場合も、直近の確認を起点にする。
  let confirmed, previous;
  function rememberConfirmation() {
    previous = confirmed;
    confirmed = { service: current(), time: time() };
  }
  function difference(baseline = confirmed) {
    const pairs = [
      ["相談内容", baseline?.service.name, current()?.name],
      ["時間", baseline?.time, time()],
      [
        "場所",
        baseline && place(baseline.service),
        current() && place(current()),
      ],
    ];
    return `<div class="changes"><h3>${baseline ? "前回の確認 → 今回の選択" : "今回の選択"}</h3>${pairs
      .map(([label, old, now]) => {
        const changed = baseline && now !== old;
        return `<div${changed ? ' class="changed"' : ""}><span>${label}${changed ? " ・ 変更" : ""}</span>${changed ? `<span>${old} → </span>` : ""}<strong>${now || "未選択"}</strong></div>`;
      })
      .join("")}</div>`;
  }
  function attention() {
    const missing = !current() ? "相談内容" : !time() ? "希望時間" : "";
    return `<div class="priority"><strong>${missing ? `${missing}が未選択です` : "必要な項目を選択しました"}</strong>
  ${missing ? `<button type="button" data-jump="${current() ? "time" : "topic"}">${missing}を選ぶ ↓</button>` : `<span>${place(current())}　${time()}開始</span>`}</div>`;
  }
  function transfer() {
    return `<div class="handover"><div><b>相談する人</b><p>${current()?.name || "用件を選択"}　${time() || "時間を選択"}</p></div>
  <div><b>受付</b><p>用件と希望時間を確認</p></div><div><b>${current() ? place(current()) : "担当窓口"}</b><p>相談をお受けします</p></div></div><small>役割分担の例です。実際には送信されません。</small>`;
  }
  function booking(action) {
    const title = banner("窓口相談の予約", heading[theme.id][0]);
    let body;
    switch (theme.id) {
      case "stand":
        body = `${counter()}<div class="when">${dateLine()}${timeChoice()}${action}</div>`;
        break;
      case "casebook":
        body = `${lids()}<div class="workbox">${note(work())}<div class="when">${dateLine()}${timeChoice()}${action}</div></div>`;
        break;
      case "traces":
        body = `<div class="panel">${dateLine()}${choices()}${selectBox("time", "希望時間", slots)}</div><aside>${note(difference())}${action}</aside>`;
        break;
      case "watch":
        body = `${note(attention())}${topics()}<div class="when">${dateLine()}${timeChoice()}${action}</div>`;
        break;
      case "relay":
        body = `<div class="when">${dateLine()}${topics()}${timeChoice()}</div><aside><h2>相談までの流れ</h2>${note(transfer())}${action}</aside>`;
        break;
    }
    return title + `<form class="booking">${body}</form>`;
  }
  function review() {
    if (theme.id === "traces" && previous) return difference(previous);
    if (theme.id === "relay") return transfer();
    if (theme.id === "casebook")
      return "<p>確認するのはこの用件だけです。他の用件の仮置きは残ります。</p>";
    return "";
  }
  function components() {
    switch (theme.id) {
      case "stand":
        return counter() + timeChoice();
      case "casebook":
        return lids() + timeChoice();
      case "traces":
        return timeChoice() + note(difference());
      case "watch":
        return note(attention()) + topics() + timeChoice();
      case "relay":
        return choices() + timeChoice() + note(transfer());
    }
  }
  // 変更前の値と役割はこの研究だけの例。共通の受付データは書き換えない。
  const earlier = { "R-243": "09:30", "R-246": "11:00" };
  function assignment(b) {
    return [
      "受付で用件と窓口を確認",
      b.service.room + "で相談を担当",
      "受付から" + b.service.room + "へ時間の再確認を依頼",
    ][b.status];
  }
  function handoff(b) {
    const next = [
      "受付が用件と窓口を確認してから引き継ぎ",
      "担当窓口で相談を受ける",
      "担当窓口が開始時刻を確認し、受付に回答",
    ][b.status];
    return `<div class="handover"><div><b>受付</b><p>${b.service.name}　${b.time}開始</p></div>
      <div><b>引き継ぎ先　${b.service.room}</b><p>${next}</p></div></div>`;
  }
  function row(b) {
    const metadata = `<span class="code">${b.id}</span><strong class="start">${b.time}</strong>`;
    const item = `<span class="matter"><b>${b.service.name}</b><small>${place(b.service)}</small></span>`;
    let content = metadata + item;
    if (theme.id === "traces" && earlier[b.id])
      content += `<span class="revision">時間変更　${earlier[b.id]} → ${b.time}</span>`;
    if (theme.id === "relay")
      content += `<span class="duty">${assignment(b)}</span>`;
    return `<article class="record"><div class="record-line">${content}${statusLabel(b.status)}${detailButton(b)}</div>${detail(b, theme.id === "relay" ? handoff(b) : "")}</article>`;
  }
  function grouped(rows, groups) {
    return `<div class="sets">${groups
      .map(([label, items]) => {
        const members = rows.filter(items);
        return members.length
          ? `<section><h3>${label}<small>${members.length}件</small></h3>${members.map(row).join("")}</section>`
          : "";
      })
      .join("")}</div>`;
  }
  function openCases() {
    const open = bookings.filter((b) => state.expanded.has(b.id));
    return `<div class="queue"><h3>作業中　${open.length}件</h3>${open.map((b) => `<button data-open-case="${b.id}"><b>${b.id}　${b.time}</b> ${statusLabel(b.status)}${state.filter !== -1 && state.filter !== b.status ? "（絞り込みを解除して移動）" : ""}</button>`).join("") || "<p>詳細を開くとここに並びます。</p>"}</div>`;
  }
  function desk(rows) {
    let intro = "",
      list;
    switch (theme.id) {
      case "stand":
        intro = axis();
        list = grouped(
          rows,
          byPlace
            ? services.map((s) => [s.room, (b) => b.service === s])
            : slots.map((t) => [t, (b) => b.time === t]),
        );
        break;
      case "casebook":
        intro = note(openCases());
        list = rows.map(row).join("");
        break;
      case "traces":
        intro =
          '<p class="notice">変更前の時刻は比較用の架空例です。開始時刻は現在の予約を示します。</p>';
        list = rows.map(row).join("");
        break;
      case "watch": {
        const first =
          rows.find((b) => b.status === 2) ?? rows.find((b) => b.status === 0);
        intro = first
          ? `<div class="priority"><strong>${first.status === 2 ? "時間の再確認が必要です" : "用件と窓口を確認してください"}</strong><button data-next="${first.id}">${first.id} の詳細へ ↓</button></div>`
          : "";
        list = grouped(
          rows,
          [2, 0, 1].map((i) => [states[i], (b) => b.status === i]),
        );
        break;
      }
      case "relay":
        intro =
          '<p class="notice">受付 → 担当窓口　／　架空の分担例です。実際の連絡は行いません。</p>';
        list = rows.map(row).join("");
        break;
    }
    return (
      banner("相談予約の管理", day + "　" + heading[theme.id][1]) +
      `<div class="desk">${filters()}<h2 aria-live="polite">${states[state.filter] || "すべての予約"}　${rows.length}件</h2><div class="worklist">${intro}<div>${list}</div></div></div>`
    );
  }
  function update() {
    const target = screenRoot.querySelector(".live-note");
    if (theme.id === "casebook") {
      screenRoot.querySelectorAll(".topic small").forEach((label, i) => {
        const selected = String(i) === state.topic;
        const t = selected ? time() : slots[held.get(String(i))];
        label.textContent =
          (selected ? "選択中 ・ " : "") + (t || "時間未選択");
      });
    }
    if (!target) return;
    const render = {
      casebook: view === "staff" ? openCases : work,
      traces: difference,
      watch: attention,
      relay: transfer,
    };
    target.innerHTML = render[theme.id]();
  }
  function handle(button) {
    const data = button.dataset;
    if (data.axis) {
      byPlace = data.axis === "1";
      renderScreen();
      screenRoot.querySelector('[data-axis][aria-pressed="true"]').focus();
    } else if (data.jump) {
      screenRoot.querySelector(`[name="${data.jump}"]`).focus();
    } else if (data.openCase || data.next) {
      const id = data.openCase || data.next;
      if (!visibleBookings().some((b) => b.id === id)) state.filter = -1;
      state.expanded.add(id);
      renderScreen();
      const target = screenRoot.querySelector(`[data-booking="${id}"]`);
      target.focus();
      target.scrollIntoView({ block: "center" });
    } else return false;
    return true;
  }
  return {
    guides,
    booking,
    review,
    desk,
    components,
    switchCase,
    rememberConfirmation,
    handle,
    update,
  };
})();
