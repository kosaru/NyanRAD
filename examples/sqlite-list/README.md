# NyanQL内蔵データベースの品目管理

`NyanPUI/html/forms/Form1.html` はNyanRADが出力する通常のHTML・CSS・JavaScriptです。「新しい品目」から品目名・倉庫・在庫数を入力して登録できます。既存の行を選ぶと在庫数の「保存」と、品目名・IDの確認付き「削除」が使えます。操作後はNyanQL内蔵データベースから一覧を読み直します。既定はSQLiteで、サーバーの設定でDuckDBも選べます。行選択では `value.key` と、倉庫を含む `value.row` を受け取れます。

NyanPUIの `/sqlite-items`、`/sqlite-stock`、`/sqlite-item` から、直接またはNyan8経由でNyanQLのSQLを呼びます。両DBで実行する `SELECT`、`INSERT`、`UPDATE`、`DELETE` は `NyanQL/sql` にあります。在庫数は0以上の整数です。品目IDはデータベースが割り当てます。変更した品目を削除しようとした場合は再読込を案内します。

## この例を別のMacで動かす（既定のSQLite）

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

ローカル設定は `chmod 600` で自分だけが読めるようにします。接続情報はサーバー側で読み込み、JavaScriptの実行はNyan8、データベースの読み書きはNyanQLが行います。

## DuckDBを使う

フォーム、NyanPUI・Nyan8のAPI、NyanQLの操作SQLを共用します。接続したNyanQLの設定で、どちらのデータベースに書き込むかが決まります。

1. `NyanQL` フォルダで、`items.duckdb` がまだ存在しないことを確認してから `duckdb -bail items.duckdb < sql/demo-setup.duckdb.sql` を実行します。DuckDB CLIはこの試用データの準備と確認に使います。
2. `NyanQL/config.duckdb.example.json` を同じフォルダの `config.duckdb.local.json` にコピーし、専用のランダムな `BasicAuth.Password` を設定します。設定ファイルは `chmod 600` で自分だけが読めるようにします。
3. 公開版NyanQL v1.1.26を `--config NyanQL/config.duckdb.local.json --api NyanQL/api.json` で起動します。DuckDB用設定例の待ち受けは `8196`、ユーザー名は `duckdb-demo` です。
4. 直接接続では、NyanPUIの `sqlite-list.local.json` に手順3のポート・ユーザー名と手順2のパスワードを指定します。Nyan8経由では、同じ値をNyan8の `nyanql-link.local.json` に指定し、NyanPUIの接続先は上の手順どおりNyan8にします。
5. フォームを開き、一覧・新規登録・在庫の保存・確認付き削除を試します。

ファイルの初期化と読み書きを行うNyanQLは、同じDuckDBに対して一つだけ起動します。直接接続とNyan8経由を並行利用する場合も同じNyanQLを使います。ファイルをCLIで直接確認するときは、NyanQLを止めて読み取り専用で開きます。起動済みの試用画面からは、そのまま一覧を確認できます。

## NyanRADから起動・停止する

NyanRADが起動する品目管理専用の作業フォルダを用意します。初回だけ、NyanRADのルートから以下を実行します。作成済みのファイルはそのまま使います。DuckDBを使う場合、CLIは初回のデータ作成に使います。

```sh
demo_dir="$HOME/Library/Application Support/NyanRAD/Managed Item Demo"
mkdir -p -m 700 "$demo_dir"
(
  umask 077
  [ -e "$demo_dir/items.sqlite" ] || sqlite3 "$demo_dir/items.sqlite" < examples/sqlite-list/NyanQL/sql/demo-setup.sql
  [ -e "$demo_dir/items.duckdb" ] || duckdb -bail "$demo_dir/items.duckdb" < examples/sqlite-list/NyanQL/sql/demo-setup.duckdb.sql
)
```

`app/item-demo.example.json` を `app/item-demo.local.json` にコピーし、作業フォルダと手元の製品実行ファイルのパスを絶対パスで指定します。作業フォルダはシンボリックリンクを経由しないパスにします。ポートを変更する場合は他のサービスと重複しない値を指定します。以前のポートだけを指定する形式からは、サンプル設定を使って更新してください。

[NyanRADの操作手順](../../README.md#品目管理の試用)で起動・停止します。直接接続ではNyanPUIとNyanQL、Nyan8経由では3製品が起動します。品目は通常のSQLite・DuckDBファイルに保存されます。起動・停止中に問題が出た場合、作業フォルダ内の各実行フォルダにある製品別の `service.log` を確認できます。先に起動していたサービスは別扱いです。
