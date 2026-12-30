// 開発用のみ。起動済みの比較サイトをChromiumで操作する（docs/guide.md）。
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = "http://localhost:3000/";
const designs = ["ino", "hata", "nanzan", "yuhi", "tsutsumi"];
async function fits(frame) {
  assert(
    await frame.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [...document.images].every((img) => img.naturalWidth),
    ),
    frame.url(),
  );
}
async function run(p) {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.stack));
  p.setDefaultTimeout(5000);
  await p.goto(base);
  const catalog = await p.evaluate(() => civicSystems.map((d) => d.id));
  const scenes = await p.evaluate(() =>
    scenarios.map(({ id, view }) => [id, view]),
  );
  assert.equal(catalog.length, 30);
  assert.equal(scenes.length, 9);
  assert.equal(await p.locator(".study-card").count(), 30);
  assert.equal(await p.locator("#collection .card").count(), 30);
  for (const id of designs) {
    await p.click(`[data-fit="${id}"]`);
    assert.equal(
      await p
        .locator(`.selection-result details[open] a[href*="theme=${id}&"]`)
        .count(),
      4,
    );
  }
  const screen = (id, view) =>
    p.goto(base + `systems/?theme=${id}&view=${view}`);
  const key = (selector, k = "Enter") => p.locator(selector).first().press(k);
  const metric = async (frame) =>
    (await frame.locator(".metrics dd").allTextContents()).map((t) =>
      parseInt(t),
    );
  for (const width of [1280, 320]) {
    await p.setViewportSize({ width, height: 850 });
    for (const id of designs) {
      console.log(width, id);
      await p.goto(base + "?design=c-" + id);
      await fits(p);
      if (width === 320) {
        assert(await p.isHidden("#switch-list"));
        await key(".switch-toggle");
      }
      assert(await p.isVisible("#switch-list nav a"));
      await fits(p);
      assert.equal(await p.locator(".notices details").count(), 3);
      await p.selectOption("#topic", { index: 1 });
      await p.selectOption("#slot", { index: 2 });
      await key("#reserve form button:not([type=button])");
      assert(await p.isVisible("#review"));
      await key("#edit");
      for (const view of ["guide", "staff", "resident", "portal"]) {
        await screen(id, view);
        await fits(p);
        if (view === "staff") {
          await key('[data-filter="0"]');
          await key("[data-booking]");
          assert(await p.isVisible(".detail:not([hidden])"));
        }
        if (view === "resident") {
          for (const name of ["topic", "time"])
            await p.selectOption(`select[name=${name}]`, "1");
          await key("[type=submit]");
          await key("#edit");
        }
      }
      await key('[data-category="2"]');
      assert.equal(await p.locator("[data-post]").count(), 2);
      await key('[data-post="0"]');
      await key('[data-article="0"]');
      await p.selectOption("#request-way", "1");
      await p.fill("#request-people", "6");
      if (id === "tsutsumi") await key("#request summary");
      await key("#request .primary");
      assert(await p.isVisible("#err-device"));
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "request-device",
      );
      await fits(p);
      if (id === "yuhi") await key("[data-order][aria-pressed=false]");
      if (id === "hata") await key('[data-flag="fieldpeople"]', "Space");
      for (const name of ["device", "date", "time"])
        await p.selectOption("#request-" + name, "1");
      await p.fill("#request-people", "2");
      if (id === "hata")
        assert.equal(await p.locator("[data-flag]:checked").count(), 0);
      if (id === "tsutsumi") await key("#request summary");
      await key("#request .primary");
      assert.match(await p.innerText(".review"), /2人/);
      await key("[data-edit]");
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "request-field",
      );
      await p.selectOption("#request-way", "0");
      assert.equal(await p.locator("#request-device").count(), 0);
      await p.selectOption("#request-room", "0");
      await key("#request .primary");
      assert.doesNotMatch(await p.innerText(".review"), /パソコン/);
      await key('#views [href*="office"]');
      await fits(p);
      if (id === "nanzan") {
        assert.equal(await p.locator(".stones i").count(), 96);
        if (width === 320) {
          assert(await p.isHidden(".courses"));
          await key("[data-fold]");
        }
        assert(await p.isVisible(".courses"));
        await key('[data-jump="7"]');
        assert.match(await p.innerText("#found"), /85〜96/);
      }
      if (id === "yuhi") {
        await key("[data-order][aria-pressed=false]");
        assert.equal(
          await p.locator("[data-case]").first().getAttribute("data-case"),
          "S-1001",
        );
      }
      await p.fill("#case-search", "no-match");
      assert.match(await p.innerText("#found"), /ありません/);
      if (id === "ino")
        assert.match(await p.innerText(".boundary"), /対象外　96件/);
      await p.fill("#case-search", "S-6019");
      if (id === "hata") await key("[data-flag]", "Space");
      await key("[data-case]");
      await p.selectOption("#status-S-6019", "1");
      await key("[data-save]");
      assert.match(await p.innerText("#saved"), /完了/);
      if (id === "hata")
        assert.equal(await p.locator("[data-flag]:checked").count(), 0);
      await key('#views [href*="dashboard"]');
      await key('[data-period="3"]');
      assert.deepEqual(await metric(p), [54, 20, 34, 37]);
      await fits(p);
    }
  }
  await p.setViewportSize({ width: 1280, height: 900 });
  for (const [scene, view] of scenes) {
    console.log("compare", scene);
    for (const [a, b] of [
      ["ino", "hata"],
      ["nanzan", "yuhi"],
      ["tsutsumi", "blue"],
    ]) {
      const url = base + `?compare=${a},${b}&scene=${scene}#systems`;
      await p.goto(url);
      assert.equal(await p.inputValue("#share-url"), url);
      for (const id of [a, b]) {
        const frame = p
          .frames()
          .find((f) => f.url().includes("theme=" + id + "&"));
        assert(frame, url);
        await frame.waitForSelector(".practical." + view);
        await fits(frame);
        if (scene === "error")
          assert.equal(await frame.locator("[aria-invalid=true]").count(), 2);
        if (scene === "pending") assert(await frame.isVisible("#case-S-6019"));
        if (scene === "article") assert(await frame.isVisible("#post-0"));
        if (scene === "review") assert(await frame.isVisible(".review"));
        if (scene === "category")
          assert.equal(await frame.locator("[data-post]").count(), 2);
        if (scene === "revision")
          assert.equal(await frame.inputValue("#request-device"), "1");
        if (scene === "search")
          assert.equal(await frame.inputValue("#case-search"), "オンライン");
        if (view === "dashboard")
          assert.equal((await metric(frame))[1], scene === "updated" ? 20 : 19);
      }
    }
  }
  for (const id of catalog.filter((id) => !designs.includes(id))) {
    for (const view of ["portal", "apply", "office", "dashboard"]) {
      await screen(id, view);
      assert(await p.isVisible(".practical." + view), p.url());
    }
  }
  assert.deepEqual(errors, []);
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    await run(await browser.newPage());
    console.log("OK");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
