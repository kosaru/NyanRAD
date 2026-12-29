# NyanRADから品目管理の試用環境を選ぶ

- Baseline `REQ-WS-NYANRAD-003-R001`、成立 `EST-REQ-WS-NYANRAD-003-R001`、要件Commit `cd4ed10b9ef26e9ba6616e14c43488240e96c351`
- [Work Request WR-WS-NYANRAD-003-001 R006](https://github.com/kosaru/NyanRAD/blob/159388a116e2d66e24b4333e624b1af8b2b10711/planning/work-requests/WR-WS-NYANRAD-003-001-R006.yaml)、Attempt `ATT-INT-NYANRAD-003-EDIT-006`、起点 `4acdc5b1642b66a279689979af559cdc1465f06e`
- `IFDAM-NYANRAD-003` のEDIT・ERROR、[DB対応範囲](../requirements/17-database-scope.md)、[Webソース構成](../requirements/15-web-source-architecture.md)、[別タブでの実行確認](../requirements/35-preview-scope-decision.md)。

上部の「品目管理を試す」でSQLite・DuckDBと直接接続・Nyan8経由を指定する。SQLite・直接接続を既定とする。設定ファイルには各組み合わせのNyanPUIポートを指定する。「実行」は既存の試用環境の一覧APIへの読み取りで疎通確認し、成功した選択にだけ既存の通常フォームへのリンクを表示する。別タブで開くためデザイナーの編集中の状態を保持する。接続先を選び直すか閉じると以前の確認結果を破棄する。

接続先URLと起動コマンドをブラウザー入力として受け取らない。NyanRADの同一オリジンからの操作とループバック待ち受けを確認し、ローカル設定にある妥当なポートを固定のURL形式に組み立てる。読み取りは2秒に制限する。未設定、応答異常、停止時は理由を表示する。選んだ対象以外の経路へ切り替えない。起動済みの試用環境を使うため、既存プロセスの起動・停止やプロジェクトの書き戻しは依頼しない。操作キーやDB認証はこの読み取り確認のブラウザー入力に含めない。

既存のフォームとNyanPUI・Nyan8・NyanQLの設定、操作SQLは通常ソースを使用する。新しいファイルはNyanRADの操作画面と起動先のローカル設定。Chromeでは4組それぞれの画面をNyanRADのリンクから開き、一覧・登録・在庫変更・削除を操作する。Safariでも組み合わせの選択と試用フォームのCRUDを確認する。CIで両DB・両経路への確認、未設定、停止中、別オリジン、ローカル以外の待ち受けを検証する。
