# 糸満意匠室

糸満市の海・暮らし・文化を行政向け画面の設計に生かす、個人の非公式なデザイン研究です。お知らせと相談予約は架空の共通データを使い、個人情報の収集や申請の送信は行いません。各案の図版はこの試作のために制作しました。

[比較サイトを開く](https://yantkys.github.io/itoman-design/) · [25案と使い方](#agent-skills) · [検証結果](#検証結果) · [研究資料](./docs/design-research.md) · [ライセンス](#ライセンス) · [変更履歴](./CHANGELOG.md)

## 比較サイト

[個別研究25案](https://yantkys.github.io/itoman-design/#collection)では、同じお知らせ3件と相談予約を使って、情報の見せ方や選び方を比べられます。各画面の上部から別の案に切り替えられます。

[統一デザインシステム25案](https://yantkys.github.io/itoman-design/#systems)では、一つの設計を複数の画面で試せます。25案すべてに実用4画面があり、[Agent Skills](#agent-skills) で各案の設計を参照できます。

- **初期試作75画面**（25案）。図版から開き、市民向けの予約、職員向けの受付6件の絞り込み、設計と部品を確認できます。予約の入力は受付データに追加されません。
- **実用100画面**（25案）。「実用画面」からポータルを開き、分野を選んで電子申請の確認・修正まで進めます。庁内の受付台帳で架空の96件から1件を選び「状態を反映」を押すと、ダッシュボードの集計も変わります。案を切り替えても入力・検索条件・期間は残り、再読み込みで初期状態に戻ります。

### 目的から探して2案を比べる

1. 名称・モチーフ・設計思想・用途を検索し、目的で絞り込みます。「日付」「表示密度」「条件の集約」などの特徴でも探せます。各案の「4画面の適性を見る」で用途と制約を読み、画面別のリンクから試せます。
2. 25案から「比較に追加」で2案を選び、「2案を比較」を押します。迷ったら「目的別の選び方」で「重視すること」を選ぶと、8目的・15判断例から候補と違いが分かります。「この2案を比較」で該当場面を開くと、開始条件と試す操作が表示されます。ガイドは検索結果にかかわらず候補を示し、手動の選択は変えません。
3. 実用4画面・9場面を切り替え、同じ条件で操作します。PCでは片方を広げられ、狭い画面では案名で切り替えられます。

- 案の表示切替や拡大では操作を維持します。「条件に戻す」と画面・場面の変更で両案を設定し直します。
- 比較ダイアログには「比較URL」があり、「比較URLをコピー」で共有できます（例：`https://yantkys.github.io/itoman-design/?compare=blue,arasaki&scene=error#systems`）。共有されるのは2案（左右の順序）と場面だけです。入力値・操作の途中経過・片側の拡大・検索条件は含まれず、URLを開くと同じ2案が場面の開始条件から表示されます。案ID・場面が不正なURLは開かず、理由を示して通常の一覧に戻ります。
- 「通常画面」は比較中の入力を引き継がず、別タブで初期状態から開きます。「一覧に戻る」で比較中の操作は消え、選んだ2案と検索条件は残ります。

## Agent Skills

統一25案の設計を別のWebアプリに適用するための手順です。案名から設計画面と出典、右端から単独で使える `SKILL.md` を開けます。用途と制約は個人研究での見立てです。

**配布版の版番号は `v0.3.0` で、全25案が対象です。** 末尾の7案（美々の水平線〜三村のハーレー）は v0.2.0 で追加しました。v0.1.0 は先頭の18案を対象とした初回の配布版です。

| 案 | 用途の例 | 主な制約 | Skill |
| --- | --- | --- | --- |
| [青紋](https://yantkys.github.io/itoman-design/systems/?theme=blue&view=guide) | 工程を順に進める申請 | 複数の用件を行き来する手掛かりは少なめ。 | [`itoman-seimon-ui`](./skills/itoman-seimon-ui/SKILL.md) |
| [花垣](https://yantkys.github.io/itoman-design/systems/?theme=hedge&view=guide) | 用件ごとに探せる案内や受付票 | 離れたカードの数値は見比べにくい。 | [`itoman-hanagaki-ui`](./skills/itoman-hanagaki-ui/SKILL.md) |
| [真壁の地平](https://yantkys.github.io/itoman-design/systems/?theme=horizon&view=guide) | 列を追って照合する台帳や集計 | 狭い画面では列が折り返される。 | [`itoman-makabe-ui`](./skills/itoman-makabe-ui/SKILL.md) |
| [ミーカガン](https://yantkys.github.io/itoman-design/systems/?theme=lens&view=guide) | 文字の拡大や明暗差を調整したい場面 | 拡大すると一覧で見える件数が減る。 | [`itoman-miikagan-ui`](./skills/itoman-miikagan-ui/SKILL.md) |
| [ガジュマル](https://yantkys.github.io/itoman-design/systems/?theme=tree&view=guide) | 分野から担当窓口へ振り分ける案内 | 窓口をまたぐ受付順は追いにくい。 | [`itoman-gajumaru-ui`](./skills/itoman-gajumaru-ui/SKILL.md) |
| [菊畑の灯り](https://yantkys.github.io/itoman-design/systems/?theme=light&view=guide) | 日時の選択や予約分布の把握 | 候補が増えると交点の表が広がる。 | [`itoman-kikubatake-ui`](./skills/itoman-kikubatake-ui/SKILL.md) |
| [祈りの丘](https://yantkys.github.io/itoman-design/systems/?theme=peace&view=guide) | 説明を一つずつ読む手続き | 余白が広く、一覧には縦の移動が必要。 | [`itoman-mabuni-ui`](./skills/itoman-mabuni-ui/SKILL.md) |
| [潮の輪郭](https://yantkys.github.io/itoman-design/systems/?theme=tide&view=guide) | 時刻を追う予定確認や日時の修正 | 同じ分野の案件が時刻ごとに分かれる。 | [`itoman-shio-ui`](./skills/itoman-shio-ui/SKILL.md) |
| [スージグヮー](https://yantkys.github.io/itoman-design/systems/?theme=alley&view=guide) | 入力の再開や直近の受付への復帰 | 短い手続きでも道しるべが場所を取る。 | [`itoman-suji-ui`](./skills/itoman-suji-ui/SKILL.md) |
| [大綱](https://yantkys.github.io/itoman-design/systems/?theme=knot&view=guide) | 片方の条件だけの変更や同時刻の照合 | 多数の条件を一度に見渡すには不向き。 | [`itoman-ozuna-ui`](./skills/itoman-ozuna-ui/SKILL.md) |
| [まちの店先](https://yantkys.github.io/itoman-design/systems/?theme=market&view=guide) | 案内を参照しながら進める窓口相談 | 分野をまたぐ時系列はたどりにくい。 | [`itoman-ichiba-ui`](./skills/itoman-ichiba-ui/SKILL.md) |
| [琉球ガラスの器](https://yantkys.github.io/itoman-design/systems/?theme=glass&view=guide) | 必須項目の残りや完了率の確認 | 進捗の輪やカードが面積を使う。 | [`itoman-ryukyu-glass-ui`](./skills/itoman-ryukyu-glass-ui/SKILL.md) |
| [朝せりの札](https://yantkys.github.io/itoman-design/systems/?theme=auction&view=guide) | 控えの符号を手掛かりにした検索 | 符号は複数の受付に共通。個別の照合には番号も必要。 | [`itoman-asazeri-ui`](./skills/itoman-asazeri-ui/SKILL.md) |
| [道の駅の彩り](https://yantkys.github.io/itoman-design/systems/?theme=stand&view=guide) | 条件や集計指標を選んで比べる場面 | 小さな画面では候補が縦に並ぶ。 | [`itoman-michinoeki-ui`](./skills/itoman-michinoeki-ui/SKILL.md) |
| [うみふぞー](https://yantkys.github.io/itoman-design/systems/?theme=casebook&view=guide) | 記事の併読や複数の下書きの切替 | 仮置きはページ内だけ。他案に渡る申請は1件。 | [`itoman-umifuzo-ui`](./skills/itoman-umifuzo-ui/SKILL.md) |
| [シリーンカー](https://yantkys.github.io/itoman-design/systems/?theme=traces&view=guide) | 修正の影響や反映前後の差分の確認 | 比較の基準は画面ごとに異なる。 | [`itoman-shiriinka-ui`](./skills/itoman-shiriinka-ui/SKILL.md) |
| [照屋の石獅子](https://yantkys.github.io/itoman-design/systems/?theme=watch&view=guide) | 入力不備や未処理案件の優先確認 | 優先順は研究用。実際の緊急度は示さない。 | [`itoman-teruya-ui`](./skills/itoman-teruya-ui/SKILL.md) |
| [水揚げの先へ](https://yantkys.github.io/itoman-design/systems/?theme=relay&view=guide) | 受付から担当係への申し送りの確認 | 役割は架空例。実際の割当は行わない。 | [`itoman-mizuage-ui`](./skills/itoman-mizuage-ui/SKILL.md) |
| [美々の水平線](https://yantkys.github.io/itoman-design/systems/?theme=bibi&view=guide) | 読んでから選ぶ案内や短い予約 | 読む量が多いと、操作が画面の下に離れる。 | [`itoman-bibi-ui`](./skills/itoman-bibi-ui/SKILL.md) |
| [西崎の結晶](https://yantkys.github.io/itoman-design/systems/?theme=crystal&view=guide) | 表示密度を切り替えて精読と一覧を行き来する台帳 | 密度ごとに配置が変わり、位置の記憶は引き継げない。 | [`itoman-nishizaki-ui`](./skills/itoman-nishizaki-ui/SKILL.md) |
| [海ぶどうの房](https://yantkys.github.io/itoman-design/systems/?theme=budo&view=guide) | 選択条件の集約と個別解除を繰り返す手続き | 閉じた房の中身は見比べにくい。 | [`itoman-umibudo-ui`](./skills/itoman-umibudo-ui/SKILL.md) |
| [与座の水車](https://yantkys.github.io/itoman-design/systems/?theme=suisha&view=guide) | 選択肢が少ない二条件の組み合わせ | 選択肢の多い場面や表には向かない。 | [`itoman-yoza-ui`](./skills/itoman-yoza-ui/SKILL.md) |
| [荒崎の先端](https://yantkys.github.io/itoman-design/systems/?theme=arasaki&view=guide) | 終点が分かりにくい申請や処理状況の確認 | 手順が分岐すると一本の道のりで表しにくい。 | [`itoman-arasaki-ui`](./skills/itoman-arasaki-ui/SKILL.md) |
| [日日のこよみ](https://yantkys.github.io/itoman-design/systems/?theme=koyomi&view=guide) | カレンダーで日付から予約・期限・受付を探す場面 | 日付を持たない情報や多数の照合には向かない。旧暦は参考表示。 | [`itoman-koyomi-ui`](./skills/itoman-koyomi-ui/SKILL.md) |
| [三村のハーレー](https://yantkys.github.io/itoman-design/systems/?theme=hare&view=guide) | 複数の窓口の条件や処理状況の比較 | 比較対象が多いと同時に見渡せない。段階の並びは試作の見立て。 | [`itoman-hare-ui`](./skills/itoman-hare-ui/SKILL.md) |

### 版の選び方

正式配布時は対象の全案で共通の版を使い、タグ `vX.Y.Z` と各 `SKILL.md` の `metadata.version`（`X.Y.Z`）をそろえます。配布版は [Releases](https://github.com/YanTKYS/itoman-design/releases) から入手します。コピー後も取得版を確認できますが、版番号だけでは独自変更や更新の有無は分かりません。タグ以外から取得した場合はコミット SHA も控えてください。

### 固定版を直接参照する

フォルダーのコピーは不要です。上表で選んだ `SKILL.md` を GitHub で開き、`y` キーでコミットを固定した URL にして、適用範囲と一緒に指定します。ブランチ選択メニューの「Tags」で配布版を選んでから、対象の `SKILL.md` を開く方法もあります。

以下の固定例は v0.3.0 と同じ設計指示を参照します。版番号更新前のため、ファイル内の表記は 0.2.0 です。

依頼例「[この版の青紋](https://github.com/YanTKYS/itoman-design/blob/d8f25251ce67b06af33d67790e390fb8be771f0a/skills/itoman-seimon-ui/SKILL.md)を設計指示として直接参照し、登録フォームに工程ごとの残数を示してください。保存や検証は維持してください」

### フォルダーをコピーする

リポジトリまたは展開した Skill 専用 ZIP の `skills/` から、使う案を `LICENSE` ごとコピーします。以下は v0.3.0（25案）の公開後に使う例です。初回導入では対象プロジェクトのルートから一時ディレクトリに取得し、表示されたコミット SHA を控えます（Bash）。

```sh
src=$(mktemp -d)
git clone --depth 1 --branch v0.3.0 https://github.com/YanTKYS/itoman-design.git "$src"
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

各フォルダー内の指示だけで適用方針を読めます。出典リンクは参照用です。コピーや再配布の条件は[ライセンス](#ライセンス)をご覧ください。

### Skill 専用 ZIP の作成

配布版の ZIP を手元で作る場合は、対象タグをチェックアウトし、リポジトリ直下で次を実行します（v0.3.0 公開後の例）。出力先はリポジトリの外です。一覧ではディレクトリを除きます。

```sh
git archive --format=zip --output=../itoman-design-skills-v0.3.0.zip HEAD \
  'skills/itoman-*-ui/SKILL.md' 'skills/itoman-*-ui/LICENSE'
unzip -Z1 ../itoman-design-skills-v0.3.0.zip | grep -v '/$'
```

v0.3.0 では25フォルダーに `SKILL.md` と `LICENSE` が各1件、計50ファイルあることを確認します（v0.1.0 は18フォルダー・36ファイル）。各フォルダーは単独で取り出せます。GitHub が自動生成する **Source code** はリポジトリ全体のアーカイブで、[MIT の対象外](#mit-の対象外)の図版も含みます。

## 検証結果

**全25案の[独立適用検証](./docs/skill-validation.md)** では、各案の当時の固定版を21リポジトリに適用しました。25件のPRは必須修正を経た5件を含めてすべてマージ済みで、この検証をもとに17案を改訂し、8案を維持しました。

**v0.3.0 の改訂**では、全25案の[横断レビュー](./docs/skill-review.md)を経て、[改訂前の基準](./docs/skill-baseline.md)と[代表4案の改訂後の実装](./docs/skill-comparison.md)を比較しました。Astra 6.3 が使えなかったため、Codex（GPT-6）で旧版・改訂後など計10件を実装し、118件の画面計測を行いました。青紋の中間幅の入力領域、菊畑の灯りの明色テーマへの適応と一覧性、潮の輪郭の一覧性に改善が見られました。美々の水平線の保存操作までの距離や、菊畑の灯りの回答の控えの長さには課題が残ります。

各条件1回の試行で、改訂だけの効果は判定できません。全25案の改訂後の再適用は行っておらず、実機・実配備・印刷などが未確認の例もあります。設計画面の参照は任意で、各 Skill は単独で直接参照できます。正式インストール・複数案の同時導入時の選択・自動起動は未検証です（選択試験はモデル接続時に403）。

PR 作成・更新時と `main` への push 時に GitHub Actions で各 Skill の形式・版・ライセンス・参照先と一覧の対応を検査します。見た目・操作性・自動起動は検査しません。現在は `systems/catalog.js` の全25案が検査対象です。検査は配布前の main の変更にも実行され、合格しても正式配布にはなりません。手元ではリポジトリ直下で実行できます（Python 3.12）。

```sh
python3 -m pip install -r scripts/requirements.txt
python3 scripts/validate-skills.py
```

## リポジトリ構成・研究資料

[個別25案の研究資料](./docs/design-research.md)に着想、設計の特徴、制作担当、出典をまとめています。[GitHub の表示設定とリリース](./docs/repository-settings.md)は管理者向けの案内です。

共通の入口は `index.html` です。`app.js`・`style.css` は共通部分と個別5案を含み、残る20案は `individual/` にあります。統一案は `systems/`、共有図版は `assets/`、各 Skill は `skills/` にあります。

リポジトリ直下で `python3 -m http.server 3000` を実行し、ブラウザで `http://localhost:3000/` を開きます。ビルドや依存パッケージは不要です。GitHub Pages ではこのディレクトリをそのまま配信できます。

## ライセンス

比較サイトのソースコード、個別25案・統一25案の実装と設計資料（README を含む）、25件の `SKILL.md` のうち、著作者が許諾できる部分に [MIT License](./LICENSE) を適用します。糸満市の公式デザイン・事業ではなく、市の承認や第三者の権利の許諾を意味しません。

- Skill はコピー・改変・商用利用・再配布ができます。各フォルダーにルートと同じ `LICENSE` を同梱し、`SKILL.md` に `license: MIT` を記載しています。複製物や実質的な部分には著作権表示と許諾文（`LICENSE` 全文）を残してください。
- Skill からコードや素材などを取り込んだ場合は、配布する HTML のコメントや同梱ファイルなどに同じ全文を残してください。適用先アプリ全体を MIT に変更する必要はありません。

### MIT の対象外

- リポジトリの共有用画像 `docs/images/social-preview.png`。
- 地域的な着想の出典として参照した糸満市などの外部資料、引用、第三者の著作物。出典へのリンクは転載・再配布の許諾を意味しません。利用時は各資料の条件を確認してください。
- `assets/` と `systems/` の図版（SVG 20点・WebP 13点）およびソース内のインライン SVG。試作用に制作した記録があり、自作と記載された SVG もありますが、素材ごとに MIT で再配布を許諾できる根拠までは確認できていません。AI 生成の有無や生成時の利用条件も個別に特定できず、著作権や再配布権の有無は断定しません。図版は各 Skill に同梱していません。
