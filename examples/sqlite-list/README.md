# NyanQLのSQLiteを一覧表に表示する

`NyanPUI/html/forms/Form1.html` はNyanRADが出力する通常のHTML・CSS・JavaScriptです。一覧で品目を選ぶと名前と在庫数が入り、「保存」でNyanQL内蔵のSQLiteを更新します。保存後に一覧を読み直します。行選択では `value.key` と、倉庫を含む `value.row` を受け取れます。

NyanPUIの `/sqlite-items` と `/sqlite-stock` が、NyanQLの `/items` と `/stock` を呼びます。SQLiteで実行する `SELECT` と `UPDATE` は `NyanQL/sql` にあります。在庫数は0以上の整数です。選択時から在庫が変わっている場合は保存を止め、再読込を案内します。

## この例を別のMacで動かす

1. `NyanQL` フォルダ内で、新しいファイル `items.sqlite` にだけ `sqlite3 items.sqlite < sql/demo-setup.sql` を実行します。
2. `NyanQL/config.example.json` を同じフォルダの `config.local.json` にコピーし、`BasicAuth.Password` にこの例専用のランダムな値を設定します。
3. `NyanPUI/sqlite-list.local.json` を作り、`{"port":8193,"username":"sqlite-demo","password":"設定した値","writeOrigin":"http://127.0.0.1:8092"}` を入れます。二つのローカル設定ファイルは自分だけが読める権限にします。デザイナーの参照用接続も使う場合は `writeOrigin` を除いた接続設定を `app/sqlite-list.local.json` に置きます。
4. 公開版NyanQL v1.1.26を `--config NyanQL/config.local.json --api NyanQL/api.json` で起動し、ローカル待ち受け対応のNyanPUIを `--config NyanPUI/config.json --api NyanPUI/api.json` で起動します。引数はこの例のフォルダからの相対パスです。
5. [フォームを開く](http://127.0.0.1:8092/) で品目を選び、在庫数を入力して「保存」を押します。再度開くと保存した在庫が表示されます。`node examples/sqlite-list/generate-form.mjs` は、リポジトリのルートから同じHTMLを再生成する場合だけに使います。

この例のNyanQL v1.1.26は全インターフェースで待ち受けるため、専用のテストデータと専用の認証を使ってください。業務DBと認証情報の設定は、実環境のNyanQL側で管理します。フォームのHTMLにはDB認証情報を含めません。
