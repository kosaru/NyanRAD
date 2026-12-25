# NyanQLのSQLiteを一覧表に表示する

`NyanPUI/html/forms/Form1.html` はNyanRADが出力する通常のHTML・CSS・JavaScriptです。NyanPUIの `/sqlite-items` が、サーバー側でNyanQLの `/items` を呼びます。NyanQLが内蔵SQLiteで `NyanQL/sql/items.sql` を実行し、結果を一覧表に表示します。行を選ぶと `RowSelect` の `value.key` と `value.row` を受け取れます。画面にない倉庫も行データに含まれます。

## この例を別のMacで動かす

1. `NyanQL` フォルダ内で、新しいファイル `items.sqlite` にだけ `sqlite3 items.sqlite < sql/demo-setup.sql` を実行します。
2. `NyanQL/config.example.json` を同じフォルダの `config.local.json` にコピーし、`BasicAuth.Password` にこの例専用のランダムな値を設定します。 `DBName` の `_query_only=1` はSQLiteを参照専用にします。
3. `NyanPUI/sqlite-list.local.json` を作り、`{"port":8193,"username":"sqlite-demo","password":"設定した値"}` を入れます。二つのローカル設定ファイルは自分だけが読める権限にします。デザイナー内でも使う場合は同じ接続設定を `app/sqlite-list.local.json` に置きます。
4. 公開版NyanQL v1.1.26を `--config NyanQL/config.local.json --api NyanQL/api.json` で起動し、ローカル待ち受け対応のNyanPUIを `--config NyanPUI/config.json --api NyanPUI/api.json` で起動します。引数はこの例のフォルダからの相対パスです。
5. [フォームを開く](http://127.0.0.1:8092/) から行を選びます。作成済みのHTMLをそのまま配信できます。`node examples/sqlite-list/generate-form.mjs` は、リポジトリのルートから同じHTMLを再生成する場合だけに使います。

この例のNyanQL v1.1.26は全インターフェースで待ち受けるため、専用のテストデータと専用の認証を使ってください。業務DBと認証情報の設定は、実環境のNyanQL側で管理します。フォームのHTMLにはDB認証情報を含めません。
