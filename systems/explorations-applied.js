"use strict";

// 新規5案の実用画面。台帳・入力検証・集計の値は共通画面から受け取る。
const explorationNotes = {
  stand: {
    portal:
      "三つの分野を同じ位置の相談例・担当係・最新記事で比べます。下の絞り込みは新着情報だけに適用します。",
    apply:
      "会場と機器のどちらが必要かを並べ、選んだ方法の欄だけを検証します。費用や所要日数は比較していません。",
    office:
      "担当・処理状態・開始時刻で、今のページの12件以内を並べ替えます。見出しには絞り込み全体の件数も示します。",
    dashboard:
      "受付件数、未処理、完了率を同じ尺度で分野別に比べます。完了率の分母は各分野の受付件数です。",
  },
  casebook: {
    portal:
      "記事を取っておき、分野をまたいで読み返せます。他の案には今開いている記事だけが引き継がれます。",
    apply:
      "分野ごとに入力を仮置きし、他の案でも今の1件を編集できます。確認は1件ずつで、再読み込みですべて消えます。",
    office:
      "作業中に加えた案件は、ページを移っても反映前の選択を含めて呼び出せます。対象外なら検索と絞り込みを解除します。",
    dashboard:
      "期間ごとに注目する分野を覚えます。他の案と共有するのは期間で、上の合計と下のグラフは常に全分野です。",
  },
  traces: {
    portal:
      "改訂例の印がある案内を開くと、架空の旧文と現在の本文を比べられます。旧文は実際の更新履歴ではありません。",
    apply:
      "一度確認してから修正すると、直近の確認との差を表示します。分野に連動する担当係や、方法で入れ替わる必須項目も対象です。",
    office:
      "このページで状態を反映した案件に、直前と現在の状態を並べます。選択しただけの値は集計に反映しません。",
    dashboard:
      "選んだ受付期間を固定し、ページ読み込み時と現在の状態別件数を比較します。過去の月末時点の実績ではありません。",
  },
  watch: {
    portal:
      "点検日と対象窓口を最初に示し、注意に関係する相談先へ移れます。表示順は研究用です。",
    apply:
      "入力済みの誤りを先に、その後に未入力の欄を案内します。判定はこの試作の必須条件と人数だけです。",
    office:
      "絞り込み全体で最も古い未処理の受付へ移れます。一覧ではページ内で未処理を先に表示します。実際の緊急度ではありません。",
    dashboard:
      "初動の確認を想定し、未処理が多い分野に目を向けます。件数は選択期間の台帳から集計し、緊急性は判定しません。",
  },
  relay: {
    portal:
      "記事の問い合わせ先と分野別の回答担当を併記します。窓口と係の分担は架空例です。",
    apply:
      "受付と担当係がそれぞれ確認する内容を、入力に合わせて表示します。役割は架空で送信はありません。",
    office:
      "各案件で次に行う確認と申し送りの例を読めます。状態変更で例も切り替わりますが、実際の通知や割当はありません。",
    dashboard:
      "台帳の状態別件数に、次に動く担当の例を添えます。担当間の確認待ち件数は台帳から判断できません。",
  },
};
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
    const keys = [...new Set([...Object.keys(baseline), ...Object.keys(now)])];
    const changed = keys.filter((k) => baseline[k] !== now[k]);
    return `<div class="changes"><h3>前回の確認 → 現在　${changed.length}項目の変更</h3>${changed.map((k) => `<div class="changed"><span>${labels[k] || "担当係"}</span><span>${baseline[k] ?? "対象外"} → </span><strong>${now[k] ?? "対象外"}</strong></div>`).join("")}</div>`;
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
          ? [options.way[entry.way], options.time[entry.time]]
              .filter(Boolean)
              .join(" ")
          : "";
        return `<button type="button" data-draft="${i}" ${index === undefined ? "" : `data-saved="${index}"`} aria-pressed="${active}">${fields[i].name}<small>${active ? "編集中" : entry ? "仮置き" : "新規"}</small>${summary ? `<small>${summary}</small>` : ""}</button>`;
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
      return `<h2>分野別の下書き（模擬）</h2><div class="drafts">${cards.join("")}</div><p>分野を替えると、その下書きに切り替わります。他の案には編集中の1件を引き継ぎます。再読み込みで消えます。</p>`;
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
  function handoff(c) {
    return `<div class="handover"><div><b>総合受付</b><p>${fields[c.field].name}　${c.way} ・ ${c.time}開始</p></div><div><b>担当　${fields[c.field].team}</b><p>${["受付確認後に相談内容を共有", "対応済み ・ 追加作業なし", c.way === "窓口" ? "相談室と開始時刻を確認" : "接続方法と開始時刻を確認"][c.status]}</p></div></div><small>申し送りの架空例です。通知・割当は行いません。</small>`;
  }
  function row(c, id, toggle, detail) {
    let extra = "";
    if (id === "casebook")
      extra = `<button class="keep" data-keep="${c.id}" aria-pressed="${working.has(c)}">${working.has(c) ? "作業中から外す" : "作業中に追加"}</button>`;
    if (id === "traces" && c.previousStatus !== undefined)
      extra = `<span class="revision">反映前　${statuses[c.previousStatus]} →</span>`;
    if (id === "relay") extra = `<span class="duty">${nextRole(c)}</span>`;
    return `<article class="record"><div class="record-line"><span class="code">${c.id}</span><span class="received">受付 ${c.date}</span><span class="matter"><b>${fields[c.field].name}</b><small>${fields[c.field].team}</small></span><span class="mode">${c.way} ・ ${c.time}</span>${extra}${statusBadge(c.status)}${toggle}</div>${detail}</article>`;
  }
  function shelf() {
    return `<div class="shelf"><strong>作業中　${working.size}件</strong>${[...working].map((c) => `<button data-work="${c.id}" aria-pressed="${filter.selected === c.id}">${c.id} ・ ${statuses[c.status]}${c.pendingStatus !== undefined && c.pendingStatus !== c.status ? " → " + statuses[c.pendingStatus] + "（未反映）" : ""}</button>`).join("") || "案件を追加すると、ここから戻れます。"}${working.size ? "<small>検索対象外に移ると条件を解除します。</small>" : ""}</div>`;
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
        '<p class="dispatch-note">次の担当は架空例です。詳細で申し送りを確認できます。</p>' +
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
      intro = `<div class="priority"><strong>${first ? "初動を確認するため、検索結果で最も古い未処理を優先" : "この条件では未処理はありません"}</strong>${first ? `<button data-work="${first.id}">${first.date}　${first.id} を開く</button>` : ""}</div><p>研究用の順序です。緊急度を示すものではありません。</p>`;
    }
    return (
      intro +
      `<div class="sets">${groups
        .map(([label, match]) => {
          const items = visible.filter(match);
          const total = rows.filter(match).length;
          if (!total) return "";
          const target = rows.find(match);
          return `<section><h3>${label}<small>このページ ${items.length}件 ／ 全該当 ${total}件</small></h3>${items.length ? entries(items) : `<button class="secondary" data-work="${target.id}">該当する受付へ →</button>`}</section>`;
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
