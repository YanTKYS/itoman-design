# AGENTS.md

糸満意匠室は、糸満の風土に着想を得た**個人による非公式の行政 UI デザイン研究**です。公式サイトの再設計や市の事業ではありません。詳細は [README](./README.md)、[使い方](./docs/guide.md)、[GitHub の設定とリリース](./docs/repository-settings.md)を正とし、ここでは作業時の固有ルールだけを定めます。

## 守ること

- 画面のデータは**架空**に限ります。実在の個人情報を使わず、申請の送信や個人情報の収集を実装しません。
- 構成は区別して扱います。`individual/` と `app.js`・`style.css` は個別研究30案、`systems/` は比較サイトの統一30案、`skills/` はAgent Skills 30件（正式配布25件・開発版5件）です。ほかの領域へ変更を広げません。
- 各 Skill は単独で使えるよう、`SKILL.md` と `LICENSE` だけで完結させます。版は全案で共通の `metadata.version` で、タグ `vX.Y.Z`、`systems/catalog.js` の `skillRelease` と合わせて管理します。版の更新、タグ、Release は依頼がない限り扱いません（[手順](./docs/repository-settings.md#正式リリース)）。
- `assets/`・`systems/` の図版と README 用画像は MIT の対象外で、権利が未確認です。Skill に同梱せず、新たな素材を足すときも出所と権利を確認します（[ライセンス](./README.md#ライセンス)）。
- 公式な表現を避けます。市の承認や糸満市の公式デザインと受け取れる記述、未検証の効果の断定を入れません。

## 作業の進め方

- 依頼の範囲を守り、頼まれていない再設計・依存追加・規則の増設をしません。比較サイトは `python3 -m http.server 3000` で確認します（ビルド不要）。
- `skills/` や `systems/catalog.js` を変えたら `python3 scripts/validate-skills.py` を実行します（[開発と検査](./docs/guide.md#開発と検査)）。CI も同じ検査をします。
- 利用者に見える変更は [CHANGELOG](./CHANGELOG.md) の既存の書き方に従います。確認できなかったことは、推測で補わず PR に書きます。
- この `AGENTS.md` は配布物ではありません。Skill 専用 ZIP には含めません。
