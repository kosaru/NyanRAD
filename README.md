# NyanRAD

NyanQLフレームワーク群を、VB6のような統合開発環境で使えるようにする構想です。
VB6のように部品を配置して画面を作り、生成物をソースコードとして扱うことを目指します。

現在は人間の明示承認を受け、要件定義に着手しています。企画確認書は初稿です。正式Baseline・実装開始は未成立です。

- [初期版の統合確認資料](planning/requirements/20-consolidated-requirements.md)
- [残件の分類と進め方](planning/requirements/21-remaining-items.md)
- [企画確認書（初稿）](planning/requirements/01-project-brief.md)
- [進捗一覧・次の作業](planning/progress.md)
- [全体追跡Issue](https://github.com/kosaru/NyanRAD/issues/1)
- [構想・前提・未決定事項](planning/requests/DR-NYANRAD-001/discussion-summary.md)
- [VB6との対応表・生成ソース例](planning/requests/DR-NYANRAD-001/vb6-nyan-mapping.md)
- [内部受付記録](planning/requests/DR-NYANRAD-001/request.yaml)
- [判断履歴](planning/requests/DR-NYANRAD-001/decision-log.md)

開発プロセスの正本は [kosaru/AI-powered-development](https://github.com/kosaru/AI-powered-development) の現在の仕様です。このリポジトリで詳細ルールを再定義しません。

現在の役割はSandbox（開発作業用）です。初回正式リリース時にこのリポジトリを正式版用へ切り替え、次版開発ではここからフォークしたリポジトリをSandboxとする、という要求者の運用方針を採用します。詳細は[判断履歴](planning/requests/DR-NYANRAD-001/decision-log.md)を参照してください。

## ライセンス

NyanRAD本体は [MITライセンス](LICENSE) で公開します。NyanQL群、依存物、出典を明示した外部資料にはそれぞれの条件が適用されます。利用者が持ち出す既存DB、手書きコード、第三者素材の条件はそれぞれの権利者に従います。[ライセンスの判断](planning/requirements/32-license-decision.md)

## デザイナーの開発版を試す

起動すると練習用の `Form1` が開きます。左の部品を中央のフォームへドラッグして、右のプロパティを編集します。部品の移動はドラッグ、サイズ変更は選択枠の右下のつまみを使います。「HTMLソース」で生成結果を確認でき、「HTMLをダウンロード」でNyanPUIのフォームとして使える通常のHTMLを取得できます。練習とダウンロードには操作キーは不要です。

操作キーを使うのは「新規・開く」でローカルのプロジェクトを作成・読み込むときです。現在のデザイナーでの変更は未保存として保持されます。元ファイルへの書き戻しは後続の対象です。
フォームの空白または左のフォームファイルを選ぶと、右の欄でフォームの名前、画面タイトル、幅・高さと背景色を変更できます。部品をダブルクリックするか「コード」でイベントを開き、JavaScriptの処理を書けます。出力するHTMLには通常のブラウザーJavaScriptが入り、作った処理は出力したフォームを開いたときに動きます。

NyanPUIは[ローカル待ち受け対応の検証用ビルド](planning/upstream/NyanPUI/README.md)を使用します。作業用フォルダは自分だけがアクセスできる場所に作成し、権限を `700` にします。シンボリックリンクを通らない絶対パスを指定します。

`app/local-settings.example.json` を `app/local-settings.json` にコピーし、`workspace` にその絶対パス、`token` に `openssl rand -hex 32` で生成した操作キーを設定します。設定ファイルの権限は `600` にします。

```sh
/path/to/NyanPUI --config ./app/config.json --api ./app/api.json
```

ブラウザーで [http://127.0.0.1:8090/](http://127.0.0.1:8090/) を開き、操作キーを入力すると、作業フォルダ内にプロジェクトを作成できます。サブフォルダを選ぶ場合は作業フォルダからの相対パスを入力します。

### 品目管理の試用

NyanRADの上部にある「品目管理を試す」を押します。データベースと接続経路を選び、「実行」で接続を確認してから「品目管理を開く（別タブ）」を押します。既定はSQLiteと直接接続です。

別のMacでは[品目管理サンプル](examples/sqlite-list/README.md)の手順で、使う組み合わせのサービスを先に起動します。`app/item-demo.example.json` を `app/item-demo.local.json` にコピーし、各欄に品目管理を配信するNyanPUIのポートを指定します。利用しない欄は省略できます。認証情報は各サービスのローカル設定に置きます。試用フォームを開く操作に操作キーは不要です。
