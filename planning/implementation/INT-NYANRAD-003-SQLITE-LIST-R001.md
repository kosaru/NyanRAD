# 内蔵SQLiteの参照を一覧表につなぐ

Baseline `REQ-WS-NYANRAD-003-R001`、対象 EDIT・ERROR。起点は [行選択機能の統合版](https://github.com/kosaru/NyanRAD/commit/ff60e280b16e2fdd1f452afd6d7dadb7f654ac66)。[作業指示](https://github.com/kosaru/NyanRAD/blob/0cb427ad90cbd0bf5ee12659289ec8f5e0f7d88b/planning/work-requests/WR-WS-NYANRAD-003-001-R001.yaml)

一覧表を選び、右の「データ元」で「NyanQLのSQLite（品目一覧）」を指定する。既定の空の一覧には品目列とキー `id` が入る。既に編集した列は保持する。「品目一覧の列とキーを設定」で明示的に既定の構成へ変えられる。

ブラウザーは同じ配信元の固定経路 `/sqlite-items` を読む。NyanPUIの通常のサーバーJavaScriptが `nyanGetAPI` でNyanQLの固定の `/items` を読み、NyanQLが `SELECT` を内蔵SQLiteで実行する。認証はサーバー側設定で行い、ブラウザーはSQL・認証情報・DBファイルを受け取らない。既存の行選択を使い、表示外の列も `value.row` に残す。再読込時は古い選択と結果を消す。規定の空結果と認証や取得の失敗を画面で区別する。

[単独実行用の通常ソース](../../examples/sqlite-list/README.md)はNyanPUIのHTML・サーバーJavaScript・API定義と、NyanQLのAPI定義・SQLite設定・SQLからなる。試用データの初期化は新規テストDBだけを対象とする。この作業では実DBの変更、DuckDB、Nyan8経由と汎用接続UIは扱わない。

## 確認

- 承認されたNyanQL v1.1.26に専用SQLiteをつなぎ、実データ、空結果、誤った認証による失敗をローカルHTTP試験で確認する。
- ChromeとSafariでデザイナーのデータ元、行選択と行全体を確認する。Chromeでは取得失敗、再読込による選択解除、別のNyanPUIで単独配信した出力も確認する。
- 単体試験で生成ソースにハードコードした行や認証情報が含まれないことを確認する。
