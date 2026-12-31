// 適用前後を同じ操作・架空データで比べる。先に setup.sh と、4181・4182番での配信が必要。
// 使い方: NODE_PATH=<作業フォルダー>/deps/node_modules node check.cjs <作業フォルダー> <画像の出力先>
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const [root, out] = process.argv.slice(2).map((p) => path.resolve(p));
const W = [1280, 820, 640, 375];
const PORT = { before: 4181, after: 4182 };
(async () => {
  const br = await chromium.launch();
  const res = {};
  const errs = [];
  const open = async (u, w, h = 900) => {
    const c = await br.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      locale: "ja-JP",
    });
    const p = await c.newPage();
    p.setDefaultTimeout(15000);
    p.on("pageerror", (e) => errs.push(u + " " + e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errs.push(u + " " + m.text());
    });
    await p.goto(u);
    return p;
  };
  const top = (p, s) =>
    p
      .locator(s)
      .first()
      .evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
  const over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const store = (p) =>
    p.evaluate(async () =>
      [
        localStorage.length,
        sessionStorage.length,
        document.cookie,
        (await indexedDB.databases()).length,
      ].join(),
    );
  async function publish(v, w) {
    const p = await open(`http://localhost:${PORT[v]}/poc-lab/publish-check/`, w);
    await p.click("#sample");
    await p.waitForFunction(
      () => /12件の検査が終わりました/.test(document.querySelector("#status").textContent),
      null,
      { timeout: 60000 },
    );
    const r = {
      firstResult: await top(p, "#results details"),
      firstRow: await top(p, "#results tbody tr"),
      height: await p.evaluate(() => document.documentElement.scrollHeight),
      over: await over(p),
    };
    const snap = () =>
      p.evaluate(() =>
        JSON.stringify([
          [...document.querySelectorAll("#results > details")].map((d) => {
            const x = JSON.parse(d.dataset.result);
            delete x.ms;
            return [d.dataset.file, x, [...d.querySelectorAll("summary .badge")].map((b) => b.textContent)];
          }),
          document.querySelector("#status").textContent,
        ]),
      );
    r.verdict = await snap();
    if (v === "before" && w === 1280) {
      await p.evaluate(() => scrollTo(0, document.querySelector("#status").offsetTop - 10));
      await p.screenshot({ path: `${out}/hata-before-${w}.png` });
    }
    if (v === "after") {
      const need = await p.evaluate(() => {
        const x = [...document.querySelectorAll("#results > details")].map((d) =>
          JSON.parse(d.dataset.result),
        );
        return (
          document.querySelectorAll("#results tbody .badge.check").length +
          x.filter((d) => d.error || d.gaps).length
        );
      });
      const m = () => p.innerText("#marks strong");
      assert.equal(await m(), `確認済みの印 0／${need}か所`);
      const boxes = p.locator(".mark input");
      await boxes.nth(0).focus();
      await p.keyboard.press("Space");
      await boxes.nth(2).click();
      assert.equal(await m(), `確認済みの印 2／${need}か所`);
      await p.keyboard.press("Space");
      assert.equal(await m(), `確認済みの印 1／${need}か所`);
      await p.keyboard.press("Space");
      assert.equal(await snap(), r.verdict);
      await p.locator("#results summary").first().click();
      await p.locator("#results summary").first().click();
      assert.equal(await m(), `確認済みの印 2／${need}か所`);
      assert.equal(
        await p.locator("#results summary .marks").first().innerText(),
        "印 2／" + (await p.locator("#results > details").first().locator(".mark").count()),
      );
      if (w === 1280) {
        await p.evaluate(() => scrollTo(0, document.querySelector("#status").offsetTop - 10));
        await p.screenshot({ path: `${out}/hata-after-${w}.png` });
      }
      assert.equal(await store(p), "0,0,,0");
      await p.evaluate(() => {
        document.querySelector("#status").textContent = "";
      });
      await p.click("#sample");
      await p.waitForFunction(
        () => /12件の検査が終わりました/.test(document.querySelector("#status").textContent),
        null,
        { timeout: 60000 },
      );
      assert.equal(await m(), `確認済みの印 0／${need}か所`);
      r.need = need;
    }
    await p.context().close();
    return r;
  }
  async function chrono(v, w) {
    const p = await open(`http://localhost:${PORT[v]}/poc-lab/chronology/`, w);
    await p.selectOption("#sample", "rain");
    const r = {};
    const m = async (k) => {
      const n = await p.locator("#view tr[data-id]").count();
      const t = await p.evaluate(() => {
        const c = document.querySelector("#count");
        return (c.querySelector(".sr")?.textContent ?? c.textContent.split("　")[0]).trim();
      });
      r[k] = {
        rows: n,
        text: t,
        countH: await p.locator("#count").evaluate((e) => Math.round(e.getBoundingClientRect().height)),
        view: await top(p, "#view"),
      };
      const [, a, b, , c] = t.match(/^(\d+)件を表示（全(\d+)件(、除外(\d+)件)?）/);
      assert.equal(+a, n);
      assert.equal(+a + +(c ?? 0), +b);
      if (v === "after")
        assert.equal(
          await p.innerText(".inout"),
          `全${b}件\n表示 ${a}件\n除外 ${c ?? 0}件`.replace(
            /\n/g,
            (await p.innerText(".inout")).includes("\n") ? "\n" : "",
          ),
        );
    };
    await m("all");
    await p.selectOption("#f-caseId", "J003");
    await m("case");
    if (w === 1280 || w === 375) await p.screenshot({ path: `${out}/ino-${v}-${w}.png` });
    await p.selectOption("#f-importance", "high");
    await m("two");
    await p.fill("#f-text", "該当しない語");
    await p.press("#f-text", "Enter");
    await m("none");
    await p.click("#f-clear");
    await m("cleared");
    r.over = await over(p);
    await p.context().close();
    return r;
  }
  async function proxy(v, w) {
    const u = pathToFileURL(`${root}/${v}/proxypac/iProxypac.html`).href;
    const p = await open(u, w);
    const r = {};
    const D = "#systemDialog";
    const pos = (s) =>
      p.evaluate((s) => {
        const b = document.querySelector("#systemDialog .dialog-body");
        const e = document.querySelector(s);
        if (!e.checkVisibility()) return null;
        return Math.round(e.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop);
      }, s);
    const body = () =>
      p.evaluate(() => {
        const b = document.querySelector("#systemDialog .dialog-body");
        return [b.scrollHeight, b.clientHeight];
      });
    const active = () => p.evaluate(() => document.activeElement.id || document.activeElement.className);
    const saved = () =>
      p.evaluate(() =>
        JSON.stringify(
          state.systems.map(({ id, ...s }) => ({
            ...s,
            conditions: s.conditions.map(({ id, ...c }) => c),
            testUrls: s.testUrls.map(({ id, ...c }) => c),
          })),
        ),
      );
    const edit = () => p.click('tr[data-system-id="sys_a"] [data-action="edit"]');
    await edit();
    r.editBody = await body();
    r.testHeading = await pos("#sysSecTest");
    r.route = await pos("#sysFormRoute");
    r.addTest = await pos("#btnAddTestUrlRow");
    if (w === 1280 || w === 375) await p.screenshot({ path: `${out}/tsutsumi-${v}-edit-${w}.png` });
    // 開いてから、Tab で保存ボタンに着くまでの回数
    {
      let n = 0;
      while (n < 60) {
        await p.keyboard.press("Tab");
        n++;
        if ((await active()) === "btnSaveSystem") break;
      }
      r.tabsToSave = n;
      await p.click(D + " .dialog-head .btn");
      await edit();
    }
    // 作業1：編集でテストURLを1件追加して保存
    let clicks = 0;
    if (v === "after") {
      assert.equal(await p.locator(D + " details[open]").count(), 0);
      r.summary = await p.locator(D + " .wrap-sum").allInnerTexts();
      await p.click(D + " .ns-verify summary");
      clicks++;
      r.addTestOpened = await pos("#btnAddTestUrlRow");
    }
    await p.click("#btnAddTestUrlRow");
    clicks++;
    await p.locator(".turl-url").last().fill("https://service-a.example.go.jp/new");
    if (v === "after") assert.match(await p.innerText("#sysSumTest"), /4件/);
    await p.click("#btnSaveSystem");
    clicks++;
    r.clicksAddTest = clicks;
    assert.equal(await p.locator(D).evaluate((d) => d.open), false);
    // 作業2：編集で条件を空にし、まとまりを閉じて保存 → 復帰
    await edit();
    if (v === "after") await p.click(D + " .ns-rule summary");
    for (const i of await p.locator(".cond-value").all()) await i.fill("");
    if (v === "after") {
      await p.click(D + " .ns-rule summary");
      assert.equal(await p.isVisible(".cond-value"), false);
      assert.match(await p.innerText("#sysSumRule"), /判定条件 未入力/);
    }
    await p.click("#btnSaveSystem");
    assert(await p.isVisible("#systemDialogError"));
    r.focusAfterError = await active();
    if (v === "after") {
      assert(
        await p
          .locator(".cond-value")
          .first()
          .evaluate((e) => e === document.activeElement),
      );
      assert.match(await p.innerText("#sysSumRule"), /要確認/);
      assert.equal(await p.locator(D + " .ns-basic details").evaluate((d) => d.open), false);
      if (w === 1280 || w === 375) await p.screenshot({ path: `${out}/tsutsumi-after-error-${w}.png` });
    }
    await p.locator(".cond-value").first().fill("service-a.example.go.jp");
    if (v === "after") {
      assert.equal(await p.isVisible("#systemDialogError"), false);
      assert.doesNotMatch(await p.innerText("#sysSumRule"), /要確認/);
    }
    await p.click("#btnSaveSystem");
    assert.equal(await p.locator(D).evaluate((d) => d.open), false);
    // 作業3：追加。空のまま保存 → 入力して保存
    await p.click("#btnAddSystem");
    r.newBody = await body();
    if (v === "after") assert.equal(await p.locator(D + " details[open]").count(), 2);
    await p.click("#btnSaveSystem");
    r.newErrorFocus = await active();
    if (v === "after") assert.equal(r.newErrorFocus, "sysFormName");
    const x = "<img src=x onerror=alert(1)>";
    await p.fill("#sysFormName", x);
    await p.locator(".cond-value").first().fill("x.example.jp");
    if (v === "after") {
      assert.match(await p.innerText("#sysSumBasic"), /<img/);
      assert.equal(await p.locator(D + " img").count(), 0);
    }
    await p.click("#btnAddConditionRow");
    if (v === "after")
      assert(
        await p
          .locator(".cond-value")
          .last()
          .evaluate((e) => e === document.activeElement),
      );
    await p.click("#btnSaveSystem");
    r.saved = await saved();
    r.over = await over(p);
    // キーだけで開閉できるか
    if (v === "after") {
      await edit();
      await p.focus(D + " .ns-verify summary");
      await p.keyboard.press("Enter");
      assert(await p.isVisible("#btnAddTestUrlRow"));
      await p.keyboard.press("Space");
      assert.equal(await p.isVisible("#btnAddTestUrlRow"), false);
    }
    await p.context().close();
    return r;
  }
  const jobs = [];
  for (const v of ["before", "after"])
    for (const w of W)
      for (const [n, f] of [
        ["publish", publish],
        ["chrono", chrono],
        ["proxy", proxy],
      ])
        jobs.push(async () => {
          try {
            res[`${n} ${w} ${v}`] = await f(v, w);
          } catch (e) {
            errs.push(`${n} ${v} ${w}: ${e.message.split("\n").slice(0, 6).join(" | ")}`);
          }
        });
  const run = async () => {
    while (jobs.length) await jobs.shift()();
  };
  await Promise.all([run(), run(), run()]);
  for (const w of W) {
    const b = (k) => res[`${k} ${w} before`],
      a = (k) => res[`${k} ${w} after`];
    if (b("publish") && a("publish")) {
      assert.equal(b("publish").verdict, a("publish").verdict);
    }
    if (b("proxy") && a("proxy")) assert.equal(b("proxy").saved, a("proxy").saved);
  }
  // 加えた文字の明暗比
  {
    const L = (c) => {
      const v = [1, 3, 5]
        .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const C = (a, b) => {
      const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    for (const [n, a, b] of [
      ["ino 表示", "#ffffff", "#24517f"],
      ["ino 除外", "#1b1f24", "#ffffff"],
      ["hata 説明", "#55606c", "#ffffff"],
      ["tsutsumi 要確認", "#842a36", "#f4d7bd"],
      ["tsutsumi 要約", "#213b54", "#f4d7bd"],
    ]) {
      const c = C(a, b);
      assert(c >= 4.5);
      console.log("明暗比", n, c.toFixed(2));
    }
  }
  for (const k of Object.keys(res).sort()) {
    const { verdict, saved, ...r } = res[k];
    console.log(k, JSON.stringify(r));
  }
  console.log("errors", errs);
  await br.close();
  process.exitCode = errs.length ? 1 : 0;
})();
