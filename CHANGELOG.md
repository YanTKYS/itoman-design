# 変更履歴

## 比較サイトの更新 - 2026-12-30

- 比較サイトの全30案から、[正式配布版 v0.4.0](https://github.com/YanTKYS/itoman-design/releases/tag/v0.4.0) の各 `SKILL.md` を直接開けるようにしました。README と導入ガイドの参照例・取得手順も同じ版に更新しました。

## [0.4.0] - 2026-12-30

[イノーの内と外、港の旗じるし、南山の石列、南浜の夕映え、糸満の包み](https://github.com/YanTKYS/itoman-design/blob/main/docs/design-research.md#issue-99)の5件を加え、全30案の Agent Skills を収録しました。糸満の風土に着想を得た個人の非公式研究です。

- 各案の `metadata.version` は `0.4.0` です。既存25件の設計指示は v0.3.0 から変更していません。
- Skill 専用 ZIP は30フォルダーの `SKILL.md` と MIT の `LICENSE`（計60ファイル）のみです。[図版や外部資料](https://github.com/YanTKYS/itoman-design#mit-の対象外)は含みません。
- 比較サイトは個別研究30案・統一30案となり、実用120画面を同じ9場面で比較できます。目的別の判断例は18組です。
- 追加5件は[既存25件の独立適用検証](https://github.com/YanTKYS/itoman-design/blob/main/docs/skill-validation.md)の対象外です。

## [0.3.0] - 2026-12-14

全25案の Agent Skills の設計指示を改訂しました。案の追加はありません。

- 各案の核となる構造と操作を明記し、既存の画面や部品に合う範囲だけを適用しやすくしました。
- 広幅・中間幅・狭幅で、入力や主要操作までの距離と一覧で見える範囲を適用前後で比べ、変化や未確認点を報告するようにしました。
- 既存の明暗・高コントラスト設定を保つための色の調整方法と、補助色の用途を明確にしました。
- 日時、現在地、二条件、比較の4組で、用途が似た7案の使い分けを補いました。

[代表4案の比較結果と残る課題](https://github.com/YanTKYS/itoman-design/blob/main/docs/skill-comparison.md)も公開しています。

## [0.2.0] - 2026-12-14

Agent Skills の配布対象を統一25案に広げました。引き続き個人の非公式研究で、画面は架空のデータで操作を試すためのものです。

### 比較サイト

- 個別研究・統一デザインシステムとも25案になりました。統一案は初期試作3画面（計75画面）と実用4画面（計100画面）をすべての案で用意し、25案から2案を選んで9場面で比べられます。
- 目的別の選び方を全25案に対応させ、8目的・15判断例から候補と比較場面を開けます。

### Agent Skills

- 美々の水平線・西崎の結晶・海ぶどうの房・与座の水車・荒崎の先端・日日のこよみ・三村のハーレーの7 Skill を追加し、統一25案すべてを単独で使えるようにしました。全案の `metadata.version` は `0.2.0` です。
- [独立適用検証](https://github.com/YanTKYS/itoman-design/blob/main/docs/skill-validation.md)では、追加7案も改訂前の固定版を直接参照して適用しました。累計は21リポジトリ・25件で、すべてマージ済み（うち5件は必須修正を経た）です。結果をもとに累計17案の指示を改訂し、8案を維持しました。
- 部分適用を含み、実機・公開環境・印刷などが未確認の例があります。改訂後の再適用・正式インストール・自動起動は未検証です。
- Skill 専用 ZIP は25フォルダーの `SKILL.md` と MIT の `LICENSE`（計50ファイル）のみを収めます。図版や外部資料は引き続き [MIT の対象外](https://github.com/YanTKYS/itoman-design#ライセンス)です。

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
