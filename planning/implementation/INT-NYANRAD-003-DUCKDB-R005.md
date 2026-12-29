# 品目管理のDuckDB対応

- Baseline `REQ-WS-NYANRAD-003-R001`、成立記録 `EST-REQ-WS-NYANRAD-003-R001`、要件Commit `cd4ed10b9ef26e9ba6616e14c43488240e96c351`
- [Work Request WR-WS-NYANRAD-003-001 R005](https://github.com/kosaru/NyanRAD/blob/ceb6cbe1fd20aa3594e5571d8bf553a165173e74/planning/work-requests/WR-WS-NYANRAD-003-001-R005.yaml)、Attempt `ATT-INT-NYANRAD-003-EDIT-005`、起点 `66feb2d9739d92521a5392e97896d47b1e15616f`
- `IFDAM-NYANRAD-003` の `INT-NYANRAD-003-EDIT`・`INT-NYANRAD-003-ERROR)、[DB対応範囲](../requirements/17-database-scope.md)と[Webソース構成](../requirements/15-web-source-architecture.md)。

既存のフォームと同一オリジンのAPIを共用する。ブラウザーからは4操作をNyanPUIへ渡す。直接またはNyan8の固定4 APIを経由し、専用のDuckDBファイルを指定したNyanQLが読み書きする。SQLiteは既定として既存設定を使う。ブラウザー側の接続先設定と認証情報は不要で、エラー表示のDB名は両DBで通用する表現にした。

DuckDB専用の初期化SQLは採番用のシーケンスからIDを生成する。既存のSQLite同様に初期件より大きなIDを割り当て、削除したIDは再利用しない。列はJavaScriptで正確に扱える整数範囲を保つため `BIGINT` を使用。在庫は0以上であることをNyanQLとDBで確認する。4つの操作SQLは既存のプレースホルダーと `RETURNING` を使用する。在庫変更と削除は選択時の値をSQLで照合し、競合を成功扱いしない。両経路が1つのNyanQLと1つのDuckDBファイルを共用し、DB接続は1本とする。

試用データの初期化と実ファイルの照合にはDuckDB CLIを使う。フォーム動作中の読み書きは公開版NyanQL v1.1.26内蔵のDuckDBで行う。試験では書込後に一時テスト用NyanQLを停止し、ファイルをDuckDB CLIで読み取り専用に再オープンして結果を照合する。SQLiteとDuckDBのHTTP経路をCIで各2通り、ブラウザーからの操作をローカルで検証し、固定Commitと結果をPRに記録する。
