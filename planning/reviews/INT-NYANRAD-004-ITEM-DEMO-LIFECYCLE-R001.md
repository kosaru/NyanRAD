# 品目管理の起動と停止の技術レビュー

- 成立 `EST-REQ-WS-NYANRAD-004-R001`、Baseline `REQ-WS-NYANRAD-004-R001`、要件 `cd4ed10b9ef26e9ba6616e14c43488240e96c351`、対象 `WS-NYANRAD-004` と `IFDAM-NYANRAD-004`。
- Work Request `WR-WS-NYANRAD-004-001 R001` `3b4122122c15561a269d14dc11d49946780e9d47`、Attempt `ATT-INT-NYANRAD-004-START-001`、起点 `63f0da883e4457bfdbfe433446cc75d129f65a32`。
- [PR #25](https://github.com/kosaru/NyanRAD/pull/25)。レビュー・試験対象 `5c2da9e01d6ed84c4502f6602ee735f4e797eed4`、マージ候補 `8018e47e90ca0953b9b62b33e2ec1c9a55e7eeff` とツリーが一致。
- [設計と試験](https://github.com/kosaru/NyanRAD/blob/5c2da9e01d6ed84c4502f6602ee735f4e797eed4/planning/implementation/INT-NYANRAD-004-ITEM-DEMO-LIFECYCLE-R001.md)。

正式Baseline、引渡しの対象、IFDAMの正本Schema、開始・途中失敗・停止・不明・再実行と別タブの経路を照合した。保存済みの通常ソース・試用DBを起動し、構成ごとのWebポートで別の構成への書き込みを防ぐ。SQLite・直接接続が既定。開始・停止の入力に実行ファイルやコマンドを含めない。macOSのユーザーセッションとlaunchdの登録元、実行IDを照合し、停止要求後に実際の終了を確認する。今回の対象は専用の試用機能で、Issue #14は範囲外。

固定HeadでNode 12試験、生成HTMLのバイト一致、未起動から4構成の起動・停止、実製品でのCRUDを確認。Chromeで別タブの登録・変更・削除、NyanRADの再読込後の停止、実DBを開き直した結果が一致した。無効な操作、古い実行ID、重複起動、既存リスナー、起動途中の失敗と後始末を確認した。このMacのNyanRADでも4構成を開いて停止し、別途起動済みの試用サービスへの影響がないことを確認した。

Gateは `pending`。[PRのmacOS試験](https://github.com/kosaru/NyanRAD/actions/runs/53055719202) と [固定HeadのmacOS試験](https://github.com/kosaru/NyanRAD/actions/runs/53055672176) を確認中。
