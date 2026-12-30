"use strict";

function createCoastApplied({
  fields,
  posts,
  cases,
  labels,
  statuses,
  filter,
  draft,
  pageSize,
  stats,
  error,
  displayValue,
  formGroups,
}) {
  const { split, range, order, reverse, wrap, fold, flag, counter, stones, tally } =
    coast;
  function portal(id, { articles, paths, categories, heading }) {
    const active = posts.map((_, i) => i).filter((i) => articles[i]);
    let tools = "";
    let list = active.map((i) => articles[i]).join("");
    if (id === "ino") tools = range(active.length, posts.length);
    if (id === "hata") {
      tools = counter("表示中の記事");
      list = active
        .map(
          (i) =>
            `<div class="flag-post">${flag("post" + i, posts[i][2])}${articles[i]}</div>`,
        )
        .join("");
    }
    if (id === "yuhi") {
      tools = order("portal", ["新しい記事から", "古い記事から"]);
      if (reverse("portal")) list = [...articles].reverse().join("");
    }
    if (id === "nanzan" || id === "tsutsumi") {
      const groups = fields
        .map((f, i) => ({
          name: f.name,
          items: active.filter((j) => posts[j][1] === i),
        }))
        .filter((g) => g.items.length);
      if (id === "nanzan")
        tools = groups
          .map(
            ({ name, items }) =>
              `<div class="course"><strong>${name}</strong>${items
                .map(
                  (i) =>
                    `<button data-related="${i}" aria-label="${posts[i][2]}を開く">${posts[i][0]}</button>`,
                )
                .join("")}</div>`,
          )
          .join("");
      else
        list = groups
          .map(({ name, items }) =>
            wrap(
              "posts" + posts[items[0]][1],
              `${name}　${items.length}件・最新 ${posts[items[0]][0]}`,
              items.map((i) => articles[i]).join(""),
            ),
          )
          .join("");
    }
    const news = `<section>${heading}${categories}${tools}<div class="posts">${list}</div></section>`;
    return id === "ino" ? paths + news : news + paths;
  }

  function guidance(id, names) {
    if (id === "ino")
      return split(
        "入力対象　" + names.length + "項目",
        draft.way
          ? "対象外　" + labels[draft.way === "0" ? "device" : "room"]
          : "方法を選ぶと会場か機器が対象になります",
      );
    if (id === "yuhi") return order("apply", ["相談内容から", "日時から"]);
    if (id === "hata") return counter("申請項目");
    if (id === "nanzan")
      return `<div class="course">${names
        .map(
          (n) =>
            `<button type="button" data-return-field="${n}">${labels[n]}<small>${error(n) ? (draft[n] ? "要確認" : "未入力") : "入力済み"}</small></button>`,
        )
        .join("")}</div>`;
    return "";
  }
  function group(id, title, names, block) {
    if (id !== "tsutsumi") return block;
    return wrap(
      "apply" + names[0],
      title + '<small class="values"></small>',
      block,
    );
  }
  function feedback(form, validated, submitting) {
    for (const [, names] of formGroups("tsutsumi")) {
      const packet = form.elements[names[0]].closest("details");
      const invalid = validated && names.some(error);
      packet.querySelector(".values").textContent =
        (invalid ? "要確認　" : "") + names.map(displayValue).join(" ／ ");
      if (invalid && submitting) packet.open = true;
    }
  }
  function fieldFlag(name) {
    return flag("field" + name, labels[name], displayValue(name));
  }
  function summary(id, rows) {
    if (id === "ino") return range(rows.length, cases.length);
    if (id === "hata") return counter("このページ");
    if (id === "yuhi")
      return order("office", ["受付が新しい順", "受付が古い順"]);
    if (id !== "nanzan" || !rows.length) return "";
    const pages = Array.from(
      { length: Math.ceil(rows.length / pageSize) },
      (_, i) => rows.slice(i * pageSize, (i + 1) * pageSize),
    );
    return fold(
      "courses",
      `<span>${filter.page + 1}頁 ／ 全${pages.length}頁<small>${tally(pages[filter.page], statuses)}</small></span>`,
      `<p class="stone-key">1片は受付1件。○ 未処理　✓ 完了　△ 対応中</p><nav class="courses" aria-label="状態の内訳からページを選ぶ">
      ${pages
        .map(
          (page, i) =>
            `<button data-jump="${i}" ${i === filter.page ? 'aria-current="page"' : ""}>
          ${i + 1}頁 ${stones(page, statuses)}</button>`,
        )
        .join("")}</nav>`,
    );
  }
  function officeRow(c, badge, toggle, detail) {
    return `<article class="flag-case">${flag("case" + c.id, c.id, String(c.status))}
      <strong>${c.id}　${c.date}</strong><span>${fields[c.field].name} ／ ${fields[c.field].team}・${c.way}</span>
      ${badge}${toggle}${detail}</article>`;
  }
  function monthly(visible, table) {
    return [...new Set(visible.map((c) => c.month))]
      .map((m) => {
        const group = visible.filter((c) => c.month === m);
        return wrap(
          "office" + m,
          `${m}月・このページ ${group.length}件　未完了 ${group.filter((c) => c.status !== 1).length}件`,
          table(group),
        );
      })
      .join("");
  }
  function dashboard(id, rows, total, { period, metrics, graphs, comparison }) {
    let tools = "";
    if (id === "ino") {
      const rest = cases.filter((c) => c.month <= 6 - filter.period);
      tools = split(
        `期間内　受付${rows.length}件・完了${total.counts[1]}件`,
        `期間外　受付${rest.length}件・完了${rest.filter((c) => c.status === 1).length}件`,
      );
    }
    if (id === "yuhi")
      tools = order("dashboard", ["古い月から", "新しい月から"]);
    if (id === "hata" || id === "nanzan") {
      tools =
        id === "hata"
          ? counter("表示中の月")
          : '<p class="stone-key">1片は受付1件。○ 未処理　✓ 完了　△ 対応中</p>';
      tools += Array.from({ length: filter.period }, (_, i) => {
        const m = 7 - filter.period + i;
        const group = rows.filter((c) => c.month === m);
        const s = stats(group);
        return `<div class="course"><strong>${m}月　${s.total}件</strong>${
          id === "hata"
            ? `完了 ${s.counts[1]}件 ${flag("month" + m, m + "月", s.counts.join("-"))}`
            : stones(group, statuses)
        }</div>`;
      }).join("");
    }
    if (id === "tsutsumi") {
      graphs = wrap("graphs", `月別・状態別　受付 ${total.total}件`, graphs);
      comparison = wrap(
        "fields",
        `分野別　${fields.length}分野・全体の完了率 ${total.rate}%`,
        comparison,
      );
    }
    return period + metrics + tools + graphs + comparison;
  }
  return {
    portal,
    guidance,
    group,
    feedback,
    fieldFlag,
    summary,
    officeRow,
    monthly,
    dashboard,
  };
}
