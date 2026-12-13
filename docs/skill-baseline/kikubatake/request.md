# 菊畑の灯りを日程調整の出欠一覧に適用する

- 対象：YanTKYS/chouseisan の `default.aspx`、適用前のコミット `f5f8c9bd7c1e8488541c17008ba8bf83897569df`
- Skill：https://github.com/YanTKYS/itoman-design/blob/15b02c0082c507ceb4b28581a07a4b77806a5856/skills/itoman-kikubatake-ui/SKILL.md

## 目的・対象

糸満意匠室の「菊畑の灯り」（itoman-kikubatake-ui）を、既存の日程調整ツールの参加者×候補日の出欠一覧と、参加者の回答欄に適用する。○△×・未回答・該当なし等は実際のデータ定義に従って区別する。候補日ごとに独立して回答する既存ルール、全参加者の一覧、回答件数、確定・締切を維持する。ASP.NET の API・Windows 認証・AD・JSON 保存・権限・イベント URL・コピー機能・文字コード・閉域 HTTP 環境の条件は変更しない。実データや実 AD を使わず、架空のイベントと参加者で確認する。IIS 実機がない場合は最小限のローカル表示で確認し、サーバ連携・実機が未確認であることを明記する。
