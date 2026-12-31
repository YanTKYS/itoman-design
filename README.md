![糸満の風土を、画面のかたちに。青緑の波を渡る帆掛け舟と黄土色の太陽](./docs/images/readme/itoman.svg)

# 糸満意匠室

[**比較サイト**](https://yantkys.github.io/itoman-design/#systems) · [Agent Skills](#agent-skills) · [Releases](https://github.com/YanTKYS/itoman-design/releases)

糸満の海や暮らしに着想を得た、個人による非公式の行政 UI デザイン研究です。**30案・実用120画面**を比べ、選んだ案の設計を自分の Web アプリに取り入れられます。

## 同じ場面、ふたつの意匠

市民向けポータル、電子申請、庁内業務、ダッシュボードの **4画面・9場面** から、3組の実画面を紹介します。データはすべて架空で、個人情報の収集や申請の送信は行いません。

### 01　記事から相談へ

**美々の水平線**は、記事を読む面と申し込む面を水平線で区切ります。**海ぶどうの房**は、分野をひと房ずつ開くと、記事と相談の入口が一緒に現れます。

<p align="center">
  <img src="./docs/images/readme/bibi.webp" width="360" alt="美々の水平線。資源回収日の記事の下に「ここから申し込む」の境界線と相談へのリンク">
  &ensp;
  <img src="./docs/images/readme/budo.webp" width="360" alt="海ぶどうの房。「ごみ・資源」の枝を開き、相談の入口に続けて同じ記事を表示">
</p>

[記事から申請へ進んでみる →](https://yantkys.github.io/itoman-design/?compare=bibi,budo&scene=article#systems)

### 02　入力の不備を直す

**青紋**は工程ごとに、あと何項目を直せばよいかを示します。**潮の輪郭**は日時を先に置き、縦の線に沿って相談内容と人数をまとめます。機器の選び忘れと人数の誤りは、それぞれどこに現れるでしょうか。

<p align="center">
  <img src="./docs/images/readme/blue.webp" width="360" alt="青紋。工程1の相談内容と工程2の日時と人数に、それぞれ要確認1項目と表示">
  &ensp;
  <img src="./docs/images/readme/tide.webp" width="360" alt="潮の輪郭。相談の予定に続く「相談内容と人数」の枠内に機器と人数のエラーが並ぶ">
</p>

[2か所を修正してみる →](https://yantkys.github.io/itoman-design/?compare=blue,tide&scene=error#systems)

### 03　3か月の受付を見渡す

4〜6月の受付は54件、うち完了は19件。**菊畑の灯り**は分野と月が交わるマスの明るさで件数を、**三村のハーレー**は分野ごとのレーンで処理の進み具合を示します。

<p align="center">
  <img src="./docs/images/readme/light.webp" width="360" alt="菊畑の灯り。3分野と4・5・6月の交点に件数を並べ、8件のマスが明るく灯る">
  &ensp;
  <img src="./docs/images/readme/hare.webp" width="360" alt="三村のハーレー。第1レーンの暮らしの手続きは22件中10件が完了し、月別の棒が続く">
</p>

[3か月の集計を読み比べる →](https://yantkys.github.io/itoman-design/?compare=light,hare&scene=quarter#systems)

[統一30案](https://yantkys.github.io/itoman-design/#systems)から自分で選ぶときは、用途や特徴で探し、各案の「比較に追加」から「2案を比較」へ。**「比較URLをコピー」** で共有できるのは2案の並びと場面だけです。入力や途中の操作は含まず、開くと開始条件に戻ります。

[個別研究30案](https://yantkys.github.io/itoman-design/#collection)では、同じお知らせと相談予約を題材にした試作も見られます。[比較サイトの詳しい使い方](./docs/guide.md#比較サイト)

## Agent Skills

各案の設計を、単独で使える `SKILL.md` にまとめました。一覧の案名から設計画面と出典、Skill 名からこのブランチの設計指示を開けます。用途と制約は個人研究での見立てです。

**[最新の正式配布版](https://github.com/YanTKYS/itoman-design/releases/latest)** に、[追加5案](./docs/design-research.md#issue-99)を含む全30案を収録しています。比較サイトの各案の「設計と部品」からは、サイトに表示された版の `SKILL.md` を開けます。このブランチには、次の配布に向けた変更が含まれる場合があります。

<details>
<summary><strong>全30案の用途・制約・Skill を見る</strong></summary>

| 案・Skill | 用途の例と制約 |
| --- | --- |
| [青紋](https://yantkys.github.io/itoman-design/systems/?theme=blue&view=guide)<br>[`itoman-seimon-ui`](./skills/itoman-seimon-ui/SKILL.md) | **工程を順に進める申請**<br>複数の用件を行き来する手掛かりは少なめ。 |
| [花垣](https://yantkys.github.io/itoman-design/systems/?theme=hedge&view=guide)<br>[`itoman-hanagaki-ui`](./skills/itoman-hanagaki-ui/SKILL.md) | **用件ごとに探せる案内や受付票**<br>離れたカードの数値は見比べにくい。 |
| [真壁の地平](https://yantkys.github.io/itoman-design/systems/?theme=horizon&view=guide)<br>[`itoman-makabe-ui`](./skills/itoman-makabe-ui/SKILL.md) | **列を追って照合する台帳や集計**<br>狭い画面では列が折り返される。 |
| [ミーカガン](https://yantkys.github.io/itoman-design/systems/?theme=lens&view=guide)<br>[`itoman-miikagan-ui`](./skills/itoman-miikagan-ui/SKILL.md) | **文字の拡大や明暗差を調整したい場面**<br>拡大すると一覧で見える件数が減る。 |
| [ガジュマル](https://yantkys.github.io/itoman-design/systems/?theme=tree&view=guide)<br>[`itoman-gajumaru-ui`](./skills/itoman-gajumaru-ui/SKILL.md) | **分野から担当窓口へ振り分ける案内**<br>窓口をまたぐ受付順は追いにくい。 |
| [菊畑の灯り](https://yantkys.github.io/itoman-design/systems/?theme=light&view=guide)<br>[`itoman-kikubatake-ui`](./skills/itoman-kikubatake-ui/SKILL.md) | **日時の選択や予約分布の把握**<br>候補が増えると交点の表が広がる。 |
| [祈りの丘](https://yantkys.github.io/itoman-design/systems/?theme=peace&view=guide)<br>[`itoman-mabuni-ui`](./skills/itoman-mabuni-ui/SKILL.md) | **説明を一つずつ読む手続き**<br>余白が広く、一覧には縦の移動が必要。 |
| [潮の輪郭](https://yantkys.github.io/itoman-design/systems/?theme=tide&view=guide)<br>[`itoman-shio-ui`](./skills/itoman-shio-ui/SKILL.md) | **時刻を追う予定確認や日時の修正**<br>同じ分野の案件が時刻ごとに分かれる。 |
| [スージグヮー](https://yantkys.github.io/itoman-design/systems/?theme=alley&view=guide)<br>[`itoman-suji-ui`](./skills/itoman-suji-ui/SKILL.md) | **入力の再開や直近の受付への復帰**<br>短い手続きでも道しるべが場所を取る。 |
| [大綱](https://yantkys.github.io/itoman-design/systems/?theme=knot&view=guide)<br>[`itoman-ozuna-ui`](./skills/itoman-ozuna-ui/SKILL.md) | **片方の条件だけの変更や同時刻の照合**<br>多数の条件を一度に見渡すには不向き。 |
| [まちの店先](https://yantkys.github.io/itoman-design/systems/?theme=market&view=guide)<br>[`itoman-ichiba-ui`](./skills/itoman-ichiba-ui/SKILL.md) | **案内を参照しながら進める窓口相談**<br>分野をまたぐ時系列はたどりにくい。 |
| [琉球ガラスの器](https://yantkys.github.io/itoman-design/systems/?theme=glass&view=guide)<br>[`itoman-ryukyu-glass-ui`](./skills/itoman-ryukyu-glass-ui/SKILL.md) | **必須項目の残りや完了率の確認**<br>進捗の輪やカードが面積を使う。 |
| [朝せりの札](https://yantkys.github.io/itoman-design/systems/?theme=auction&view=guide)<br>[`itoman-asazeri-ui`](./skills/itoman-asazeri-ui/SKILL.md) | **控えの符号を手掛かりにした検索**<br>符号は複数の受付に共通。個別の照合には番号も必要。 |
| [道の駅の彩り](https://yantkys.github.io/itoman-design/systems/?theme=stand&view=guide)<br>[`itoman-michinoeki-ui`](./skills/itoman-michinoeki-ui/SKILL.md) | **条件や集計指標を選んで比べる場面**<br>小さな画面では候補が縦に並ぶ。 |
| [うみふぞー](https://yantkys.github.io/itoman-design/systems/?theme=casebook&view=guide)<br>[`itoman-umifuzo-ui`](./skills/itoman-umifuzo-ui/SKILL.md) | **記事の併読や複数の下書きの切替**<br>仮置きはページ内だけ。他案に渡る申請は1件。 |
| [シリーンカー](https://yantkys.github.io/itoman-design/systems/?theme=traces&view=guide)<br>[`itoman-shiriinka-ui`](./skills/itoman-shiriinka-ui/SKILL.md) | **修正の影響や反映前後の差分の確認**<br>比較の基準は画面ごとに異なる。 |
| [照屋の石獅子](https://yantkys.github.io/itoman-design/systems/?theme=watch&view=guide)<br>[`itoman-teruya-ui`](./skills/itoman-teruya-ui/SKILL.md) | **入力不備や未処理案件の優先確認**<br>優先順は研究用。実際の緊急度は示さない。 |
| [水揚げの先へ](https://yantkys.github.io/itoman-design/systems/?theme=relay&view=guide)<br>[`itoman-mizuage-ui`](./skills/itoman-mizuage-ui/SKILL.md) | **受付から担当係への申し送りの確認**<br>役割は架空例。実際の割当は行わない。 |
| [美々の水平線](https://yantkys.github.io/itoman-design/systems/?theme=bibi&view=guide)<br>[`itoman-bibi-ui`](./skills/itoman-bibi-ui/SKILL.md) | **読んでから選ぶ案内や短い予約**<br>読む量が多いと、操作が画面の下に離れる。 |
| [西崎の結晶](https://yantkys.github.io/itoman-design/systems/?theme=crystal&view=guide)<br>[`itoman-nishizaki-ui`](./skills/itoman-nishizaki-ui/SKILL.md) | **表示密度を切り替えて精読と一覧を行き来する台帳**<br>密度ごとに配置が変わり、位置の記憶は引き継げない。 |
| [海ぶどうの房](https://yantkys.github.io/itoman-design/systems/?theme=budo&view=guide)<br>[`itoman-umibudo-ui`](./skills/itoman-umibudo-ui/SKILL.md) | **選択条件の集約と個別解除を繰り返す手続き**<br>閉じた房の中身は見比べにくい。 |
| [与座の水車](https://yantkys.github.io/itoman-design/systems/?theme=suisha&view=guide)<br>[`itoman-yoza-ui`](./skills/itoman-yoza-ui/SKILL.md) | **選択肢が少ない二条件の組み合わせ**<br>選択肢の多い場面や表には向かない。 |
| [荒崎の先端](https://yantkys.github.io/itoman-design/systems/?theme=arasaki&view=guide)<br>[`itoman-arasaki-ui`](./skills/itoman-arasaki-ui/SKILL.md) | **終点が分かりにくい申請や処理状況の確認**<br>手順が分岐すると一本の道のりで表しにくい。 |
| [日日のこよみ](https://yantkys.github.io/itoman-design/systems/?theme=koyomi&view=guide)<br>[`itoman-koyomi-ui`](./skills/itoman-koyomi-ui/SKILL.md) | **カレンダーで日付から予約・期限・受付を探す場面**<br>日付を持たない情報や多数の照合には向かない。旧暦は参考表示。 |
| [三村のハーレー](https://yantkys.github.io/itoman-design/systems/?theme=hare&view=guide)<br>[`itoman-hare-ui`](./skills/itoman-hare-ui/SKILL.md) | **複数の窓口の条件や処理状況の比較**<br>比較対象が多いと同時に見渡せない。段階の並びは試作の見立て。 |
| [イノーの内と外](https://yantkys.github.io/itoman-design/systems/?theme=ino&view=guide)<br>[`itoman-ino-ui`](./skills/itoman-ino-ui/SKILL.md) | **検索漏れや集計範囲の点検**<br>母数が不明な検索や、対象外の件数も非公開の業務には不向き。 |
| [港の旗じるし](https://yantkys.github.io/itoman-design/systems/?theme=hata&view=guide)<br>[`itoman-hata-ui`](./skills/itoman-hata-ui/SKILL.md) | **同じ一覧を一件ずつ読み合わせる作業**<br>印は一時的で、承認記録や複数人の引き継ぎには使えません。 |
| [南山の石列](https://yantkys.github.io/itoman-design/systems/?theme=nanzan&view=guide)<br>[`itoman-nanzan-ui`](./skills/itoman-nanzan-ui/SKILL.md) | **少数の実数と状態の分布を読む一覧**<br>件数が膨大な場合は一片ずつ追えません。割合の比較には不向きです。 |
| [南浜の夕映え](https://yantkys.github.io/itoman-design/systems/?theme=yuhi&view=guide)<br>[`itoman-yuhi-ui`](./skills/itoman-yuhi-ui/SKILL.md) | **新着確認と経緯の追跡を行き来する作業**<br>法定の順序や前提のある工程は反転できません。 |
| [糸満の包み](https://yantkys.github.io/itoman-design/systems/?theme=tsutsumi&view=guide)<br>[`itoman-tsutsumi-ui`](./skills/itoman-tsutsumi-ui/SKILL.md) | **複数のまとまりから必要な明細を選ぶ画面**<br>常に全項目の突き合わせが必要な業務では開閉が負担です。 |

</details>

**[青紋の固定版（v0.4.0）](https://github.com/YanTKYS/itoman-design/blob/v0.4.0/skills/itoman-seimon-ui/SKILL.md)を直接参照する例**　フォルダーのコピーは不要です。配布タグやコミットで固定した URL と適用範囲を一緒に指定します。`v0.4.0` は、[Releases](https://github.com/YanTKYS/itoman-design/releases)で選んだ版に置き換えてください。

```text
登録フォームに次の青紋を適用してください。
https://github.com/YanTKYS/itoman-design/blob/v0.4.0/skills/itoman-seimon-ui/SKILL.md
工程ごとに残りの必須項目数を示し、
既存の保存処理と入力検証は維持してください。
```

繰り返し使う場合は、[最新の正式配布版](https://github.com/YanTKYS/itoman-design/releases/latest)に添付した Skill 専用 ZIP から必要なフォルダーを `LICENSE` ごとコピーします。[Claude Code・Codex への導入と更新](./docs/guide.md#skill-の導入と更新) · [ZIP の作成と確認](./docs/guide.md#skill-専用-zip-の作成)

## 検証結果

- **過去の[独立適用検証](./docs/skill-validation.md)** では、当時の全25案の固定版を21リポジトリに適用しました。v0.4.0 で追加した5案はこの検証に含まれず、別に[一時環境で3案を試しました](./docs/skill-validation.md#追加5案の試行v041)（適用推奨・条件付き・見送りが各1件。実際のアプリには未導入）。必須修正を経た5件を含む25件の PR がマージされ、その結果から17案を改訂し、8案を維持しました。
- **v0.3.0 に向けた検証**では、[全25案の横断レビュー](./docs/skill-review.md)後、[改訂前の基準](./docs/skill-baseline.md)と[代表4案の改訂後](./docs/skill-comparison.md)を比較しました。Codex（GPT-6）による10実装・118件の計測で、青紋の中間幅での入力欄や菊畑の灯り・潮の輪郭の一覧性に改善が見られました。美々の水平線の保存操作までの距離や、菊畑の灯りの回答の控えの長さには課題が残ります。

各条件1回の試行で、改訂だけの効果は判定できません。改訂後の全25案の再適用、正式インストール、複数案の同時導入時の選択、自動起動は未検証です（選択試験はモデル接続時に HTTP 403）。実機・実配備・印刷などが未確認の例もあります。

[研究資料と出典](./docs/design-research.md) · [ローカルでの起動と検査](./docs/guide.md#開発と検査) · [変更履歴](./CHANGELOG.md) · [GitHub の設定とリリース](./docs/repository-settings.md)

## ライセンス

比較サイトのソースコード、個別30案・統一30案の実装と設計資料（README を含む）、30件の `SKILL.md` のうち、著作者が許諾できる部分に [MIT License](./LICENSE) を適用します。糸満市の公式デザイン・事業ではなく、市の承認や第三者の権利の許諾を意味しません。

- Skill はコピー・改変・商用利用・再配布ができます。各フォルダーにルートと同じ `LICENSE` を同梱し、`SKILL.md` に `license: MIT` を記載しています。複製物や実質的な部分には著作権表示と許諾文（`LICENSE` 全文）を残してください。
- Skill からコードや素材などを取り込んだ場合は、配布する HTML のコメントや同梱ファイルなどに同じ全文を残してください。適用先アプリ全体を MIT に変更する必要はありません。

### MIT の対象外

- [README 用の画像](./docs/images/readme/)。表紙は比較サイトの配色と波の印から着想し、帆掛け舟と海を SVG で新たに描きました。6点の WebP は、上の各比較リンクと同じ場面をローカルの Chromium で開き、架空データの試作部分を撮影したものです。ポータルと集計は上部を抜粋しています。既存の図版を含むため、画像の転載・再配布には別途権利の確認が必要です。いずれも Skill 専用 ZIP には含めません。
- リポジトリの共有用画像 `docs/images/social-preview.png`。
- [Skill の試行の前後画像](./docs/skill-validation/)（WebP 3点）。同じ作者のアプリの画面を、架空データで撮影したものです。
- 地域的な着想の出典として参照した糸満市などの外部資料、引用、第三者の著作物。出典へのリンクは転載・再配布の許諾を意味しません。利用時は各資料の条件を確認してください。
- [追加5案のSVG](./assets/coast/)は、Codex が基本図形とパスを組み合わせて制作しました。[画面見本](./docs/images/coast/)はその図版を含むローカルの試作を Chromium で撮影したものです。外部資料の写真や図版は使用していません。どちらもサイトでの研究紹介用で、MIT の許諾と Skill の同梱対象から除外します。
- `assets/` と `systems/` の図版（既存の SVG 20点・WebP 13点）およびソース内のインライン SVG。試作用に制作した記録があり、自作と記載された SVG もありますが、素材ごとに MIT で再配布を許諾できる根拠までは確認できていません。AI 生成の有無や生成時の利用条件も個別に特定できず、著作権や再配布権の有無は断定しません。図版は各 Skill に同梱していません。
