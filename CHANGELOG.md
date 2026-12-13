# 変更履歴

## [0.1.0] - 2026-12-13

糸満意匠室は、糸満市の海・暮らし・文化から行政向け画面の設計を考える個人の非公式研究です。画面は架空のデータで操作を試すためのもので、糸満市の公式デザインや実際の申請窓口ではありません。

### 比較サイト

- [個別研究20案と統一18案を比較](https://yantkys.github.io/itoman-design/)。統一案ごとに初期試作3画面（計54画面）と、ポータル・電子申請・受付台帳・ダッシュボードの実用画面（計72画面）を用意しました。
- 名称や用途で検索し、[目的別の選び方](https://yantkys.github.io/itoman-design/#systems)から候補を絞れます。2案を同じ条件で操作し、9場面で違いを確かめられます。

### Agent Skills

- 統一18案をそれぞれ単独で使えます。[一覧と使い方](https://github.com/YanTKYS/itoman-design#agent-skills)から1案を選び、固定版の `SKILL.md` を直接参照するか、フォルダーを `LICENSE` ごとコピーしてください。
- [独立適用検証](https://github.com/YanTKYS/itoman-design/blob/main/docs/skill-validation.md)では、改訂前の固定版を直接参照し、17リポジトリで18件を検証しました。一部は部分適用で、IIS実機やブラウザ・印刷表示が未確認の例があります。結果をもとに11案の指示を改訂し、一覧性を保つ方法や保存状態の扱いなどを補いました。改訂後の再適用・正式インストール・自動起動は未検証です。
- 全案の `metadata.version` を `0.1.0` に統一し、GitHub Actions で Skill の形式・版・ライセンス・README とカタログの整合性を自動検証します。
- Skill 専用 ZIP は各案の `SKILL.md` と MIT の `LICENSE` のみを収める構成です。GitHub の自動生成 **Source code** には図版も含まれます。SVG・WebP・インライン SVG や外部資料は [MIT の対象外](https://github.com/YanTKYS/itoman-design#ライセンス)です。
