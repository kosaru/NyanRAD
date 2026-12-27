# NyanQLのSQLiteを一覧表に表示する

`NyanPUI/html/forms/Form1.html` はNyanRADが出力する通常のHTML・CSS・JavaScriptです。「新しい品目」から品目名・倉庫・在庫数を入力して登録できます。既存の行を選ぶと在庫数の「保存」と、品目名・IDの確認付き「削除」が使えます。操作後はNyanQL内蔵SQLiteから一覧を読み直します。行選択では `value.key` と、倉庫を含む `value.row` を受け取れます。

NyanPUIの `/sqlite-items`、`/sqlite-stock`、`/sqlite-item` がNyanQLのSQLを呼びます。SQLiteで実行する `SELECT`、`INSERT`、`UPDATE`、`DELETE` は `NyanQL/sql` にあります。在庫数は0以上の整数です。品目IDはSQLiteが割り当てます。変更した品目を削除しようとした場合は再読込を案内します。

## この例を別のMacで動かす

1. `NyanQL` フォルダ内で、新しいファイル `items.sqlite` にだけ `sqlite3 items.sqlite < sql/demo-setup.sql` を実行します。
2. `NyanQL/config.example.json` を同じフォルダの `config.local.json` にコピーし、`BasicAuth.Password` にこの例専用のランダムな値を設定します。
3. `NyanPUI/sqlite-list.local.json` を作り、`{"port":8193,"username":"sqlite-demo","password":"設定した値","writeOrigin":"http://127.0.0.1:8092"}` を入れます。二つのローカル設定ファイルは自分だけが読める権限にします。デザイナーの参照用接続も使う場合は `writeOrigin` を除いた接続設定を `app/sqlite-list.local.json` に置きます。
4. 公開版NyanQL v1.1.26を `--config NyanQL/config.local.json --api NyanQL/api.json` で起動し、ローカル待ち受け対応のNyanPUIを `--config NyanPUI/config.json --api NyanPUI/api.json` で起動します。引数はこの例のフォルダからの相対パスです。
5. [フォームを開く](http://127.0.0.1:8092/) で登録・保存・削除を試します。最も新しい100件が一覧の対象です。`node examples/sqlite-list/generate-form.mjs` は、リポジトリのルートから同じHTMLを再生成する場合だけに使います。

この例のNyanQL v1.1.26は全インターフェースで待ち受けるため、専用のテストデータと専用の認証を使ってください。業務DBと認証情報の設定は、実環境のNyanQL側で管理します。フォームのHTMLにはDB認証情報を含めません。
