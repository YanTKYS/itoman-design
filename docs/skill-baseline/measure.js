// 基準取得用の計測：幅ごとに主要操作・先頭項目の位置、初期表示内の項目数、横はみ出し、コンソールエラーを記録する。
// 使い方: node measure.js <config.json> <出力ディレクトリ> <ラベル>
// config: { base, widths:[..], height, views:[{name, path, scheme, init?, before?: "JS式"}],
//           targets:{ 名前: CSSセレクター }, items: CSSセレクター }
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [cfgPath, outDir, label] = process.argv.slice(2);
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  for (const view of cfg.views) {
    for (const w of (view.widths || cfg.widths)) {
      const ctx = await browser.newContext({ viewport: { width: w, height: cfg.height || 900 },
        colorScheme: view.scheme || 'light', deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      if (cfg.mock) await require(path.resolve(path.dirname(cfgPath), cfg.mock))(page, view);
      if (view.init) await page.addInitScript(view.init);
      await page.goto(cfg.base + view.path, { waitUntil: 'networkidle' });
      if (view.before) await page.evaluate(view.before);
      await page.waitForTimeout(300);
      const m = await page.evaluate(({ targets, items, h }) => {
        const out = { targets: {}, overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth };
        for (const [k, sel] of Object.entries(targets)) {
          const el = document.querySelector(sel);
          out.targets[k] = el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
        }
        if (items) {
          const all = [...document.querySelectorAll(items)].filter(e => e.offsetParent !== null);
          out.items = all.length;
          out.itemsInFirstView = all.filter(e => e.getBoundingClientRect().bottom <= h).length;
        }
        out.pageHeight = document.documentElement.scrollHeight;
        return out;
      }, { targets: view.targets || cfg.targets, items: view.items || cfg.items, h: cfg.height || 900 });
      const file = `${label}-${view.name}-${w}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: !!view.fullPage });
      results.push({ label, view: view.name, width: w, scheme: view.scheme || 'light', ...m, errors, screenshot: file });
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, `${label}-measure.json`), JSON.stringify(results, null, 1));
  for (const r of results) console.log(r.view, r.width, JSON.stringify(r.targets), 'items', r.itemsInFirstView + '/' + r.items, 'overflowX', r.overflowX, 'errors', r.errors.length);
})();
