# 品目管理のNyan8経由

- Baseline `REQ-WS-NYANRAD-003-R001`、成立記録 `EST-REQ-WS-NYANRAD-003-R001`、要件Commit `cd4ed10b9ef26e9ba6616e14c43488240e96c351`
- Work Request [WR-WS-NYANRAD-003-001 R004](https://github.com/kosaru/NyanRAD/blob/7d84ddfcf1a29f6d098ee26922d2a466dbd5cc2f/planning/work-requests/WR-WS-NYANRAD-003-001-R004.yaml)、Attempt `ATT-INT-NYANRAD-003-EDIT-004`、起点 `43ec7404fd79def72a6a9d8a74cd9ba29d68962e`
- IFDAM `IFDAM-NYANRAD-003`、`INT-NYANRAD-003-EDIT` と `INT-NYANRAD-003-ERROR`。[DB対応範囲](../requirements/17-database-scope.md)と[Webソース構成](../requirements/15-web-source-architecture.md)。

`Form1.html` の一覧・登録・在庫保存・確認付き削除は、既存の同一オリジンのNyanPUI APIを呼び出す。NyanPUIのローカル接続設定で経路を選び、Nyan8経由では画面やSQLiteのSQLを共用する。Nyan8は独立したサーバー間の認証を確認し、固定4 APIの必要項目だけをNyanQLへ送る。NyanQLの既存チェックとSQLバインドを経て試用SQLiteを操作する。登録時の採番と在庫保存・削除時の競合検出は既存のSQLで行う。

接続情報はブラウザーから取得できないローカル設定に分ける。Nyan8はループバックで待ち受け、APIのWebSocketは無効にする。NyanQLとの接続失敗は成功として返さない。NyanPUIの画面由来のリクエスト検証と失敗時の表示も両経路で利用する。

例の起動方法は[品目管理サンプル](../../examples/sqlite-list/README.md)に記載。検証では `tests/local-projects-smoke.py` を直接経路と `--nyan8` 付きで実行する。Chromeでは一覧再読込と各書き込みの結果をSQLiteファイルからも照合する。Safariでは一覧・登録・更新・削除確認後のDB状態を照合する。Nyan8両側の認証、Nyan8からのJSON制約、競合、別オリジン、および失敗時にSQLiteの内容が変化しないことを含む。検証対象Commitと結果はPRとCIに記録する。
