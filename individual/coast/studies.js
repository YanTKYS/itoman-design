"use strict";

const coastStudies = civicSystems
  .filter((s) => s.coast)
  .map((s, i) => ({
    ...s,
    id: s.original,
    theme: s.id,
    img: "./systems/" + s.image,
    source: s.source[0],
    doc: s.source[1],
    type: ["範囲の内外", "自主点検", "一件一片", "双方向の順序", "要約と明細"][
      i
    ],
    idea: s.overview,
    use: s.use + "に。" + s.limit,
  }));

function mountCoastStudy(main, study) {
  const id = study.theme;
  main.classList.add("coast", id);
  const list = main.querySelector(".notices");
  const articles = [...list.children];
  const tools = document.createElement("div");
  list.before(tools);
  if (id === "ino") {
    function count() {
      const n = articles.filter((a) => a.open).length;
      tools.innerHTML = coast.split(
        "開いた記事　" + n + "件",
        "閉じた記事　" + (articles.length - n) + "件",
      );
    }
    tools.setAttribute("role", "status");
    list.addEventListener("toggle", count, true);
    count();
  }
  if (id === "hata") {
    tools.innerHTML = coast.counter("お知らせ");
    articles.forEach((a, i) =>
      a.insertAdjacentHTML(
        "beforebegin",
        coast.flag("news" + i, a.querySelector("strong").textContent),
      ),
    );
    coast.bind(main.querySelector("#news"));
  }
  if (id === "yuhi") {
    function arrange() {
      tools.innerHTML = coast.order("news", ["新しい記事から", "古い記事から"]);
      list.append(
        ...(coast.reverse("news") ? [...articles].reverse() : articles),
      );
    }
    arrange();
    tools.onclick = (e) => {
      if (e.target.getAttribute("aria-pressed") !== "false") return;
      coast.turn("news");
      arrange();
      tools.querySelector('[aria-pressed="true"]').focus();
    };
  }
  if (id === "nanzan") {
    tools.className = "course";
    articles.forEach((a) => {
      const button = document.createElement("button");
      button.textContent = a.querySelector("small").textContent.split("　")[0];
      button.onclick = () => {
        a.open = true;
        a.querySelector("summary").focus();
      };
      tools.append(button);
    });
  }
  if (id === "tsutsumi") articles.forEach((a) => a.classList.add("packet"));
  coast.booking(main, id);
  main
    .querySelector(".note")
    .insertAdjacentHTML(
      "beforeend",
      `<p><a href="./systems/?theme=${id}&view=portal">この案の実用画面へ →</a></p>`,
    );
}
