# GitHub の表示設定とリリース（管理者向け）

About と Social preview は管理者が GitHub の設定画面で更新します。マージだけでは変わりません。[v0.4.0](https://github.com/YanTKYS/itoman-design/releases/tag/v0.4.0) で全30件を正式配布しています。以下の説明と画像を設定画面で確認してください。

## About

[リポジトリのトップ](https://github.com/YanTKYS/itoman-design)で About の歯車を開き、次の内容を確認して「Save changes」で保存します。

- **Description** の案は「糸満意匠室｜糸満の風土を題材にした個人の非公式な行政UIデザイン研究。30案・実用120画面を比較でき、Webアプリ向けのAgent Skillsを30件配布しています。」
- **Topics** は `agent-skills`、`ui-design`、`design-system`、`claude-code`、`codex`、`web-ui` を一つずつ入力します。
- **Website（Homepage）** は既存の `https://yantkys.github.io/itoman-design/` を維持します。Pages の公開元やドメインを変更する必要はありません。

## Social preview

[共有用 PNG](./images/social-preview.png) を原寸（1280 × 640 px）でダウンロードします。「Settings」→「General」→「Social preview」→「Edit」→「Upload an image…」から選び、プレビューで名称と非公式研究の表記が読めることを確認します。

![糸満意匠室。糸満の風土から考える行政UI、デザイン比較と30 Agent Skills。個人による非公式のデザイン研究。](./images/social-preview.png)

画像の「30 Agent Skills」は v0.4.0 の収録数です。v0.2.0・v0.3.0 は25件、v0.1.0 は18件でした。この画像は共有カード用に文字と幾何図形で作成しました。既存の図版や自治体の標章は使用していません。画像は MIT の対象外で、Skill 専用 ZIP にも含めません。

## 正式リリース

1. 全 Skill の `metadata.version` を同じ `X.Y.Z` にそろえ、README の「配布版の版番号は `vX.Y.Z`」と固定版の参照例、[使い方](./guide.md#skill-の導入と更新)の取得・ZIP 作成例、CHANGELOG の `## [X.Y.Z] - YYYY-MM-DD` と本文を更新します。レビュー後に main へマージし、Validate skills の成功を確認します。
2. GitHub の **Actions → Release skills → Run workflow** で **main** を選んで実行します。実行時のコミットに対して検証と ZIP 作成を行い、同名タグ・Release（ドラフトを含む）がなければタグを作成し、ドラフトに ZIP を添付して公開します。push だけでは公開されません。
3. [Tags](https://github.com/YanTKYS/itoman-design/tags) の対象コミットが実行時の SHA と一致すること、[Releases](https://github.com/YanTKYS/itoman-design/releases) のタイトル・本文を確認します。添付の `itoman-design-skills-vX.Y.Z.zip` をダウンロードし、[ZIP の一覧確認](./guide.md#skill-専用-zip-の作成)で各案の `SKILL.md` と `LICENSE` だけが入っていることを確認します。

4. Release の公開とタグの存在を確認してから、別の PR で `systems/catalog.js` 冒頭の `skillRelease` を新しいタグに更新します。その版に初めて収録された案は `development: true` を外し、`addedIn` に初回の配布タグを記録します。比較サイトの各案のリンクとギャラリーの版表記を確認し、README・使い方の固定参照と取得例、開発版・準備中の案内も更新します。公開前のタグを指定するとリンク切れになるため、手順 1 のリリース準備の PR では公開済みのタグを維持します。

失敗時は Actions の失敗ステップのログと Tags・Releases のドラフトや添付を確認してください。途中で作成されたタグやドラフトは残ります。同名のものがあると再実行も停止するため、状態を確認してから管理者が対応を判断します。
