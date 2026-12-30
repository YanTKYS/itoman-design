"use strict";

// Issue #99。案固有の表示状態だけを持ち、予約・検証・集計は共通の処理を使う。
const coast = (() => {
  const direction = new Set();
  const checked = new Map();
  const expanded = new Map();
  const split = (inside, outside) =>
    `<div class="boundary"><strong>${inside}</strong><span>${outside}</span></div>`;
  const range = (n, total) =>
    split(`対象　${n}件 ／ 全${total}件`, `対象外　${total - n}件`);
  const order = (key, labels) =>
    `<div class="reading" role="group" aria-label="読む順序">${labels
      .map(
        (label, i) =>
          `<button type="button" data-order="${key}" aria-pressed="${direction.has(key) === Boolean(i)}">${label}</button>`,
      )
      .join("")}</div>`;
  const reverse = (key) => direction.has(key);
  function turn(key) {
    if (reverse(key)) direction.delete(key);
    else direction.add(key);
  }

  function wrap(key, label, contents, initial = true) {
    return `<details class="packet" data-packet="${key}" ${(expanded.get(key) ?? initial) ? "open" : ""}>
      <summary>${label}</summary>${contents}</details>`;
  }
  // 狭幅だけでたたむ。広幅ではボタンを隠し、中身を常に表示する。
  function fold(key, label, contents) {
    return `<button type="button" class="fold" data-fold="${key}" aria-expanded="${expanded.get(key) ?? false}" aria-controls="fold-${key}">${label}</button>
      <div id="fold-${key}">${contents}</div>`;
  }
  function flag(key, label, value = key, text = "点検済み") {
    if (checked.get(key) !== value) checked.delete(key);
    return `<label class="check-flag"><input type="checkbox" data-flag="${key}" data-version="${value}"
      aria-label="${label}を点検済みにする" ${checked.has(key) ? "checked" : ""}>${text}</label>`;
  }
  const counter = (scope) =>
    `<p class="check-total">${scope}　<strong role="status"></strong>　自分用・再読み込みで消去</p>`;
  function recount(root) {
    const total = root.querySelector(".check-total strong");
    if (total)
      total.textContent = `点検 ${root.querySelectorAll("[data-flag]:checked").length} / ${root.querySelectorAll("[data-flag]").length}`;
  }

  // 一件一片。装飾の並びと同じデータから読み上げ用の内訳を作る。
  const tally = (rows, labels) =>
    labels
      .map((name, i) => name + rows.filter((r) => r.status === i).length)
      .join("　");
  function stones(rows, labels) {
    return `<span class="stones" aria-hidden="true">${rows
      .map(
        (r) => `<i class="stone-${r.status}">${["○", "✓", "△"][r.status]}</i>`,
      )
      .join("")}</span>
      <small>${tally(rows, labels)}</small>`;
  }
  function bind(root) {
    recount(root);
    root.addEventListener("click", (e) => {
      const button = e.target.closest("[data-fold]");
      if (!button) return;
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", open);
      expanded.set(button.dataset.fold, open);
    });
    root.addEventListener("change", (e) => {
      const { flag, version } = e.target.dataset;
      if (!flag) return;
      if (e.target.checked) checked.set(flag, version);
      else checked.delete(flag);
      recount(root);
    });
    root.addEventListener(
      "toggle",
      (e) => {
        const key = e.target.dataset.packet;
        if (key && e.target.isConnected) expanded.set(key, e.target.open);
      },
      true,
    );
  }

  // 個別研究と初期試作の小さな予約フォームで共用。
  function booking(root, id) {
    const form = root.querySelector("form");
    if (!form) return;
    const labels = [...form.querySelectorAll("select")].map((s) =>
      s.closest("label"),
    );
    const header = document.createElement("div");
    header.className = "booking-tools";
    labels[0].before(header);
    if (id === "yuhi") {
      header.innerHTML = order("book", ["相談内容から", "時間から"]);
      function arrange() {
        header.after(...(reverse("book") ? [...labels].reverse() : labels));
      }
      arrange();
      header.onclick = (e) => {
        if (e.target.getAttribute("aria-pressed") !== "false") return;
        turn("book");
        header.innerHTML = order("book", ["相談内容から", "時間から"]);
        arrange();
        header.querySelector('[aria-pressed="true"]').focus();
      };
    }
    function update() {
      const controls = labels.map((l) => l.querySelector("select"));
      const done = controls.filter((s) => s.value).length;
      if (id === "ino")
        header.innerHTML = split(
          `選択済み ${done}項目`,
          `未選択 ${2 - done}項目`,
        );
      if (id === "nanzan")
        header.innerHTML = stones(
          controls.map((s) => ({ status: +!!s.value })),
          ["未選択", "選択済み"],
        );
      if (id === "hata") {
        header.innerHTML =
          counter("予約条件") +
          controls
            .map((s, i) =>
              flag(
                "book" + i,
                ["相談内容", "時間"][i],
                s.value,
                ["相談内容", "時間"][i] + "を点検済み",
              ),
            )
            .join("");
        recount(form);
      }
      if (id === "tsutsumi")
        controls.forEach((s, i) => {
          const packet = labels[i].closest("details");
          packet.querySelector("summary").textContent =
            ["相談内容　", "時間　"][i] + s.selectedOptions[0].text;
        });
    }
    if (id === "tsutsumi")
      labels.forEach((l, i) => {
        l.insertAdjacentHTML("beforebegin", wrap("book" + i, "", ""));
        l.previousElementSibling.append(l);
        l.querySelector("select").oninvalid = () =>
          (l.closest("details").open = true);
      });
    form.addEventListener("change", (e) => {
      if (e.target.matches("select")) update();
    });
    update();
    bind(form);
  }

  function staff(rows) {
    const id = theme.id;
    if (id === "ino") return range(rows.length, bookings.length) + table(rows);
    if (id === "nanzan") return stones(rows, states) + table(rows);
    if (id === "yuhi")
      return (
        order("staff", ["早い時刻から", "遅い時刻から"]) +
        table(reverse("staff") ? [...rows].reverse() : rows)
      );
    if (id === "tsutsumi")
      return states
        .map((name, i) => {
          const group = rows.filter((b) => b.status === i);
          return group.length
            ? wrap("staff" + i, name + "　" + group.length + "件", table(group))
            : "";
        })
        .join("");
    return (
      counter("受付一覧") +
      rows
        .map(
          (b) =>
            `<article class="flag-case">${flag("booking" + b.id, b.id)}<strong>${b.id}　${b.time}　${b.service.name}</strong>
        ${statusLabel(b.status)}${detailButton(b)}${detail(b)}</article>`,
        )
        .join("")
    );
  }
  return {
    split,
    range,
    order,
    reverse,
    turn,
    wrap,
    fold,
    flag,
    counter,
    recount,
    stones,
    tally,
    bind,
    booking,
    staff,
    invalidate: (key) => checked.delete(key),
  };
})();
