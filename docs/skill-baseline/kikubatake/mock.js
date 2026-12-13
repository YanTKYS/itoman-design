// chouseisan の default.aspx を ASP.NET なしで開くためのモック（架空のイベント・参加者のみ）。
// 環境変数 KIKU_ASPX に default.aspx、KIKU_JQUERY に jquery-3.6.0.min.js のパスを渡す。
const fs = require('fs');
module.exports = async (page, view) => {
  const aspx = fs.readFileSync(process.env.KIKU_ASPX, 'utf8');
  const html = aspx.slice(aspx.indexOf('<!DOCTYPE html>'))
    .replace(/<%=\s*Server\.HtmlEncode\(UserDisplayName\)\s*%>/g, '企画課 糸満 花子（架空）')
    .replace(/<%=\s*System\.Web\.HttpUtility\.JavaScriptStringEncode\(UserDisplayName\)\s*%>/g, '企画課 糸満 花子（架空）');
  const locked = !!(view && /locked/.test(view.name));
  const event = { status: 'ok', title: '第3回 窓口改善の打合せ（架空）', locked, isOwner: true,
    dates: ['12/14(月) 10:00', '12/14(月) 13:30', '12/15(火) 10:00', '12/16(水) 15:00', '12/17(木) 10:00', '12/18(金) 13:30'],
    participants: [
      { name: '総務課 山田 一郎（架空）', answers: [2, 1, 0, 2, 2, 1], comment: '午後は移動があります' },
      { name: '企画課 糸満 花子（架空）', answers: [2, 2, 1, 0, 2, 2], comment: '' },
      { name: '情報課 佐藤 次郎（架空）', answers: [0, 2, 2, 2, 1, 0], comment: '' },
      { name: '市民課 鈴木 三郎（架空）', answers: [1, 0, 2, 2], comment: '候補追加前の回答' },
      { name: '財政課 高橋 四子（架空）', answers: [2, 2, 2, 0, 0, 1], comment: '長いコメントの例：14日は午前に別の会議が入る可能性があります' } ] };
  page.__posts = [];
  await page.route('http://chouseisan.test/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('jquery-3.6.0.min.js'))
      return route.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(process.env.KIKU_JQUERY) });
    const mode = url.searchParams.get('mode');
    if (mode === 'load') return route.fulfill({ contentType: 'application/json', body: JSON.stringify(event) });
    if (mode) { page.__posts.push(route.request().postData()); return route.fulfill({ contentType: 'application/json', body: '{"status":"ok"}' }); }
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
};
