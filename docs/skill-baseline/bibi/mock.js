// desknet's noticer の設定画面を通常のページとして開くための chrome.* モック（架空データのみ）。
module.exports = async (page) => {
  await page.addInitScript(() => {
    const topic = (i, name, enabled) => ({ id: 'topic-' + i, enabled, name,
      url: `https://groupware.example.invalid/scripts/dneo/zforum.exe#cmd=forumalist&fid=1${i}&tid=2${i}`,
      forumId: '1' + i, topicId: '2' + i, firstCheckDone: true, migrationRequired: false });
    const store = { settings: { monitorUrl: 'https://groupware.example.invalid/scripts/dneo/zforum.exe?cmd=forumlist',
      checkIntervalMinutes: 5, desktopNotificationsEnabled: true, showAuthorInBody: true, showBodyPreviewInBody: false,
      sessionExpiredNotifyEnabled: false, settingsVersion: 2,
      topics: [topic(1, '庁内の連絡（架空）', true), topic(2, '施設予約のお知らせ（架空）', true),
               topic(3, '研修の案内（架空）', false), topic(4, 'システム保守の予定（架空）', true)] } };
    window.__store = store;
    window.confirm = () => true;
    window.chrome = {
      storage: { local: { async get(k) { return typeof k === 'string' ? { [k]: store[k] } : { ...store }; },
                          async set(o) { Object.assign(store, JSON.parse(JSON.stringify(o))); } } },
      permissions: { async contains() { return true; }, async request() { return true; } },
      runtime: { async sendMessage(m) { return { ok: true, status: 'ok', message: 'テスト（モック）' }; }, lastError: null }
    };
  });
};
