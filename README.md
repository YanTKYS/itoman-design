# 糸満意匠室

糸満市の海・暮らし・文化を行政向け画面の設計に生かす、個人の非公式なデザイン研究です。お知らせと相談予約は架空の共通データを使い、個人情報の収集や申請の送信は行いません。各案の図版はこの試作のために制作しました。

[比較サイトを開く](https://yantkys.github.io/itoman-design/) · [目的別の選び方](#目的別の選び方issue-35) · [18案と使い方](#統一案を別のwebアプリで使うagent-skills) · [検証結果](./docs/skill-validation.md) · [ライセンス](#ライセンス) · [変更履歴](./CHANGELOG.md)

## ディレクトリ構成

共通の入口はルートの `index.html` です。`app.js`・`style.css` は共通処理・スタイルと初期の Astra 6.2 の5案を兼ねます。ほかの個別15案は `individual/`、統一18案は `systems/`、単独で使える Agent Skill は `skills/` にあります。`assets/` の図版は個別案と統一案で共有します。

## 閲覧方法

リポジトリ直下で `python3 -m http.server 3000` を実行し、ブラウザで `http://localhost:3000/` を開きます。ビルドや依存パッケージは不要です。GitHub Pages ではこのディレクトリをそのまま配信できます。

### 目的から探して2案を比べる（Issue #33）

トップで名称・モチーフ・設計思想・用途を検索し、目的でも絞り込めます。図版から初期試作、「実用画面」からポータルへ進めます。用途と制約は個人研究での見立てです。

「比較に追加」で2案を選び、「2案を比較」を押します。4画面・9場面を切り替え、同じ架空の条件でそれぞれ操作できます。PCでは片方を広げられ、狭い画面では案名で切り替えます。

- 案の表示切替や拡大では操作を維持します。「条件に戻す」と画面・場面の変更で両案を設定し直します。
- 「通常画面」は比較中の入力を引き継がず、別タブで初期状態から開きます。「一覧に戻る」で比較中の操作は消え、選んだ2案と検索条件は残ります。

#### 目的別の選び方（Issue #35）

「目的別の選び方」を開き、「重視すること」を選ぶと、候補2案の違いと試す操作が分かります。「この2案を比較」でその場面を開きます。ガイドは一覧の検索結果に限らず比較相手を示し、手動で選んだ候補は変更しません。各カードの「4画面の適性を見る」からは統一時の判断材料と画面別の見どころを確認できます。

### 統一案を別のWebアプリで使う（Agent Skills）

[糸満意匠室の比較サイト](https://yantkys.github.io/itoman-design/#systems)で「目的別の選び方」を開くと、8目的・13判断例から9場面で比較できます。選定には `systems/selection.js` の候補と `systems/catalog.js` の用途・制約・見どころ、`systems/scenarios.js` の開始条件を参照します。以下は対応の早見表です。案名から設計と出典、右端から単独で使う適用手順を開けます。

[独立適用検証](./docs/skill-validation.md)では、改訂前の固定版を17リポジトリ・18件で直接参照し、結果をもとに11案を改訂しました。部分適用や実環境で未確認の例があります。改訂後の再適用・正式インストール・自動起動は未検証です。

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

#### 固定版を直接参照する

フォルダーのコピーは不要です。上表で選んだ `SKILL.md` を GitHub で開き、`y` キーでコミットを固定した URL にして、適用範囲と一緒に指定します。初回リリース後は公開されたタグでも版を固定できます。

依頼例「[この版の青紋](https://github.com/YanTKYS/itoman-design/blob/aaf08ae6d5ce9d96a59f204ab8a2a2f9efe4528e/skills/itoman-seimon-ui/SKILL.md)を設計指示として直接参照し、登録フォームに工程ごとの残数を示してください。保存や検証は維持してください」

#### フォルダーをコピーする

リポジトリまたは展開した Skill 専用 ZIP の `skills/` から、使う案のフォルダーだけを `LICENSE` ごとコピーします。例えば青紋なら、対象プロジェクトのルートを基準に次のどちらかに置き、新しいセッションで認識を確認します。

- Claude Code では `.claude/skills/itoman-seimon-ui/SKILL.md`。依頼例「/itoman-seimon-ui 登録フォームに青紋を適用し、工程ごとに入力の残りを示してください」
- Codex では `.agents/skills/itoman-seimon-ui/SKILL.md`。依頼例「$itoman-seimon-ui 既存の注文編集に青紋を適用してください。保存や検証は維持してください」

各フォルダー内の指示だけで適用方針を読めます。出典リンクは参照用です。コピーや再配布の条件は[ライセンス](#ライセンス)をご覧ください。

### 統一デザインシステム（Issue #9・#15・#21・#27）

トップの「統一デザインシステム」から、青い印で次の手順を示す「青紋」、用件ごとに情報をまとめる「花垣」、罫線で条件を照合する「真壁の地平」を開けます。

個別研究から、表示を調整する「ミーカガン」、窓口で枝分かれする「ガジュマル」、条件の交点を選ぶ「菊畑の灯り」、説明を一段落ずつ読む「祈りの丘」、時刻を起点にする「潮の輪郭」を加えました。

第2弾では「スージグヮー」「大綱」「まちの店先」「琉球ガラスの器」「朝せりの札」を加え、13案の初期試作と実用画面を比較できます。各試作の下に着想と出典、個別研究から発展した10案には元の個別案へのリンクがあります。

新規研究の「道の駅の彩り」「うみふぞー」「シリーンカー」「照屋の石獅子」「水揚げの先へ」では、比較・並行作業・変更・優先順位・引き継ぎを試せます。既存案と合わせて18案の初期試作54画面と実用72画面を比較できます。

「市民向け」で相談内容と時間を選び、「職員向け」で架空の受付6件を絞り込み、「設計と部品」で配色、操作例、4種類の画面への展開方針を確認できます。同じページ内で案を切り替えると選択を維持し、再読み込みでリセットします。市民の入力は職員のデータに追加されません。

#### 実用画面の比較（Issue #11・#17・#23・#29）

全18案の「実用画面の比較」または「設計と部品」から、分野別のポータル、相談の電子申請、庁内の受付台帳、集計ダッシュボードを試せます。ポータルで選んだ分野は申請に引き継がれます。申請は確認・修正までです。

ミーカガンでは初期試作と実用画面で表示レンズの設定も共有します。菊畑の灯りの台帳では分野と開始時刻の交点に同じ枠の案件を並べます。

スージグヮーでは同じページ内で入力の再開を試せます。まちの店先は記事から申請に進むと本文を引き継ぎます。朝せりの札の符号は分野と開始時刻を示し、同じ符号の受付をまとめて検索できます。

道の駅の彩りでは比較軸を選べます。うみふぞーでは分野ごとに下書きを切り替え、表示中の1件を他案でも編集できます。シリーンカーは直近の確認からの変更、照屋の石獅子は優先して見る箇所、水揚げの先へは担当間の申し送り例を示します。

庁内業務の96件とダッシュボードは共通の架空データです。詳細で状態を選び「状態を反映」を押すと集計も変わります。テーマ切り替え中は入力・検索条件・期間を保持し、再読み込みで初期状態に戻ります。

### 個別デザイン研究

一覧から意匠を選ぶと、同じお知らせの展開、相談枠の選択、予約内容の確認・修正を試せます。各画面の上部から別の意匠に移動できます。

一覧・切り替えは制作担当ごとに分かれています。Astra 6.2（Issue #1）、Opus（Issue #3）、Astra 6.3（Issue #5）、Gemini 4 Neon（Issue #7）の各5案、計20案を、同じお知らせ3件と相談予約で比較できます。

### Astra 6.2 制作の5案

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 海人の航路 | 窓口を並べた案内板と独立したメニュー | [文化遺産コース](https://www.city.itoman.lg.jp/site/kankou-navi/15661.html) |
| 珊瑚の庭 | 群生を思わせるカードによる分野別の閲覧 | [自然景勝コース](https://www.city.itoman.lg.jp/site/kankou-navi/15693.html) |
| 綱の結び | 日付とタイトルを結ぶ高密度の掲示板 | [糸満大綱引行事](https://www.city.itoman.lg.jp/site/kankou-navi/31660.html) |
| 祈りの丘 | 明朝体と行間を生かし一列で読む案内 | [平和学習コース](https://www.city.itoman.lg.jp/site/kankou-navi/15614.html) |
| 潮の輪郭 | 更新を日付順にたどる時間軸 | [自然景勝コース](https://www.city.itoman.lg.jp/site/kankou-navi/15693.html) |

### Opus 制作の5案

Opus の5案は `individual/opus/`（`opus.js`・`opus.css`）と `assets/opus/`（自作の SVG 図版）にまとめ、Astra 6.2 案の画面とスタイルは変更していません。

| 意匠 | 比較のポイント | 着想に使った資料 |
| --- | --- | --- |
| スージグヮー | 路地図で現在地を示し、曲がり角ごとに一問ずつ進む路地歩き型 | [県資料「糸満市の将来像の実現に向けて」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/012/838/03_3nd_shiryou3_05_itoman.pdf)、[海人のまちめぐりコース](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |
| 大綱 | 相談内容と時間帯を左右から寄せ、中央で「結ぶ」両側結合型 | [糸満の綱引き行事](https://www.city.itoman.lg.jp/site/kankou-navi/15741.html)、[令和8年度 糸満大綱引](https://www.city.itoman.lg.jp/site/kankou-navi/31660.html) |
| 日日のこよみ | 日付を最大の文字にした日めくり、旧暦併記、時刻表の帯で選ぶ予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[県「市町村別概要」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/016/769/sityousonbetugaiyou_6_r3.pdf) |
| ミーカガン | タスク先行、折りたたまない本文、文字拡大・高コントラスト・ふりがなの「レンズ」 | [琉球新報（ミーカガン）](https://ryukyushimpo.jp/news/prentry-225506.html)、[観光振興基本計画 第2章](https://www.city.itoman.lg.jp/uploaded/attachment/4174.pdf) |
| ガジュマル | 幹・枝・葉の樹形と、選ぶと小枝が伸びる決定木の予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[糸満市について](https://www.city.itoman.lg.jp/site/kankou-navi/16480.html) |

### Astra 6.3 制作の5案

一覧の「Astra 6.3 ↓」から選び、各画面の「意匠を切り替える」で他の案に移動できます。実装は `individual/astra63/`、独自の図版は `assets/astra63/` にあります。

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 菊畑の灯り | 畝の灯りを模した表で相談内容と時間帯の交点を選択 | [とっておきスポット・電照菊畑](https://www.city.itoman.lg.jp/site/kankou-navi/15729.html) |
| 朝せりの札 | 番号札で記事を探し、選択中の予約内容を伝票の控えで確認 | [とっておきスポット・糸満漁港北区セリ市場](https://www.city.itoman.lg.jp/site/kankou-navi/15729.html) |
| まちの店先 | 店先に見立てた各記事から関連する相談内容を引き継ぐ | [海人のまちめぐりコース・糸満市場いとま〜る](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |
| 喜屋武の石積み | 野面積みを模した大小の面で全文を比較し、時間帯から選ぶ | [歴史散策めぐりコース・具志川城跡](https://www.city.itoman.lg.jp/site/kankou-navi/15698.html) |
| 山巓毛の余韻 | 鉦の響きを表す円で記事を切り替え、短い文の中で予約条件を指定 | [海人のまちめぐりコース・山巓毛](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |

### Gemini 4 Neon 制作の5案

一覧の「Gemini 4 Neon ↓」から選び、各画面の切り替えナビから他の案に移動できます。実装は `individual/gemini4neon/`、自作の SVG 図版は `assets/gemini4neon/` にまとめ、既存15案の個別実装・スタイルは変更していません。

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 三村のハーレー | 3レーン並列のお知らせ比較と、航跡プログレスバーで進む3ステップ予約 | [市指定無形民俗文化財 糸満ハーレー](https://www.city.itoman.lg.jp/soshiki/31/21600.html)、[糸満のハーリー・ハーレー](https://www.city.itoman.lg.jp/site/kankou-navi/15706.html) |
| 白銀堂の間合い | 黄金言葉に着想を得た余白設計と、誤操作を防ぐ二段階確認の予約 | [白銀堂](https://www.city.itoman.lg.jp/site/kankou-navi/1822.html) |
| 琉球ガラスの器 | 透過フォーカスで読むお知らせと、ピル選択が即座に澄むライブ確認盤 | [いとまんの特産品・名産品（琉球ガラス）](https://www.city.itoman.lg.jp/site/kankou-navi/15968.html) |
| 平和の礎の円弧 | 日の出の方位線になぞらえた中心軸と縦罫線で迷わず読む厳格な構成 | [平和祈念公園・平和の礎](https://www.city.itoman.lg.jp/site/kankou-navi/1833.html) |
| 万次郎の羅針盤 | 海図の座標付き航海日誌タブと、相談内容×時間帯の方位マトリクス予約 | [ジョン万次郎 上陸の地](https://www.city.itoman.lg.jp/site/kankou-navi/1873.html)、[大度浜海岸（ジョン万ビーチ）](https://www.city.itoman.lg.jp/site/kankou-navi/1810.html) |

各案の着想・設計思想・適した用途・出典の全文は、それぞれの画面下部「意匠の背景」と一覧の研究ノートにあります。日日のこよみの曜日・旧暦は、架空のお知らせの日付を2026年とみなした参考表示です。

## Skill 専用 ZIP の作成

初回版の添付候補を手元で作る場合は、配布対象のコミットをチェックアウトし、リポジトリ直下で次を実行します。出力先はリポジトリの外です。一覧ではディレクトリを除きます。

```sh
git archive --format=zip --output=../itoman-design-skills-v0.1.0.zip HEAD \
  'skills/itoman-*-ui/SKILL.md' 'skills/itoman-*-ui/LICENSE'
unzip -Z1 ../itoman-design-skills-v0.1.0.zip | grep -v '/$'
```

18フォルダーに `SKILL.md` と `LICENSE` が各1件、計36ファイルあることを確認します。各フォルダーは単独で取り出せます。GitHub が自動生成する **Source code** はリポジトリ全体のアーカイブで、[MIT の対象外](#mit-の対象外)の図版も含みます。

## ライセンス

比較サイトのソースコード、個別20案・統一18案の実装と設計資料（README を含む）、18件の `SKILL.md` のうち、著作者が許諾できる部分に [MIT License](./LICENSE) を適用します。糸満市の公式デザイン・事業ではなく、市の承認や第三者の権利の許諾を意味しません。

- Skill はコピー・改変・商用利用・再配布ができます。各フォルダーにルートと同じ `LICENSE` を同梱し、`SKILL.md` に `license: MIT` を記載しています。複製物や実質的な部分には著作権表示と許諾文（`LICENSE` 全文）を残してください。
- Skill からコードや素材などを取り込んだ場合は、配布する HTML のコメントや同梱ファイルなどに同じ全文を残してください。適用先アプリ全体を MIT に変更する必要はありません。

### MIT の対象外

- 地域的な着想の出典として参照した糸満市などの外部資料、引用、第三者の著作物。出典へのリンクは転載・再配布の許諾を意味しません。利用時は各資料の条件を確認してください。
- `assets/` と `systems/` の図版（SVG 15点・WebP 13点）およびソース内のインライン SVG。試作用に制作した記録があり、自作と記載された SVG もありますが、素材ごとに MIT で再配布を許諾できる根拠までは確認できていません。AI 生成の有無や生成時の利用条件も個別に特定できず、著作権や再配布権の有無は断定しません。図版は各 Skill に同梱していません。
