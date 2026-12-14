// Additional checks at the same intermediate width for all implementations.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const [id, dir] = process.argv.slice(2);
const cfg = require(dir + '/config.json');

async function check(page) {
  const c = page.locator.bind(page);
  const go = path => page.goto(cfg.base + path, { waitUntil: 'networkidle' });
  if (cfg.mock) await require(dir + '/mock.js')(page, cfg.views[0]);
  if (id === 'seimon') {
    // Fixture for creation, then a real query key and lower-case status for management.
    await page.route('**/api/events', route => {
      assert.equal(route.request().postDataJSON().title, '架空会議');
      return route.fulfill({ json: { event: { id: 'evt1' }, managementToken: 'dummy' } });
    });
    await go('index.html');
    const starts = await c('#starts').boundingBox(), ends = await c('#ends').boundingBox();
    console.log('datetime width, vertical offset', starts.width, ends.y - starts.y);
    await c('#create button').last().press('Enter');
    console.log('invalid focus', await page.evaluate(() => document.activeElement.id));
    await c('#title').fill('架空会議');
    await c('#starts').fill('2026-12-20T10:00');
    await c('#ends').fill('2026-12-20T11:00');
    await c('#create button').last().press('Enter');
    await c('#result').waitFor({state:'visible'});
    assert.match(await c('#uploadLink').getAttribute('href'), /event=evt1/);
    await page.route('**/api/events/evt1/manage', route => route.fulfill({ json: {
      id:'evt1', title:'架空会議', startsAt:'2026-12-20T10:00:00Z',
      endsAt:'2026-12-20T11:00:00Z', documents:[], status:'draft'
    }}));
    await go('manage.html?event=evt1&token=dummy');
    const publish = c('[data-status=published]');
    assert.ok(await publish.isVisible() && await publish.isEnabled());
  } else if (id === 'kikubatake') {
    await go(cfg.views[0].path);
    const inputs = c('#date-inputs input:checked');
    const values = () => inputs.evaluateAll(nodes => nodes.map(n => n.value));
    const before = await values();
    assert.equal(before.length, 6);
    await inputs.first().press('ArrowRight');
    const after = await values();
    assert.notEqual(after[0], before[0]);
    assert.deepEqual(after.slice(1), before.slice(1));
    const posted = page.waitForResponse(r => r.url().includes("mode=update"));
    await c('#btn-submit').press('Enter');
    await posted;
    assert.equal(new URLSearchParams(page.__posts[0]).get('answers'), after.join(','));
  } else if (id === 'shio') {
    await go(cfg.views[0].path);
    const filter = c('.controls select').nth(2);
    await filter.selectOption('pr');
    const list = () => c('.results a').allTextContents();
    const shown = await list();
    assert.ok(shown.length > 0 && shown.length < 12);
    await c('#theme-select').selectOption('shore');
    await page.reload({waitUntil:'networkidle'});
    assert.equal(await filter.inputValue(), 'pr');
    assert.deepEqual(await list(), shown);
    assert.equal(await c('html').getAttribute('data-theme'), 'shore');
    await c('#theme-select').selectOption('');
    assert.equal(await c('html').getAttribute('data-theme'), null);
  } else if (id === 'bibi') {
    await go(cfg.views[0].path);
    const minutes = () => page.evaluate(() => window.__store.settings.checkIntervalMinutes);
    await c('input[name=checkIntervalMinutes][value="10"]').press('Space');
    await c('#saveConnectionButton').press('Enter');
    await c('#testNotificationButton').press('Enter');
    assert.equal(await minutes(), 5);
    await c('#saveButton').press('Enter');
    await page.waitForFunction(() => window.__store.settings.checkIntervalMinutes === 10);
  }
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page = await browser.newPage({viewport:{width:820,height:900}});
    page.setDefaultTimeout(4000);
    page.on('pageerror', err => { console.error(err); process.exitCode = 1; });
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    session.on('Network.responseReceived', ({response}) => {
      if (response.status >= 400) console.log(response.status, response.url);
    });
    await check(page);
    console.log(id, 'OK');
  } finally { await browser.close(); }
})();
