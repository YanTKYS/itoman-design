"use strict";

// 新規5案の実用画面。台帳・入力検証・集計の値は共通画面から受け取る。
function createAppliedStudies({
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
}) {
  const axes = { portal: 0, office: 0, dashboard: 0 };
  const reading = new Set();
  const working = new Set();
  const spotlight = { 3: 0, 6: 0 };
  const initialStatuses = cases.map((c) => ({
    month: c.month,
    status: c.status,
  }));
  const oldText = {
    0: "海辺地区の資源回収は毎週木曜日です。",
    3: "小型家電は従来の回収窓口へお持ちください。",
  };
  const roleNote = "役割分担は架空の例です。";
  const team = () => fields[draft.field]?.team || "分野を選択";
  function controls(key, title, items, active) {
    return `<div class="axis-choice" role="group" aria-label="${title}"><strong>${title}</strong>${items.map((s, i) => `<button type="button" data-${key}="${i}" aria-pressed="${active === i}">${s}</button>`).join("")}</div>`;
  }
  function portalTools(id) {
    if (id === "stand")
      return controls(
        "compare",
        "比べる項目",
        ["相談例", "担当係", "最新記事"],
        axes.portal,
      );
    if (id === "relay")
      return `<p class="dispatch-note">問い合わせは総合受付へ　→　分野別の係が回答　／　${roleNote}</p>`;
    if (id === "casebook")
      return `<div class="shelf"><strong>あとで読む　${reading.size}件</strong>${[...reading].map((i) => `<button data-read="${i}" aria-pressed="${filter.openPost === i}">${posts[i][2]}</button>`).join("") || "記事を開いて、このページ内に残せます。"}</div>`;
    return "";
  }
  function pathHint(id, i) {
    const f = fields[i];
    if (id === "stand")
      return [f.hint, f.team, posts.find((p) => p[1] === i)[2]][axes.portal];
    if (id === "relay") return "回答　" + f.team;
    return f.hint;
  }
  function article(id, i, body) {
    if (id === "traces" && oldText[i])
      return `<div class="amendment"><p><b>旧文（架空例）</b>${oldText[i]}</p><p><b>現在の案内</b>${body}</p></div>`;
    let more = "";
    if (id === "casebook")
      more = `<button data-bookmark="${i}" aria-pressed="${reading.has(i)}">${reading.has(i) ? "あとで読むから外す" : "あとで読むに追加"}</button>`;
    if (id === "relay")
      more = `<p class="routing">総合受付 → ${fields[posts[i][1]].team}が回答（例）</p>`;
    return `<p>${body}</p>${more}`;
  }
  // 表示中の項目だけを比較し、任意の入力文字列をHTMLに埋め込まない。
  function snapshot(names) {
    return {
      ...Object.fromEntries(names.map((n) => [n, displayValue(n)])),
      team: team(),
    };
  }
  function differences(names, baseline) {
    const now = snapshot(names);
    if (!baseline)
      return '<p class="notice">初回の確認後に修正すると、ここに変更点が表示されます。</p>';
    // 分野に続けて担当係、相談方法に続けて会場・機器の入れ替わりを示す。
    const keys = [
      "field",
      "team",
      "way",
      "room",
      "device",
      "date",
      "time",
      "people",
    ];
    const changed = keys.filter((k) => baseline[k] !== now[k]);
    if (!changed.length)
      return '<p class="notice">直近の確認から変更はありません。</p>';
    return `<div class="changes"><h3>直近の確認 → 現在　${changed.length}項目の変更</h3>${changed
      .map((k) => {
        const linked =
          k === "team" ||
          (["room", "device"].includes(k) && changed.includes("way"));
        return `<div class="changed"><span>${labels[k] || "担当係"}${linked ? "<small>連動</small>" : ""}</span><span>${baseline[k] ?? "対象外"}</span><span>→</span><strong>${now[k] ?? "対象外"}</strong></div>`;
      })
      .join("")}</div>`;
  }
  function application(id, names, checking, baseline, saved) {
    if (id === "traces") return differences(names, baseline);
    if (id === "relay")
      return `<div class="handover"><div><b>総合受付</b><p>${displayValue("field")} ・ ${displayValue("way")}</p><p>分野と方法を確認</p></div><div><b>相談担当　${team()}</b><p>${displayValue("date")}　${displayValue("time")} ・ ${displayValue("people")}</p><p>${draft.way === "1" ? "機器と接続方法" : draft.way === "0" ? "会場と人数" : "相談の準備"}を確認</p></div></div><small>${roleNote} 実際の連絡はありません。</small>`;
    if (checking)
      return id === "casebook"
        ? `<p class="notice">現在の下書き「${displayValue("field")}」だけを確認しています。</p>`
        : "";
    if (id === "stand")
      return `<h2>方法ごとの必須項目</h2><div class="methods">${options.way.map((way, i) => `<button type="button" data-method="${i}" aria-pressed="${draft.way === String(i)}"><b>${way} ${draft.way === String(i) ? "✓" : ""}</b><span>${i ? "利用する機器" : "希望会場"}を選択</span><small>${(i ? options.device : options.room).join("・")}</small></button>`).join("")}</div>`;
    if (id === "casebook") {
      function card(i, entry, index) {
        const active = entry === draft;
        const summary = entry
          ? [
              options.way[entry.way],
              options.date[entry.date]?.split("（")[0],
              options.time[entry.time],
            ]
              .filter(Boolean)
              .map((value) => `<span>${value}</span>`)
              .join(" ")
          : "";
        return `<button type="button" data-draft="${i}" ${index === undefined ? "" : `data-saved="${index}"`} aria-pressed="${active}"><b>${fields[i].name}</b><small class="draft-state">${active ? "編集中" : entry ? "仮置き" : "新規"}</small>${summary ? `<small>${summary}</small>` : ""}</button>`;
      }
      const cards = fields.map((f, i) => {
        const key = String(i);
        const current = draft.field === key ? card(i, draft) : "";
        const others = saved
          .map(({ values }, j) =>
            values.field === key ? card(i, values, j) : "",
          )
          .join("");
        return current + others || card(i);
      });
      return `<h2>分野別の下書き（模擬）</h2><div class="drafts">${cards.join("")}</div><p>他の案に引き継ぐのは「編集中」の1件です。仮置きはここで再開できます。再読み込みですべて消えます。</p>`;
    }
    if (id === "watch") {
      const issues = names.filter((n) => error(n));
      const next = issues.find((n) => draft[n]) || issues[0];
      return `<div class="priority">${next ? `<strong>残り${issues.length}項目　${error(next)}</strong><button type="button" data-return-field="${next}">${labels[next]}へ ↓</button>` : "<strong>必須項目がそろいました。内容を確認してください。</strong>"}</div>`;
    }
  }
  function nextRole(c) {
    return [
      "受付で用件を確認",
      "完了 ・ 引き継ぎなし",
      fields[c.field].team + "で方法を確認",
    ][c.status];
  }
  function handoff(c, place) {
    const field = fields[c.field];
    if (c.status === 1)
      return `<p class="closed-case"><b>${field.team} ・ ${place}</b>　対応済みのため、次の確認はありません。</p>`;
    const task =
      c.way === "窓口" ? "相談室と開始時刻を確認" : "接続方法と開始時刻を確認";
    return `<div class="handover"><div><b>総合受付</b><p>${c.status === 0 ? "用件を確認して担当係へ" : field.name + " ・ " + c.time + "開始"}</p></div><div><b>${field.team} ・ ${place}</b><p>${c.status === 0 ? "受付確認後に内容を受け取る" : task}</p></div></div><small>反映済みの状態に基づく架空例です。通知・割当は行いません。</small>`;
  }
  function row(c, id, toggle, detail) {
    let extra = "";
    if (id === "casebook")
      extra = `<button class="keep" data-keep="${c.id}" aria-pressed="${working.has(c)}">${working.has(c) ? "作業中から外す" : "作業中に追加"}</button>`;
    if (id === "traces" && c.previousStatus !== undefined)
      extra = `<span class="revision">反映前　${statuses[c.previousStatus]} →</span>`;
    if (id === "relay")
      extra = `<span class="duty${c.status === 1 ? " finished" : ""}">${nextRole(c)}</span>`;
    const team =
      id === "stand" && axes.office === 0
        ? ""
        : `<small>${fields[c.field].team}</small>`;
    return `<article class="record"><div class="record-line"><span class="code">${c.id}</span><span class="received">受付 ${c.date}</span><span class="matter"><b>${fields[c.field].name}</b>${team}</span><span class="mode">${c.way} ・ ${c.time}</span>${extra}${statusBadge(c.status)}${toggle}</div>${detail}</article>`;
  }
  function shelf() {
    if (!working.size)
      return '<div class="shelf"><strong>作業中　0件</strong>案件を追加すると、ここから戻れます。</div>';
    const tasks = [...working];
    const tabs = tasks.map((c) => {
      const pending =
        c.pendingStatus !== undefined && c.pendingStatus !== c.status;
      return `<button data-work="${c.id}" aria-pressed="${filter.selected === c.id}"><span>${c.id}</span> ${statuses[c.status]}${pending ? `<small>→ ${statuses[c.pendingStatus]}（未反映）</small>` : ""}</button>`;
    });
    const active = tasks.find((c) => c.id === filter.selected);
    return `<div class="shelf"><strong>作業中　${working.size}件</strong>${active ? `<b>表示中　${active.id}</b>` : ""}<div class="work-tabs">${tabs.join("")}</div><small>検索対象外に移ると条件を解除します。</small></div>`;
  }
  function office(id, visible, rows, entries) {
    if (id === "casebook") return entries(visible);
    if (id === "traces")
      return (
        '<p class="notice">このページで変更した案件は、直前の状態 → 現在の状態の順に表示します。</p>' +
        entries(visible)
      );
    if (id === "relay")
      return (
        '<p class="dispatch-note">次の担当と申し送りは架空例です。詳細で確認できます。</p>' +
        entries(visible)
      );
    const watch = id === "watch";
    const groups = watch
      ? [0, 2, 1].map((i) => [statuses[i], (c) => c.status === i])
      : [
          fields.map((f, i) => [f.team, (c) => c.field === i]),
          statuses.map((s, i) => [s, (c) => c.status === i]),
          options.time.map((t) => [t + "開始", (c) => c.time === t]),
        ][axes.office];
    let intro = controls(
      "compare",
      "このページの分類",
      ["担当係", "状態", "開始時刻"],
      axes.office,
    );
    if (watch) {
      const first = rows.findLast((c) => c.status === 0);
      intro = first
        ? `<div class="priority"><strong>初動の確認　最も古い未処理へ</strong><button data-work="${first.id}">${first.date}　${first.id} を開く</button></div><p>検索結果内での研究用の順序です。実際の緊急度は示しません。</p>`
        : '<p class="notice">この条件では未処理はありません。</p>';
    }
    return (
      intro +
      `<div class="sets">${groups
        .map(([label, match]) => {
          const items = visible.filter(match);
          const total = rows.filter(match).length;
          if (!total) return "";
          const target = rows.find(match);
          const counts = watch
            ? `このページ ${items.length}件 ／ 全該当 ${total}件`
            : `<b>このページ ${items.length}件</b>全ページ ${total}件`;
          return `<section><h3>${label}<small>${counts}</small></h3>${items.length ? entries(items) : `<button class="secondary" data-work="${target.id}">該当する受付へ →</button>`}</section>`;
        })
        .join("")}</div>`
    );
  }
  function report(id, rows, total) {
    const groups = fields.map((f, i) =>
      stats(rows.filter((c) => c.field === i)),
    );
    const range = 7 - filter.period + "〜6月";
    if (id === "stand") {
      const metric = axes.dashboard;
      const values = groups.map((s) => [s.total, s.counts[0], s.rate][metric]);
      const max = metric === 2 ? 100 : Math.max(1, ...values);
      return `<section class="compare-metrics">${controls("compare", "分野ごとに比較", ["受付件数", "未処理", "完了率"], metric)}
     <div class="triad">${groups.map((s, i) => `<div><b>${fields[i].name}</b><strong>${values[i]}${metric === 2 ? "%" : "件"}</strong><span class="track"><i style="width:${(values[i] * 100) / max}%"></i></span><small>完了 ${s.counts[1]}件 ／ 受付 ${s.total}件</small></div>`).join("")}</div></section>`;
    }
    if (id === "casebook") {
      const chosen = spotlight[filter.period],
        s = groups[chosen];
      return `<section class="focus-set">${controls(
        "spotlight",
        range + "に注目する分野",
        fields.map((f) => f.name),
        chosen,
      )}<p><b>${fields[chosen].name}　${s.total}件</b>　未処理 ${s.counts[0]}件 ・ 対応中 ${s.counts[2]}件 ・ 完了 ${s.counts[1]}件</p><small>選択は期間別に保持します。ほかの集計は全分野です。</small></section>`;
    }
    if (id === "traces") {
      const before = stats(
        initialStatuses.filter((c) => c.month > 6 - filter.period),
      );
      return `<section class="deltas"><h2>${range}受付分　読み込み時 → 現在</h2><div class="triad">${statuses
        .map((name, i) => {
          const n = total.counts[i],
            old = before.counts[i],
            delta = n - old;
          return `<div class="${delta ? "changed" : ""}"><b>${name}</b><strong>${old} → ${n}件</strong><small>${delta ? (delta > 0 ? "+" : "") + delta + "件" : "増減なし"}</small></div>`;
        })
        .join("")}</div></section>`;
    }
    if (id === "watch") {
      const peak = Math.max(...groups.map((s) => s.counts[0]));
      const names = fields
        .filter((f, i) => groups[i].counts[0] === peak)
        .map((f) => f.name);
      return `<div class="priority"><strong>${peak ? "未処理が最多　" + names.join("・") + (names.length > 1 ? "　各" : "　") + peak + "件" : "未処理はありません"}</strong><button data-section="comparison">分野別の内訳へ ↓</button></div><p>初動の確認を想定した研究用の表示です。実際の緊急度ではありません。</p>`;
    }
    return `<section class="roles"><h2>処理状態と次の担当例</h2><div class="triad">${[0, 2, 1].map((i) => `<div>${statusBadge(i)}<strong>${total.counts[i]}件</strong><p>${["受付で用件を確認", "引き継ぎなし", "担当係で相談方法を確認"][i]}</p></div>`).join("")}</div><p>件数は処理状態の集計です。役割は架空例で、担当間の確認待ちは集計していません。</p></section>`;
  }
  function handle(data, refresh, view) {
    if (data.compare) {
      axes[view] = Number(data.compare);
      refresh('[data-compare][aria-pressed="true"]');
    } else if (data.spotlight) {
      spotlight[filter.period] = Number(data.spotlight);
      refresh('[data-spotlight][aria-pressed="true"]');
    } else if (data.bookmark) {
      const i = Number(data.bookmark);
      if (reading.has(i)) reading.delete(i);
      else reading.add(i);
      refresh(`[data-bookmark="${i}"]`);
    } else if (data.read) {
      const i = Number(data.read);
      if (filter.category !== posts[i][1]) filter.category = -1;
      filter.openPost = i;
      refresh(`[data-post="${i}"]`);
    } else return false;
    return true;
  }
  return {
    portalTools,
    pathHint,
    article,
    isRevision: (i) => !!oldText[i],
    snapshot,
    application,
    working,
    shelf,
    handoff,
    row,
    office,
    report,
    handle,
  };
}
