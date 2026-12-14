// nonpaper の主催者画面を ASP.NET なしで開くためのモック（架空の会議・資料のみ）。
// 環境変数 NP_ROOT に wwwroot のパスを渡す。
const fs = require('fs'), path = require('path');
module.exports = async (page) => {
  const root = process.env.NP_ROOT;
  const event = { id: 'evt1', title: '第2回 地域交通の検討会（架空）', description: '資料は会議の前日までに登録します。',
    startsAt: '2026-12-20T10:00:00+09:00', endsAt: '2026-12-20T11:30:00+09:00', status: 'Draft',
    documents: [1, 2, 3, 4, 5, 6].map(i => ({ id: 'doc' + i, title: `資料${i} 検討事項の整理（架空）`, order: i, fileName: `doc${i}.pdf`, size: 120000 * i })) };
  await page.route('http://nonpaper.test/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/api/')) return route.fulfill({ contentType: 'application/json', body: JSON.stringify(event) });
    const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    const type = file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8';
    return route.fulfill({ contentType: type, body: fs.readFileSync(file) });
  });
};
