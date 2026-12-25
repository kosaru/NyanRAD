# 一覧から選んだ品目の在庫を保存する

Baseline `REQ-WS-NYANRAD-003-R001`、対象 EDIT・ERROR。起点は [SQLite参照の統合版](https://github.com/kosaru/NyanRAD/commit/072e36e8d7703993ec3eed3dfbfe30afe6fa9446)。[作業指示 R002](https://github.com/kosaru/NyanRAD/blob/8cdad05b12b96b595c231a483f2e203b8b481d8a/planning/work-requests/WR-WS-NYANRAD-003-001-R002.yaml)

一覧の `RowSelect` が品目名と在庫数をフォームへ表示する。保存が成功した場合は一覧を読み直し、選択を解除する。入力値が0以上の整数でない場合は入力を保持する。接続の失敗時にも入力値を保持する。選択時の在庫数とSQLiteの現在値が合わない場合は再読込を案内する。

ブラウザーから同じ配信元のNyanPUIへJSONを送る。NyanPUIは試用フォームのオリジンと入力値を確認し、通常のサーバーJavaScriptの `nyanJsonAPI` でNyanQLを呼ぶ。NyanQLは整数を検証し、SQLのバインド値で `UPDATE … WHERE id = … AND stock = … RETURNING …` を実行する。対象と元値の照合と置換はSQLiteの一つの文で行う。認証情報はローカルのサーバー設定に置く。対象は専用の試用DBである。

試用画面は [単独実行用ソース](../../examples/sqlite-list/README.md) のHTML・CSS・JavaScript、両製品の設定・API、SQLiteのSQLを使用する。デザイナーのファイル書き戻しとは別の処理である。

## 確認

- 公開版NyanQL v1.1.26とSQLiteを使用。ブラウザーでの行選択、入力、保存、一覧・ページ再読込とSQLiteへの反映を確認する。
- 無効な在庫値、異なるオリジン、存在しない品目、選択後の値との不一致、接続と参照の回帰を確認する。
- 出力HTMLの内容がデザイナーの通常のソース生成と一致することを確認する。
