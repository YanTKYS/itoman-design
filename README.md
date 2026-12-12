# 糸満意匠室

糸満市の海・暮らし・文化を行政向け画面の設計に生かす、個人の非公式なデザイン研究です。お知らせと相談予約は架空の共通データを使い、個人情報の収集や申請の送信は行いません。各案の図版はこの試作のために制作しました。

## 閲覧方法

リポジトリ直下で `python3 -m http.server 3000` を実行し、ブラウザで `http://localhost:3000/` を開きます。ビルドや依存パッケージは不要です。GitHub Pages ではこのディレクトリをそのまま配信できます。

### 統一デザインシステム（Issue #9・#15）

トップの「統一デザインシステム」から、青い印で次の手順を示す「青紋」、用件ごとに情報をまとめる「花垣」、罫線で条件を照合する「真壁の地平」を開けます。

個別研究から、表示を調整する「ミーカガン」、窓口で枝分かれする「ガジュマル」、条件の交点を選ぶ「菊畑の灯り」、説明を一段落ずつ読む「祈りの丘」、時刻を起点にする「潮の輪郭」を加えました。Astra 6.3 による全8案の初期試作を比較できます。各試作の下に着想と出典、追加5案には元の個別案へのリンクがあります。

「市民向け」で相談内容と時間を選び、「職員向け」で架空の受付6件を絞り込み、「設計と部品」で配色、操作例、4種類の画面への展開方針を確認できます。同じページ内で案を切り替えると選択を維持し、再読み込みでリセットします。市民の入力は職員のデータに追加されません。

#### 実用画面の比較（Issue #11・#17）

全8案の「実用画面の比較」または「設計と部品」から、分野別のポータル、相談の電子申請、庁内の受付台帳、集計ダッシュボードを試せます。ポータルで選んだ分野は申請に引き継がれます。申請は確認・修正までです。

ミーカガンでは初期試作と実用画面で表示レンズの設定も共有します。菊畑の灯りの台帳では分野と開始時刻の交点に同じ枠の案件を並べます。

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

Opus の5案は `opus/`（`opus.js`・`opus.css`）と `assets/opus/`（自作の SVG 図版）にまとめ、Astra 6.2 案の画面とスタイルは変更していません。

| 意匠 | 比較のポイント | 着想に使った資料 |
| --- | --- | --- |
| スージグヮー | 路地図で現在地を示し、曲がり角ごとに一問ずつ進む路地歩き型 | [県資料「糸満市の将来像の実現に向けて」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/012/838/03_3nd_shiryou3_05_itoman.pdf)、[海人のまちめぐりコース](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |
| 大綱 | 相談内容と時間帯を左右から寄せ、中央で「結ぶ」両側結合型 | [糸満の綱引き行事](https://www.city.itoman.lg.jp/site/kankou-navi/15741.html)、[令和8年度 糸満大綱引](https://www.city.itoman.lg.jp/site/kankou-navi/31660.html) |
| 日日のこよみ | 日付を最大の文字にした日めくり、旧暦併記、時刻表の帯で選ぶ予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[県「市町村別概要」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/016/769/sityousonbetugaiyou_6_r3.pdf) |
| ミーカガン | タスク先行、折りたたまない本文、文字拡大・高コントラスト・ふりがなの「レンズ」 | [琉球新報（ミーカガン）](https://ryukyushimpo.jp/news/prentry-225506.html)、[観光振興基本計画 第2章](https://www.city.itoman.lg.jp/uploaded/attachment/4174.pdf) |
| ガジュマル | 幹・枝・葉の樹形と、選ぶと小枝が伸びる決定木の予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[糸満市について](https://www.city.itoman.lg.jp/site/kankou-navi/16480.html) |

### Astra 6.3 制作の5案

一覧の「Astra 6.3 ↓」から選び、各画面の「意匠を切り替える」で他の案に移動できます。実装は `astra63/`、独自の図版は `assets/astra63/` にあります。

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 菊畑の灯り | 畝の灯りを模した表で相談内容と時間帯の交点を選択 | [とっておきスポット・電照菊畑](https://www.city.itoman.lg.jp/site/kankou-navi/15729.html) |
| 朝せりの札 | 番号札で記事を探し、選択中の予約内容を伝票の控えで確認 | [とっておきスポット・糸満漁港北区セリ市場](https://www.city.itoman.lg.jp/site/kankou-navi/15729.html) |
| まちの店先 | 店先に見立てた各記事から関連する相談内容を引き継ぐ | [海人のまちめぐりコース・糸満市場いとま〜る](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |
| 喜屋武の石積み | 野面積みを模した大小の面で全文を比較し、時間帯から選ぶ | [歴史散策めぐりコース・具志川城跡](https://www.city.itoman.lg.jp/site/kankou-navi/15698.html) |
| 山巓毛の余韻 | 鉦の響きを表す円で記事を切り替え、短い文の中で予約条件を指定 | [海人のまちめぐりコース・山巓毛](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |

### Gemini 4 Neon 制作の5案

一覧の「Gemini 4 Neon ↓」から選び、各画面の切り替えナビから他の案に移動できます。実装は `gemini4neon/`、自作の SVG 図版は `assets/gemini4neon/` にまとめ、既存15案の個別実装・スタイルは変更していません。

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 三村のハーレー | 3レーン並列のお知らせ比較と、航跡プログレスバーで進む3ステップ予約 | [市指定無形民俗文化財 糸満ハーレー](https://www.city.itoman.lg.jp/soshiki/31/21600.html)、[糸満のハーリー・ハーレー](https://www.city.itoman.lg.jp/site/kankou-navi/15706.html) |
| 白銀堂の間合い | 黄金言葉に着想を得た余白設計と、誤操作を防ぐ二段階確認の予約 | [白銀堂](https://www.city.itoman.lg.jp/site/kankou-navi/1822.html) |
| 琉球ガラスの器 | 透過フォーカスで読むお知らせと、ピル選択が即座に澄むライブ確認盤 | [いとまんの特産品・名産品（琉球ガラス）](https://www.city.itoman.lg.jp/site/kankou-navi/15968.html) |
| 平和の礎の円弧 | 日の出の方位線になぞらえた中心軸と縦罫線で迷わず読む厳格な構成 | [平和祈念公園・平和の礎](https://www.city.itoman.lg.jp/site/kankou-navi/1833.html) |
| 万次郎の羅針盤 | 海図の座標付き航海日誌タブと、相談内容×時間帯の方位マトリクス予約 | [ジョン万次郎 上陸の地](https://www.city.itoman.lg.jp/site/kankou-navi/1873.html)、[大度浜海岸（ジョン万ビーチ）](https://www.city.itoman.lg.jp/site/kankou-navi/1810.html) |

各案の着想・設計思想・適した用途・出典の全文は、それぞれの画面下部「意匠の背景」と一覧の研究ノートにあります。日日のこよみの曜日・旧暦は、架空のお知らせの日付を2026年とみなした参考表示です。
