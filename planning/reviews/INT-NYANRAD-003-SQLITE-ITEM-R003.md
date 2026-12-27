# 試用品目の登録と削除の技術レビュー

- 成立記録 `EST-REQ-WS-NYANRAD-003-R001`、Baseline `REQ-WS-NYANRAD-003-R001`、要件 `cd4ed10b9ef26e9ba6616e14c43488240e96c351`、対象 `WS-NYANRAD-003`・`IFDAM-NYANRAD-003` EDIT・ERROR。
- 依頼 `WR-WS-NYANRAD-003-001 R003` `afa6e57c82548974e7a8c648c12c14b8bf295c03`、Attempt `ATT-INT-NYANRAD-003-EDIT-003`、起点 `fba7c58b50a4409a5e9f088d490bb967ed29e332`。
- [PR #21](https://github.com/kosaru/NyanRAD/pull/21) の固定レビュー・試験対象 `80d618478d92d9056842821c82916c235bea8d5e`、マージ候補と同じツリー。正式要件とIFDAMを照合し、Schema適合を確認した。

登録はSQLiteにIDの採番を任せ、選択行の削除で品目名とIDを確認する。DELETEは選択時の内容との照合を同じSQL文で行う。NyanPUIの通常サーバーJavaScriptとNyanQLの認証・SQLを使用し、配布HTMLに認証を書かない。試用プレビューは先行データを複製した専用SQLiteを使う。

ChromeとSafariで登録・在庫変更・削除の取消と確定、SQLiteに接続したHTTP試験で無効値・別オリジン・古い選択からの削除拒否・再参照を確認した。単体12件とHTMLの再生成を確認した。[設計と試験](https://github.com/kosaru/NyanRAD/blob/80d618478d92d9056842821c82916c235bea8d5e/planning/implementation/INT-NYANRAD-003-SQLITE-ITEM-R003.md)

Gate は `pending`。[macOS自動試験](https://github.com/kosaru/NyanRAD/actions/runs/52028864028)

## 技術判定

Verdict `conformant`、Gate `gate-passed`。判定者 ChatGPT。固定版の[macOS 26系のPR試験](https://github.com/kosaru/NyanRAD/actions/runs/52028864028)が成功しました。実SQLiteで登録、削除の反映と回帰を確認しました。

Integrated Commit `43ec7404fd79def72a6a9d8a74cd9ba29d68962e`。開発ブランチと試用画面が検証済みツリーの内容であることを確認しました。
