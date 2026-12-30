# 糸満意匠室の使い方

[意匠集に戻る](../README.md) · [比較サイト](#比較サイト) · [Skill の導入と更新](#skill-の導入と更新) · [ZIP の作成と確認](#skill-専用-zip-の作成) · [開発と検査](#開発と検査)

## 比較サイト

[個別研究30案](https://yantkys.github.io/itoman-design/#collection)では、同じお知らせ3件と相談予約を使って、情報の見せ方や選び方を比べられます。各画面の上部から別の案に切り替えられます。

[統一デザインシステム30案](https://yantkys.github.io/itoman-design/#systems)では、一つの設計を複数の画面で試せます。30案すべてに実用4画面があり、[Agent Skills](../README.md#agent-skills) で各案の設計を参照できます。

- **初期試作90画面**（30案）。図版から開き、市民向けの予約、職員向けの受付6件の絞り込み、設計と部品を確認できます。予約の入力は受付データに追加されません。
- **実用120画面**（30案）。「実用画面」からポータルを開き、分野を選んで電子申請の確認・修正まで進めます。庁内の受付台帳で架空の96件から1件を選び「状態を反映」を押すと、ダッシュボードの集計も変わります。案を切り替えても入力・検索条件・期間は残り、再読み込みで初期状態に戻ります。

### 目的から探して2案を比べる

1. 名称・モチーフ・設計思想・用途を検索し、目的で絞り込みます。「日付」「表示密度」「条件の集約」などの特徴でも探せます。各案の「4画面の適性を見る」で用途と制約を読み、画面別のリンクから試せます。
2. 30案から「比較に追加」で2案を選び、「2案を比較」を押します。迷ったら「目的別の選び方」で「重視すること」を選ぶと、8目的・18判断例から候補と違いが分かります。「この2案を比較」で該当場面を開くと、開始条件と試す操作が表示されます。ガイドは検索結果にかかわらず候補を示し、手動の選択は変えません。
3. 実用4画面・9場面を切り替え、同じ条件で操作します。PCでは片方を広げられ、狭い画面では案名で切り替えられます。

- 案の表示切替や拡大では操作を維持します。「条件に戻す」と画面・場面の変更で両案を設定し直します。
- 比較ダイアログには「比較URL」があり、「比較URLをコピー」で共有できます（例：`https://yantkys.github.io/itoman-design/?compare=blue,arasaki&scene=error#systems`）。共有されるのは2案（左右の順序）と場面だけです。入力値・操作の途中経過・片側の拡大・検索条件は含まれず、URLを開くと同じ2案が場面の開始条件から表示されます。案ID・場面が不正なURLは開かず、理由を示して通常の一覧に戻ります。
- 「通常画面」は比較中の入力を引き継がず、別タブで初期状態から開きます。「一覧に戻る」で比較中の操作は消え、選んだ2案と検索条件は残ります。

## Skill の導入と更新

### 版の選び方

**[正式配布版 v0.4.0](https://github.com/YanTKYS/itoman-design/releases/tag/v0.4.0) は全30案**を収録しています。v0.1.0 は一覧の先頭18案、v0.2.0 と v0.3.0 は美々の水平線〜三村のハーレーを加えた25案です。末尾の5案は v0.4.0 から利用できます。

正式配布時は対象の全案で共通の版を使い、タグ `vX.Y.Z` と各 `SKILL.md` の `metadata.version`（`X.Y.Z`）をそろえます。配布版は [Releases](https://github.com/YanTKYS/itoman-design/releases) から入手します。コピー後も取得版を確認できますが、版番号だけでは独自変更や更新の有無は分かりません。タグ以外から取得した場合はコミット SHA も控えてください。

### 固定版を直接参照する

フォルダーのコピーは不要です。[一覧](../README.md#agent-skills)で選んだ `SKILL.md` を GitHub で開き、`y` キーでコミットを固定した URL にして、適用範囲と一緒に指定します。ブランチ選択メニューの「Tags」で配布版を選んでから、対象の `SKILL.md` を開く方法もあります。

比較サイトでは各案の「設計と部品」にある「この案の Skill」から正式配布版を直接開けます。たとえば[港の旗じるしの設計画面](https://yantkys.github.io/itoman-design/systems/?theme=hata&view=guide)からは [v0.4.0 の itoman-hata-ui](https://github.com/YanTKYS/itoman-design/blob/v0.4.0/skills/itoman-hata-ui/SKILL.md) に移動します。

### フォルダーをコピーする

リポジトリまたは展開した Skill 専用 ZIP の `skills/` から、使う案を `LICENSE` ごとコピーします。初回導入では対象プロジェクトのルートから一時ディレクトリに取得し、表示されたコミット SHA を控えます（Bash）。

```sh
tag=v0.4.0
src=$(mktemp -d)
git clone --depth 1 --branch "$tag" https://github.com/YanTKYS/itoman-design.git "$src"
git -C "$src" rev-parse HEAD
```

`--branch` には [Releases](https://github.com/YanTKYS/itoman-design/releases) に表示されている配布版のタグを指定します。過去の版を取得する場合も同様に読み替えます。[Releases](https://github.com/YanTKYS/itoman-design/releases) の Skill 専用 ZIP を使う場合は、上の clone の代わりに ZIP を展開し、`src` に展開先の `skills/` があるディレクトリを指定します。

青紋のコピー例です。利用するツールの方だけ実行します。

**Claude Code**

```sh
mkdir -p .claude/skills
cp -R "$src/skills/itoman-seimon-ui" .claude/skills/
```

**Codex**

```sh
mkdir -p .agents/skills
cp -R "$src/skills/itoman-seimon-ui" .agents/skills/
```

新しいセッションで認識を確認します。例えば Claude Code では `/itoman-seimon-ui`、Codex では `$itoman-seimon-ui` に続けて「登録フォームに青紋を適用し、工程ごとに入力の残りを示してください」と依頼します。

**更新時**はコピー先の差分を確認し、独自変更を退避してから必要なフォルダーを `LICENSE` ごと新しい版に置き換えます。すでに適用したアプリの UI は自動更新されません。

各フォルダー内の指示だけで適用方針を読めます。出典リンクは参照用です。コピーや再配布の条件は[ライセンス](../README.md#ライセンス)をご覧ください。

### Skill 専用 ZIP の作成

ダウンロード済みの ZIP は、保存先で `unzip -Z1 itoman-design-skills-v0.4.0.zip` のように指定して一覧を確認できます。ファイル名は取得した版に合わせてください。

配布版の ZIP を手元で作る場合は、公開済みの対象タグをチェックアウトし、リポジトリ直下で次を実行します。出力先はリポジトリの外です。一覧ではディレクトリを除きます。

```sh
tag=v0.4.0
git archive --format=zip --output="../itoman-design-skills-$tag.zip" "refs/tags/$tag" \
  'skills/itoman-*-ui/SKILL.md' 'skills/itoman-*-ui/LICENSE'
unzip -Z1 "../itoman-design-skills-$tag.zip" | grep -v '/$'
```

各フォルダーに `SKILL.md` と `LICENSE` が1件ずつあることを確認します。v0.1.0 は18フォルダー・36ファイル、v0.2.0 と v0.3.0 は25フォルダー・50ファイルです。[itoman-design-skills-v0.4.0.zip](https://github.com/YanTKYS/itoman-design/releases/download/v0.4.0/itoman-design-skills-v0.4.0.zip) は30フォルダー・60ファイルです。各フォルダーは単独で取り出せます。GitHub が自動生成する **Source code** はリポジトリ全体のアーカイブで、[MIT の対象外](../README.md#mit-の対象外)の図版も含みます。

次のリリースを準備する開発者は、変更をコミットした作業ツリーで[検査用の依存関係](#開発と検査)を用意してから、次の手順で Release skills と同じ ZIP とリリース本文を確認できます。`prepare-release.py` は `HEAD` から ZIP を作り、検査したファイルと照合します。公開操作は行いません。

```sh
out=$(mktemp -d)
python3 scripts/validate-skills.py &&
  tag=$(python3 scripts/prepare-release.py "$out") &&
  unzip -Z1 "$out/itoman-design-skills-$tag.zip" | grep -v '/$'
cat "$out/notes.md"
```

## 開発と検査

共通の入口は `index.html` です。`app.js`・`style.css` は共通部分と個別5案を含み、残る25案は `individual/` にあります。統一案は `systems/`、共有図版は `assets/`、各 Skill は `skills/` にあります。

リポジトリ直下で `python3 -m http.server 3000` を実行し、ブラウザで `http://localhost:3000/` を開きます。ビルドや依存パッケージは不要です。GitHub Pages ではこのディレクトリをそのまま配信できます。

PR 作成・更新時と `main` への push 時に GitHub Actions で各 Skill の形式・版・ライセンス・参照先と一覧の対応を検査します。見た目・操作性・自動起動は検査しません。現在は `systems/catalog.js` の全30案が検査対象です。検査は配布前の main の変更にも実行され、合格しても正式配布にはなりません。手元ではリポジトリ直下で実行できます（Python 3.12）。

```sh
python3 -m pip install -r scripts/requirements.txt
python3 scripts/validate-skills.py
```

ブラウザでの回帰検査は、別途 Node.js と Playwright の Chromium を利用できる開発環境で、サーバー起動中に `node scripts/check-coast.cjs` を実行します。システムの Chromium を使う場合は `CHROMIUM=/usr/bin/chromium` を指定します。追加5案で入力の修正、状態反映、比較URLなどを操作し、既存25案は実用画面の描画を検査します。サイトの実行や Skill 検査には不要です。

正式な配布の手順は[GitHub の表示設定とリリース](./repository-settings.md#正式リリース)を参照してください。
