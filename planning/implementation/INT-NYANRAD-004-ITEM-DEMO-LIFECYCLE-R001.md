# 品目管理の起動と停止

- 成立 `EST-REQ-WS-NYANRAD-004-R001`、Baseline `REQ-WS-NYANRAD-004-R001`、要件Commit `cd4ed10b9ef26e9ba6616e14c43488240e96c351`
- [Work Request WR-WS-NYANRAD-004-001 R001](https://github.com/kosaru/NyanRAD/blob/3b4122122c15561a269d14dc11d49946780e9d47/planning/work-requests/WR-WS-NYANRAD-004-001-R001.yaml)、Attempt `ATT-INT-NYANRAD-004-START-001`、起点 `63f0da883e4457bfdbfe433446cc75d129f65a32`
- `IFDAM-NYANRAD-004` のSTART、PARTIAL、STOP、STOPFAIL、UNKNOWN、RESTART、RUNMISSING、PORTCONFLICT、PREVIEW。[実行と停止の要件](../requirements/16-run-lifecycle.md)

「実行」は保存済みの品目管理を使用する。選択した製品の通常ソースを個別の実行フォルダへ置き、製品の通常JSON設定を作る。既定のSQLiteとDuckDBは専用の永続ファイルを使う。直接接続はNyanQLとNyanPUI、Nyan8経由は間にNyan8を起動する。試用環境のセットアップは[起動手順](../../examples/sqlite-list/README.md#nyanradから起動停止する)に記載。操作キーの入力は不要。

NyanRADのサーバーJavaScriptが、macOS標準のlaunchdへ個別のジョブを登録する。NyanRADのプロセスとブラウザーが閉じても登録は維持される。同時要求は作業フォルダのロックで直列化し、1構成に制限する。準備完了の確認にはジョブ所有の待ち受けと品目一覧への接続を使う。起動したフォームは別タブで開く。構成ごとのNyanPUIポートを分け、以前の構成のタブから別のDBに書き込まれないようにする。

停止前に、ランダムな実行IDとlaunchd上の登録元ファイル、ユーザーセッションを照合する。対象へ終了を依頼し、終了を確認してから登録を解除する。確認できない場合は失敗・不明を表示する。ポート競合では既存サービスへ停止を送らない。途中で失敗したら今回のジョブだけを対象に同じ方法で終了する。ログは製品別ファイルに残す。

ブラウザー入力は操作名・DB・経路・実行IDに限定する。実行ファイルやデータはローカル設定に置き、同じMacの同一オリジンだけから操作する。NyanPUIとNyan8はループバックで待ち受ける。NyanQL v1.1.26の待ち受け仕様を踏まえ、管理起動時は実行ごとのサーバー間認証を使い、品目の4 APIはNyanQLで実際の接続元が同じMacであることを確認する。

macOSで、未起動時の4構成、別タブからのCRUD、再読込後の停止、DBへの反映、二重起動、古い実行ID、第三者の待ち受け、一部起動失敗を検証する。任意プロジェクトの実行、ファイル書き戻しとログ閲覧画面は対象外。
