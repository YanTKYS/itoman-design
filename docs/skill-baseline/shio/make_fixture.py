"""devlog の閲覧UI用の架空データ（基準取得用）。実在の記録は含まない。
使い方: python3 make_fixture.py <_site/data ディレクトリ>"""
import json, sys, os

repos = ["sample-portal", "field-notes", "kiosk-board", "a-very-long-repository-name-for-wrapping-check"]
def rec(date, repo, typ, title, n):
    r = {"date": date, "repo": repo, "type": typ, "title": title,
         "url": "https://example.com/%s/%d" % (repo, n), "number": None, "tag": None,
         "release_name": None, "sha": None}
    if typ == "pr": r["number"] = n
    if typ == "release": r["tag"] = "v1.%d.0" % n; r["release_name"] = "v1.%d.0" % n
    if typ == "commit": r["sha"] = "%07x" % (0xabc000 + n)
    return r

records = []
n = 1
# 同日の複数件（5件・3件・1件）と日付境界、長いタイトル
plan = [
    ("2026-12-12", [("sample-portal", "pr", "申請一覧の絞り込み条件をURLに保存する"),
                    ("field-notes", "commit", "docs: 記録の書式を整理"),
                    ("kiosk-board", "pr", "掲示の表示時間を設定から読み込む"),
                    ("sample-portal", "release", "v1 系の定期リリース"),
                    (repos[3], "pr", "とても長いタイトルの例：折り返しと三行での省略、狭い画面での読みやすさを確認するための架空の変更内容をここに書いています")]),
    ("2026-12-11", [("field-notes", "pr", "ノートの目次を自動生成する"),
                    ("kiosk-board", "commit", "fix: 時刻表示の桁ずれ"),
                    ("sample-portal", "commit", "chore: 依存関係の定期更新")]),
    ("2026-12-09", [("kiosk-board", "release", "表示端末向けの改修")]),
    ("2026-12-05", [("sample-portal", "pr", "受付票の印刷レイアウトを調整"),
                    ("field-notes", "pr", "検索語の強調表示")]),
    ("2026-12-01", [("kiosk-board", "pr", "管理画面のフォーカス表示を改善")]),
    ("2026-11-28", [("sample-portal", "pr", "通知設定の保存範囲を明示"),
                    ("field-notes", "commit", "docs: 月次のまとめ")]),
    ("2026-11-15", [("kiosk-board", "commit", "feat: 夜間モード")]),
]
for date, items in plan:
    for repo, typ, title in items:
        records.append(rec(date, repo, typ, title, n)); n += 1

def latest(name):
    for r in records:
        if r["repo"] == name: return r
    return None

data = {
    "schema": 1, "generated_at": "2026-12-13T08:00:00+09:00",
    "collected": {"today": "2026-12-12", "yesterday": "2026-12-11"},
    "months": ["2026-12", "2026-11"],
    "repositories": [{"name": r, "full_name": "example/" + r, "url": "https://example.com/" + r,
                      "latest": latest(r)} for r in repos],
    "records": records,
}
out = sys.argv[1]
json.dump(data, open(os.path.join(out, "devlog.json"), "w"), ensure_ascii=False, indent=1)
json.dump({"schema": 1, "notes": []}, open(os.path.join(out, "notes.json"), "w"))
print(len(records), "records")
