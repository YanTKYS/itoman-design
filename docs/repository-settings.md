# GitHub の表示設定とリリース（管理者向け）

About と Social preview は管理者が GitHub の設定画面で更新します。マージだけでは変わりません。v0.4.0 から全30件を正式配布しています。以下の説明と画像を設定画面で確認してください。

## About

[リポジトリのトップ](https://github.com/YanTKYS/itoman-design)で About の歯車を開き、次の内容を確認して「Save changes」で保存します。

- **Description** の案は「糸満意匠室｜糸満の風土を題材にした個人の非公式な行政UIデザイン研究。30案・実用120画面を比較でき、Webアプリ向けのAgent Skillsを30件配布しています。」
- **Topics** は `agent-skills`、`ui-design`、`design-system`、`claude-code`、`codex`、`web-ui` を一つずつ入力します。
- **Website（Homepage）** は既存の `https://yantkys.github.io/itoman-design/` を維持します。公開方法は[Pages の設定](#pages-の設定初回だけ)を参照してください。

## Social preview

[共有用 PNG](./images/social-preview.png) を原寸（1280 × 640 px）でダウンロードします。「Settings」→「General」→「Social preview」→「Edit」→「Upload an image…」から選び、プレビューで名称と非公式研究の表記が読めることを確認します。

![糸満意匠室。糸満の風土から考える行政UI、デザイン比較と30 Agent Skills。個人による非公式のデザイン研究。](./images/social-preview.png)

画像の「30 Agent Skills」は v0.4.0 の収録数です。v0.2.0・v0.3.0 は25件、v0.1.0 は18件でした。この画像は共有カード用に文字と幾何図形で作成しました。既存の図版や自治体の標章は使用していません。画像は MIT の対象外で、Skill 専用 ZIP にも含めません。

## Pages の設定（初回だけ）

比較サイトは、管理者が Actions から公開します。「Settings」→「Pages」→「Build and deployment」→「Source」を **GitHub Actions** にします。

「Deploy from a branch」のままだと、main が変わるたびにリポジトリ全体が公開され、未公開のタグへのリンクが表示されることがあります。この設定では「サイトを公開」は公開せずに止まります。切り替えた後も、次に「サイトを公開」を実行するまで、前の内容が残ることがあります。

## 正式リリース

修正・版・カタログ・文書を1つの PR にまとめ、**マージ → Release skills → サイトを公開** の順に進めます。リンクを切り替えるための後続の PR は要りません。

1. リリースする PR で、全 Skill の `metadata.version` を同じ `X.Y.Z` にし、`systems/catalog.js` 冒頭の `skillRelease` を `vX.Y.Z` にします。CHANGELOG に `## [X.Y.Z] - YYYY-MM-DD` と本文を書きます。初めて収録する案は `development: true` を外し、`addedIn` に `vX.Y.Z` を記録します。README と[使い方](./guide.md#skill-の導入と更新)の最新版の案内は Releases を指すため、版ごとの書き換えは不要です。未公開のタグや ZIP への直接リンクは書きません。レビュー後に main へマージし、Validate skills の成功を確認します。
2. **[Release skills](https://github.com/YanTKYS/itoman-design/actions/workflows/release.yml) → Run workflow** で **main** を選んで実行します。実行時のコミットに対して検証と ZIP 作成を行い、同名タグ・Release（ドラフトを含む）がなければタグを作成し、ドラフトに ZIP を添付して公開します。push だけでは公開されません。
3. [Tags](https://github.com/YanTKYS/itoman-design/tags) の対象コミットが実行時の SHA と一致すること、[Releases](https://github.com/YanTKYS/itoman-design/releases) のタイトル・本文を確認します。添付の `itoman-design-skills-vX.Y.Z.zip` をダウンロードし、[ZIP の一覧確認](./guide.md#skill-専用-zip-の作成)で各案の `SKILL.md` と `LICENSE` だけが入っていることを確認します。
4. 次の手順で[サイトを公開](#サイトの公開)します。

失敗時は Actions の失敗ステップのログと Tags・Releases のドラフトや添付を確認してください。途中で作成されたタグやドラフトは残ります。同名のものがあると再実行も停止するため、状態を確認してから管理者が対応を判断します。

## サイトの公開

1. **[サイトを公開](https://github.com/YanTKYS/itoman-design/actions/workflows/pages.yml) → Run workflow** で **main** を選んで実行します。`skillRelease` の正式な Release とタグ、各案の `SKILL.md` がそろっていることを確かめてから、実行時のコミットを公開します。未公開の版を指していれば、公開せずに止まります。
2. [比較サイト](https://yantkys.github.io/itoman-design/)で、一覧の版表記と「設計と部品」の Skill へのリンクを確認します。反映に数分かかることがあります。

サイトだけを直した場合は、版を変えずにマージし、「サイトを公開」だけを実行します。
