# 糸満意匠室

糸満市の海・暮らし・文化を行政向け画面の設計に生かす、個人の非公式なデザイン研究です。お知らせと相談予約は架空の共通データを使い、個人情報の収集や申請の送信は行いません。各案の図版はこの試作のために制作しました。

## 閲覧方法

リポジトリ直下で `python3 -m http.server 3000` を実行し、ブラウザで `http://localhost:3000/` を開きます。ビルドや依存パッケージは不要です。GitHub Pages ではこのディレクトリをそのまま配信できます。

一覧から意匠を選ぶと、同じお知らせの展開、相談枠の選択、予約内容の確認・修正を試せます。各画面の上部から別の意匠に移動できます。

一覧・切り替えは制作担当ごとに分かれています。Astra の5案（Issue #1 / PR #2）と、Opus が独立に考案した5案（Issue #3）を、同じお知らせ3件と相談予約で比較できます。

### Astra 制作の5案

| 意匠 | 比較のポイント | 着想に使った糸満市の資料 |
| --- | --- | --- |
| 海人の航路 | 窓口を並べた案内板と独立したメニュー | [文化遺産コース](https://www.city.itoman.lg.jp/site/kankou-navi/15661.html) |
| 珊瑚の庭 | 群生を思わせるカードによる分野別の閲覧 | [自然景勝コース](https://www.city.itoman.lg.jp/site/kankou-navi/15693.html) |
| 綱の結び | 日付とタイトルを結ぶ高密度の掲示板 | [糸満大綱引行事](https://www.city.itoman.lg.jp/site/kankou-navi/31660.html) |
| 祈りの丘 | 明朝体と行間を生かし一列で読む案内 | [平和学習コース](https://www.city.itoman.lg.jp/site/kankou-navi/15614.html) |
| 潮の輪郭 | 更新を日付順にたどる時間軸 | [自然景勝コース](https://www.city.itoman.lg.jp/site/kankou-navi/15693.html) |

### Opus 制作の5案

Opus の5案は `opus/`（`opus.js`・`opus.css`）と `assets/opus/`（自作の SVG 図版）にまとめ、Astra 案の画面とスタイルは変更していません。

| 意匠 | 比較のポイント | 着想に使った資料 |
| --- | --- | --- |
| スージグヮー | 路地図で現在地を示し、曲がり角ごとに一問ずつ進む路地歩き型 | [県資料「糸満市の将来像の実現に向けて」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/012/838/03_3nd_shiryou3_05_itoman.pdf)、[海人のまちめぐりコース](https://www.city.itoman.lg.jp/site/kankou-navi/15728.html) |
| 大綱 | 相談内容と時間帯を左右から寄せ、中央で「結ぶ」両側結合型 | [糸満の綱引き行事](https://www.city.itoman.lg.jp/site/kankou-navi/15741.html)、[令和8年度 糸満大綱引](https://www.city.itoman.lg.jp/site/kankou-navi/31660.html) |
| 日日のこよみ | 日付を最大の文字にした日めくり、旧暦併記、時刻表の帯で選ぶ予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[県「市町村別概要」](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/016/769/sityousonbetugaiyou_6_r3.pdf) |
| ミーカガン | タスク先行、折りたたまない本文、文字拡大・高コントラスト・ふりがなの「レンズ」 | [琉球新報（ミーカガン）](https://ryukyushimpo.jp/news/prentry-225506.html)、[観光振興基本計画 第2章](https://www.city.itoman.lg.jp/uploaded/attachment/4174.pdf) |
| ガジュマル | 幹・枝・葉の樹形と、選ぶと小枝が伸びる決定木の予約 | [糸満市のシンボル](https://www.city.itoman.lg.jp/site/kankou-navi/19766.html)、[糸満市について](https://www.city.itoman.lg.jp/site/kankou-navi/16480.html) |

各案の着想・設計思想・適した用途・出典の全文は、それぞれの画面下部「意匠の背景」と一覧の研究ノートにあります。日日のこよみの曜日・旧暦は、架空のお知らせの日付を2026年とみなした参考表示です。
