# 新規プロジェクトの作成

作業指示は [WR-WS-NYANRAD-001-001 R001](https://github.com/kosaru/NyanRAD/blob/d305b2e62662bdf54b6e9707f6cc876ca1735778/planning/work-requests/WR-WS-NYANRAD-001-001-R001.yaml)。対象は CREATE、EXISTS、EMPTYDIR、CREATEFAIL、CREATEWITHFORM。承認済みの要件は `cd4ed10b9ef26e9ba6616e14c43488240e96c351`、作業開始は `f822c487d5d93a13a7e7029be7ab1ac6da541de7`。

| 処理 | 設計と確認 |
|---|---|
| CREATE | 画面なしの通常ソースを作成し、プロジェクト画面を返す |
| CREATEWITHFORM | NyanPUIの設定と空のフォーム1枚を生成し、次に開く画面をデザイナーとする |
| EXISTS | 既存のファイルを検出し、別の場所または中止を返す |
| EMPTYDIR | ファイル作成の直前に既存フォルダを確認する |
| CREATEFAIL | 実際に作成済みのファイル名を返し、フォルダごとの削除を行わない |

ブラウザーではプロジェクト名と構成を受け取り、管理用JavaScriptが作成結果を返す設計。生成する通常ソースを作る処理と、保存場所のファイル操作の契約を分けた。保存側には、新規ファイルの作成時に既存ファイルへ置き換えない操作を求める。中断時の自動削除は行わない。IDE専用のDBは不要。

## 現時点の確認

- `node --test tests/project-creation.test.cjs` の5件が成功。テスト用の書き込み処理で、既存ファイルの保護と途中作成の報告を確認した。
- Apple SiliconのmacOS 27.2で、公開版 NyanPUI v1.1.18 を使用。配布ZIPのハッシュは[調査記録](../requirements/29-macos-binary-and-access-review.md)の値と一致した。生成した空フォームはNyanPUIからHTTP 200で取得できた。
- 静的な確認用ページだけを載せたプロセスで、同じMacからHTTP 200を確認し、OS上では全インターフェースで待ち受けることを観測した。管理用の書き込み経路はこの試験で公開していない。

## 保留中

製品のブラウザー画面と保存先を結ぶ管理用の経路、macOS 26.0側の実測、Safari・Chromeの操作試験は未実施。NyanPUI v1.1.18のHTTP設定には待ち受けアドレスが無く、通常のファイル保存関数は置き換えで保存する。既存ファイルを保つ新規作成処理と、ローカル専用として使える管理経路の両方を確かめてから接続する。[上流の運用上の前提](https://github.com/NyanQL/NyanPUI/blob/v1.1.18/README.md#deployment)
