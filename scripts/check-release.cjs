// サイトが開く Skill が正式に配布済みか、公開前に GitHub で確かめる。読み取りだけを行う。
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const repo = process.env.GITHUB_REPOSITORY ?? "YanTKYS/itoman-design";
// 画面と同じ skillUrl() を使い、実際に表示するリンクを調べる。
const { skillRelease, links } = vm.runInNewContext(
  readFileSync(join(__dirname, "../systems/catalog.js"), "utf8") +
    ";({ skillRelease, links: civicSystems.filter((d) => !d.development).map(skillUrl).filter(Boolean) })",
);

function stop(message) {
  console.log(`::error::${message}`);
  process.exit(1);
}
function api(path) {
  try {
    const out = execFileSync("gh", ["api", `repos/${repo}/${path}`], {
      encoding: "utf8",
      maxBuffer: 1 << 26,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return JSON.parse(out);
  } catch (error) {
    if (/HTTP 404/.test(error.stderr)) return null;
    stop(`GitHub で確認できませんでした（${path}）: ${error.stderr || error.message}`);
  }
}

// ドラフトはこの API では見つからず、未公開として扱われる。
const release = api(`releases/tags/${skillRelease}`);
if (!release || release.draft || release.prerelease)
  stop(
    `${skillRelease} の正式な Release がありません。先に Actions → Release skills を実行してください。サイトは公開していません。`,
  );
if (!api(`git/ref/tags/${skillRelease}`))
  stop(`タグ ${skillRelease} がありません。サイトは公開していません。`);
const tree = api(`git/trees/${skillRelease}?recursive=1`);
if (!tree || tree.truncated)
  stop(`タグ ${skillRelease} のファイル一覧を確認できませんでした。`);
const files = new Set(tree.tree.map((f) => f.path));
const base = `https://github.com/YanTKYS/itoman-design/blob/${skillRelease}/`;
const missing = links.filter(
  (url) => !url.startsWith(base) || !files.has(url.slice(base.length)),
);
if (!links.length || missing.length)
  stop(`${skillRelease} にない Skill を参照しています: ${missing.join(" ")}`);
console.log(`OK: ${skillRelease} / Skill ${links.length}件`);
