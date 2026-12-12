"use strict";

// 個別研究からの第2弾。選択内容と受付は初期試作の共通データを参照する。
const secondStudies = (() => {
  const guides = {
    alley: {
      url: "https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/012/838/03_3nd_shiryou3_05_itoman.pdf",
      source: [null, "沖縄県資料・糸満市の将来像の実現に向けて（PDF）"],
      type: "太いゴシック体の道標と、小さな行き先の組。砂色の通りに余白を取り、左の線から同じ距離に項目を置きます。",
      layout:
        "赤瓦色の丸が次の行き先、白い丸が通過点。道標から入力欄へ戻れます。受付の表では、開いた行の左端に同じ印を置きます。",
      roles:
        "新たに、入力途中の用件や時刻から再開する道標と、職員が最近開いた受付に戻る履歴を加えました。このページ内だけの記録で、再読み込みで消えます。",
      uses: [
        "入力途中の申請へ戻る",
        "確認から修正する項目へ",
        "直前の案件と一覧を往復",
        "内訳から元の条件に戻る",
      ],
    },
    knot: {
      source: ["15741", "糸満の綱引き行事"],
      type: "黒と朱の太い見出しを対にし、二つの選択欄には同じ幅を割り当てます。中央に金色の結び目を置きます。",
      layout:
        "用件と時間の両側から一組の結果を作り、直したい側の選択欄へ戻れます。一覧では同じ窓口や時刻を結ぶ線を太くし、文字でも一致を示します。",
      roles:
        "個別案の組み合わせを、確認後の片側だけの修正と、職員が同じ窓口・同じ時刻を共有する予約を探す操作へ広げました。",
      uses: [
        "同じ分野の記事を結ぶ",
        "条件を一つずつ変更",
        "分野や時刻の重複を照合",
        "共通条件を持つ指標を比較",
      ],
    },
    market: {
      source: ["15728", "海人のまちめぐりコース・糸満市場いとま〜る"],
      type: "深緑の明朝体で案内を、ゴシック体で操作を表示。縞のひさしの下に本文と相談先を一緒に置き、隣の店先とは余白で分けます。",
      layout:
        "案内の下に相談先、引き継いだ記事の下に選択欄。用件は独立して変更できます。職員側は関連する案内を受付のすぐそばで開けます。",
      roles:
        "記事からの引き継ぎを、用件変更後も参照できる元記事と、職員向けの案内の併読へ発展させました。関連付けは用件別で、閲覧履歴は職員に渡しません。",
      uses: [
        "記事から対応する窓口へ",
        "参照中の案内を残して入力",
        "案内文と受付を並べて確認",
        "分野別の受付件数と関連案内",
      ],
    },
    glass: {
      source: ["15968", "いとまんの特産品・名産品（琉球ガラス）"],
      type: "青緑のゴシック体と桁幅のそろう数字。丸い選択肢の間を空け、結果は明るい面に濃い文字で表示します。",
      layout:
        "光の輪と分数で全体と現在の量を表します。選択中の項目や開いた行には濃い縁を添え、結果の近くに次の操作を置きます。",
      roles:
        "即時に更新する予約内容に、残りの項目を追加しました。職員は絞り込んだ一覧のうち、いま何件の詳細を開いているか確認できます。処理状態とは別の数です。",
      uses: [
        "選んだ分野の件数を即時表示",
        "未入力項目と控えを更新",
        "全件に対する検索結果の割合",
        "条件変更による増減を表示",
      ],
    },
    auction: {
      source: ["15729", "とっておきスポット・糸満漁港北区セリ市場"],
      type: "漁港の青に白抜きの太い見出し、朱色の印に等幅の符号。控えと本票をミシン目で仕切り、番号の周囲に広めの余白を取ります。",
      layout:
        "用件は英字、時間は2桁の数字で表し、必ず名前と時刻を併記。受付番号と相談枠の符号を分け、詳細でも同じ符号を繰り返します。",
      roles:
        "番号札と控えを、用件と時刻から作る照合符号へ発展させました。職員は表示中の符号から受付を開けます。符号は枠を指し、予約の成立を意味しません。",
      uses: [
        "手続きの符号から検索",
        "控えと入力を突き合わせる",
        "控えの符号から受付へ",
        "処理結果から対象の伝票へ",
      ],
    },
  };

  const recent = [];
  let article = null;
  const stories = [
    [
      "くらしの相談窓口を開設します",
      "引っ越しに伴う届け出を、まとめて相談できます。",
    ],
    [
      "絵本のひろばを開催します",
      "親子で楽しめる読み聞かせや、地域の預け先をご案内します。",
    ],
    [
      "資源回収日のご案内",
      "海辺地区の回収は次回から金曜日。分別の仕方も相談できます。",
    ],
  ];
  function topicOptions(label) {
    return radios("topic", "相談内容", services.map(label));
  }
  function topics() {
    return topicOptions(
      (s) => `<span><strong>${s.name}</strong><small>${s.hint}</small></span>`,
    );
  }
  function move(name, text) {
    return `<button type="button" data-move="${name}">${text}</button>`;
  }
  function route() {
    const destinations = [services[state.topic]?.name, slots[state.time]];
    const next = destinations.findIndex((v) => !v);
    return ["相談内容", "希望時間", "内容の確認"]
      .map((label, i) => {
        const current = (next < 0 ? 2 : next) === i;
        return move(
          ["topic", "time", "submit"][i],
          `<span class="marker" ${current ? 'aria-current="step"' : ""}>${i + 1}</span>
      <span>${label}<small>${destinations[i] || (current ? (destinations.some(Boolean) ? "続きへ" : "ここから") : "未選択")}</small></span>`,
        );
      })
      .join("");
  }
  function knot() {
    const s = services[state.topic];
    return `<div class="binding">${move("topic", `用件　<strong>${s?.name || "未選択"}</strong>`)}
      <span aria-hidden="true">結</span>${move("time", `時刻　<strong>${slots[state.time] || "未選択"}</strong>`)}</div>
      <p>${s ? place(s) : "用件を決めると窓口が決まります。"}</p>`;
  }
  function storyNote() {
    if (article === null)
      return "記事を選ばず、相談内容から直接申し込むこともできます。";
    return `参照した案内　<strong>${stories[article][0]}</strong><br>${String(article) === state.topic ? "記事の相談先を選択中" : "記事とは別の用件を選択中"}　${services[state.topic].name}`;
  }
  function meter(n, total, label, hint) {
    return `<div class="gauge"><strong style="--amount:${(n / total) * 100}%">${n} / ${total}</strong><div><b>${label}</b><p>${hint}</p></div></div>`;
  }
  function liveGlass() {
    const s = services[state.topic],
      t = slots[state.time];
    return (
      meter(
        Number(!!s) + Number(!!t),
        2,
        "選択した項目",
        !s
          ? "相談内容を選んでください。"
          : !t
            ? "希望時間を選んでください。"
            : "両方の項目を選びました。",
      ) + receipt(s, t)
    );
  }
  const letters = ["A", "B", "C"];
  const numbers = ["01", "02", "03"];
  function code(topic, time) {
    return (letters[topic] || "–") + "-" + (numbers[time] || "––");
  }
  function stub() {
    return `<div class="stub"><b>相談枠の符号</b><strong>${code(state.topic, state.time)}</strong></div>`;
  }
  function ticketTimes() {
    return radios(
      "time",
      "希望時間",
      slots.map(
        (t, i) => `<span><b>${numbers[i]}</b> <strong>${t}</strong></span>`,
      ),
    );
  }
  function sample() {
    const s = services[state.topic],
      t = slots[state.time];
    switch (theme.id) {
      case "alley":
        return `<span class="marker">2</span>希望時間　${t || "未選択"}`;
      case "market":
        return `相談先　${s?.room || "用件を選ぶと決まります"}　／　${t || "時間未選択"}`;
      case "glass":
        return meter(
          Number(!!s) + Number(!!t),
          2,
          "選択した項目",
          "予約フォームと共通の選択です。",
        );
      case "auction":
        return stub();
      case "knot":
        return knot();
    }
  }
  function components() {
    return (
      (theme.id === "auction" ? ticketTimes() : timeChoice()) +
      `<div class="live" aria-live="polite">${sample()}</div>`
    );
  }
  const summaries = {
    alley: route,
    knot,
    market: storyNote,
    glass: liveGlass,
    auction: () => stub() + receipt(services[state.topic], slots[state.time]),
  };
  function update() {
    screenRoot.querySelector(".live").innerHTML =
      view === "guide" ? sample() : summaries[theme.id]();
  }
  function booking(action) {
    const live = `<div class="live" aria-live="polite">${summaries[theme.id]()}</div>`;
    const form = (hint, content) =>
      banner("窓口相談の予約", hint) +
      `<form class="booking">${content}</form>`;
    switch (theme.id) {
      case "alley":
        return form(
          "道しるべから、選びたい場所に戻れます。",
          `
          <nav aria-label="予約の道しるべ"><h2>予約の道しるべ</h2>${live}<p>このページでの選択は、再読み込みすると消えます。</p></nav>
          <div class="panel">${topics()}<div class="when">${dateLine()}${timeChoice()}${action}</div></div>`,
        );
      case "knot":
        return form(
          "用件と時刻を一つずつ選び、組み合わせてください。",
          `
          ${topicOptions((s) => `<span><strong>${s.name}</strong><small>${place(s)}</small></span>`)}
          ${radios(
            "time",
            "希望時間",
            slots.map(
              (t) =>
                `<span><strong>${t}</strong><small>${day}　30分</small></span>`,
            ),
          )}
          <div class="tie">${live}${action}</div>`,
        );
      case "market":
        return form(
          "お知らせから、関連する相談先を選べます。",
          `
          <div class="stalls">${stories
            .map(
              (
                [title, text],
                i,
              ) => `<article class="stall-${i}"><h2>${title}</h2><p>${text}</p>
          <button type="button" class="secondary" data-story="${i}">${services[i].name}へ ↓</button></article>`,
            )
            .join("")}</div>
          <section class="counter">${live}${topicOptions((s) => `<span><strong>${s.name}</strong><small>${place(s)}</small></span>`)}
          <div class="when">${dateLine()}${timeChoice()}${action}</div></section>`,
        );
      case "glass":
        return form(
          "選ぶたびに、相談先と残りの項目が分かります。",
          `
          <div class="when panel">${topics()}${dateLine()}${timeChoice()}</div>
          <aside class="panel">${live}${action}</aside>`,
        );
      case "auction":
        return form(
          "用件の英字と時刻の番号を、控えで照合できます。",
          `
          <div class="when">${topicOptions((s, i) => `<b>${letters[i]}</b><span><strong>${s.name}</strong><small>${s.hint}</small></span>`)}
          ${dateLine()}${ticketTimes()}</div>
          <aside><h2>予約の控え</h2>${live}${action}</aside>`,
        );
    }
  }
  function review() {
    switch (theme.id) {
      case "alley":
        return `<div class="return-path">${move("topic", "← 相談内容に戻る")}${move("time", "← 希望時間に戻る")}</div>`;
      case "knot":
        return (
          knot() + "<p>直したい側を選ぶと、もう一方を残して変更できます。</p>"
        );
      case "market":
        return article === null ? "" : `<p class="live">${storyNote()}</p>`;
      case "glass":
        return meter(2, 2, "選択した項目", "相談先と日時をご確認ください。");
      case "auction":
        return stub();
    }
  }
  function historyLinks() {
    return `<strong>最近開いた受付</strong>${
      recent
        .map((id) => {
          const hidden = !visibleBookings().some((b) => b.id === id);
          return `<button data-return="${id}">↶ ${id}${hidden ? "（絞り込みを解除）" : ""}</button>`;
        })
        .join("") || "<span>詳細を開くと、直近の3件に戻れます。</span>"
    }`;
  }
  function meterForRows(rows) {
    return meter(
      rows.filter((b) => state.expanded.has(b.id)).length,
      rows.length,
      "詳細を開いている件数",
      "表示中の一覧に対する割合です。",
    );
  }
  function ticketCode(b) {
    return code(services.indexOf(b.service), slots.indexOf(b.time));
  }
  function entry(b) {
    const label = `<strong class="code">${b.id}</strong>`;
    const info = `<span class="entry-title"><strong>${b.service.name}</strong><small>${place(b.service)}</small></span>`;
    const buttons = statusLabel(b.status) + detailButton(b);
    let content;
    switch (theme.id) {
      case "alley":
        content = `${label}${info}<strong>${b.time}</strong>${buttons}`;
        break;
      case "knot":
        content = `${label}<button class="match" data-rel="${b.service.room}" aria-pressed="false">${info}</button>
        <span class="joint" aria-hidden="true"></span>
        <button class="match" data-rel="${b.time}" aria-pressed="false">${b.time}</button>${buttons}`;
        break;
      case "market":
        content = `<strong>${b.time}</strong>${label}${buttons}`;
        break;
      case "glass":
        content = `<div class="case-head">${label}${statusLabel(b.status)}</div>${info}<div class="case-foot"><strong>${b.time}</strong>${detailButton(b)}</div>`;
        break;
      case "auction":
        content = `<strong class="tag">${ticketCode(b)}</strong><span>受付番号 ${label}</span>${info}<strong>${b.time}</strong>${buttons}`;
        break;
    }
    return `<article class="slip"><div class="summary">${content}</div>${detail(b)}</article>`;
  }
  function desk(rows) {
    const entries = theme.id === "market" ? "" : rows.map(entry).join("");
    let list;
    switch (theme.id) {
      case "alley":
        list = `<div class="recent">${historyLinks()}</div><div class="trail">${entries}</div>`;
        break;
      case "knot":
        list = `<p class="relations" role="status">窓口か時刻を押すと、同じ条件の受付を示します。</p>${entries}`;
        break;
      case "market":
        list = `<div class="stalls">${services
          .map((s, i) => {
            const group = rows.filter((b) => b.service === s);
            if (!group.length) return "";
            return `<section class="stall-${i}"><h3>${s.name}　${group.length}件</h3><p>${place(s)}</p>
            <details><summary>関連する案内<br><strong>${stories[i][0]}</strong></summary><p>${stories[i][1]}</p></details>
            ${group.map(entry).join("")}</section>`;
          })
          .join("")}</div>`;
        break;
      case "glass":
        list = `<div class="live" role="status">${meterForRows(rows)}</div><div class="vessels">${entries}</div>`;
        break;
      case "auction":
        list = `<div class="lookup"><label>控えの符号で照合<select data-locate>
          ${rows.map((b) => `<option value="${b.id}">${ticketCode(b)}　${b.service.name}　${b.time}</option>`).join("")}</select></label><button class="secondary" data-find>この札を開く ↓</button></div>${entries}`;
        break;
    }
    return (
      banner("相談予約の受付", day + "　1枠30分") +
      `<div class="desk">${filters()}<h2 aria-live="polite">${states[state.filter] || "すべての予約"}　${rows.length}件</h2>${list}</div>`
    );
  }
  function expansion(id, open) {
    if (theme.id === "alley" && open) {
      if (recent.includes(id)) recent.splice(recent.indexOf(id), 1);
      recent.unshift(id);
      recent.length = Math.min(recent.length, 3);
      screenRoot.querySelector(".recent").innerHTML = historyLinks();
    }
    if (theme.id === "glass")
      screenRoot.querySelector(".live").innerHTML =
        meterForRows(visibleBookings());
  }
  function locate(id) {
    const selector = `[data-booking="${id}"]`;
    if (!screenRoot.querySelector(selector)) {
      state.filter = -1;
      renderScreen();
    }
    const target = screenRoot.querySelector(selector);
    if (!state.expanded.has(id)) target.click();

    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
  }
  function match(button) {
    const active = button.getAttribute("aria-pressed") !== "true";
    let count = 0;
    for (const item of screenRoot.querySelectorAll(".match")) {
      const same = active && button.dataset.rel === item.dataset.rel;
      item.setAttribute("aria-pressed", same);
      if (same) count++;
    }
    screenRoot.querySelector(".relations").textContent = active
      ? `${button.dataset.rel}で一致　${count}件　／　もう一度押すと解除`
      : "窓口か時刻を押すと、同じ条件の受付を示します。";
  }
  function handle(button) {
    const data = button.dataset;
    if (button.hasAttribute("data-find"))
      locate(screenRoot.querySelector("[data-locate]").value);
    else if (data.return) locate(data.return);
    else if (data.rel) match(button);
    else if (data.move || button.hasAttribute("data-story")) {
      if (view === "guide") {
        state.reviewing = false;
        history.pushState(null, "", destination(theme.id, "resident"));
        navigation();
      } else if (state.reviewing) {
        state.reviewing = false;
        renderScreen();
      }
      if (button.hasAttribute("data-story")) {
        article = Number(data.story);
        state.topic = data.story;
        screenRoot.querySelector(
          `[name="topic"][value="${state.topic}"]`,
        ).checked = true;
        update();
      }
      const name = data.move || "topic";
      const target =
        name === "submit"
          ? screenRoot.querySelector('[type="submit"]')
          : screenRoot.querySelector(`[name="${name}"]:checked`) ||
            screenRoot.querySelector(`[name="${name}"]`);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "center" });
    } else return false;
    return true;
  }
  return {
    guides,
    code,
    letters,
    numbers,
    meter,
    booking,
    review,
    desk,
    update,
    expansion,
    ticketCode,
    components,
    handle,
  };
})();
