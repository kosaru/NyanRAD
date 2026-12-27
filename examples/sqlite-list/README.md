# NyanQL内蔵SQLiteの品目管理

`NyanPUI/html/forms/Form1.html` はNyanRADが出力する通常のHTML・CSS・JavaScriptです。「新しい品目」から品目名・倉庫・在庫数を入力して登録できます。既存の行を選ぶと在庫数の「保存」と、品目名・IDの確認付き「削除」が使えます。操作後はNyanQL内蔵SQLiteから一覧を読み直します。行選択では `value.key` と、倉庫を含む `value.row` を受け取れます。

NyanPUIの `/sqlite-items`、`/sqlite-stock`、`/sqlite-item` から、直接またはNyan8経由でNyanQLのSQLを呼びます。SQLiteで実行する `SELECT`、`INSERT`、`UPDATE`、`DELETE` は `NyanQL/sql` にあります。在庫数は0以上の整数です。品目IDはSQLiteが割り当てます。変更した品目を削除しようとした場合は再読込を案内します。

## この例を別のMacで動かす

1. `NyanQL` フォルダ内で、新しいファイル `items.sqlite` にだけ `sqlite3 items.sqlite < sql/demo-setup.sql` を実行します。
2. `NyanQL/config.example.json` を同じフォルダの `config.local.json` にコピーし、`BasicAuth.Password` にこの例専用のランダムな値を設定します。
3. `NyanPUI/sqlite-list.local.json` を作り、`{"port":8193,"username":"sqlite-demo","password":"設定した値","writeOrigin":"http://127.0.0.1:8092"}` を入れます。二つのローカル設定ファイルは自分だけが読める権限にします。デザイナーの参照用接続も使う場合は `writeOrigin` を除いた接続設定を `app/sqlite-list.local.json` に置きます。
4. 公開版NyanQL v1.1.26を `--config NyanQL/config.local.json --api NyanQL/api.json` で起動し、ローカル待ち受け対応のNyanPUIを `--config NyanPUI/config.json --api NyanPUI/api.json` で起動します。引数はこの例のフォルダからの相対パスです。
5. [フォームを開く](http://127.0.0.1:8092/) で登録・保存・削除を試します。最も新しい100件が一覧の対象です。`node examples/sqlite-list/generate-form.mjs` は、リポジトリのルートから同じHTMLを再生成する場合だけに使います。

この例のNyanQL v1.1.26は全インターフェースで待ち受けるため、専用のテストデータと専用の認証を使ってください。業務DBと認証情報の設定は、実環境のNyanQL側で管理します。フォームのHTMLにはDB認証情報を含めません。

## Nyan8を経由させる

上の手順で起動したNyanQLと同じSQLiteを使います。フォームとNyanQLのファイルは共用します。

1. `openssl rand -hex 24` でNyanPUIからNyan8への接続専用パスワードを作ります。
2. `Nyan8/nyanql-link.local.json` を作ります。`port`、`username`、`password` はNyanQLの値です。`nyanpuiAuthorization` には `Basic ` の後に `sqlite-nyanpui:手順1の値` をBase64にした文字列を続けます。下の `…` をそれぞれ置き換えます。

   ```json
   {"port":8193,"username":"sqlite-demo","password":"…","nyanpuiAuthorization":"Basic …"}
   ```

3. 公開版Nyan8 v1.1.22を `--config Nyan8/config.example.json --api Nyan8/api.json` で起動します。この設定では同じMacの `127.0.0.1:8195` で待ち受けます。
4. `NyanPUI/sqlite-list.local.json` の接続先をNyan8に変更します。NyanPUIの待受ポートを変える場合は、`writeOrigin` とフォームを開くURLにも同じポートを指定します。

   ```json
   {"port":8195,"username":"sqlite-nyanpui","password":"…","writeOrigin":"http://127.0.0.1:8092"}
   ```

5. [フォームを開く](http://127.0.0.1:8092/) で試します。直接接続も同時に使う場合は、NyanPUIフォルダを別にコピーし、待受ポートと `writeOrigin` を分けます。両方のフォームから同じ品目を確認できます。

ローカル設定は `chmod 600` で自分だけが読めるようにします。接続情報はサーバー側で読み込み、JavaScriptの実行はNyan8、SQLiteの読み書きはNyanQLが行います。
