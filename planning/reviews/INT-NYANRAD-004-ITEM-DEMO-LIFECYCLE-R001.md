# 品目管理の起動と停止の技術レビュー

- 成立 `EST-REQ-WS-NYANRAD-004-R001`、Baseline `REQ-WS-NYANRAD-004-R001`、要件 `cd4ed10b9ef26e9ba6616e14c43488240e96c351`、対象 `WS-NYANRAD-004` と `IFDAM-NYANRAD-004`。
- Work Request `WR-WS-NYANRAD-004-001 R001` `3b4122122c15561a269d14dc11d49946780e9d47`、Attempt `ATT-INT-NYANRAD-004-START-001`、起点 `63f0da883e4457bfdbfe433446cc75d129f65a32`。
- [PR #25](https://github.com/kosaru/NyanRAD/pull/25)。レビュー・試験対象 `fec17e344270286729e70722005458281179e6fe`、マージ候補 `be00be113859d0b5644979fa78fde9f194fe08eb` とツリーが一致。
- [設計と試験](https://github.com/kosaru/NyanRAD/blob/5c2da9e01d6ed84c4502f6602ee735f4e797eed4/planning/implementation/INT-NYANRAD-004-ITEM-DEMO-LIFECYCLE-R001.md)。

正式Baseline、引渡しの対象、IFDAMの正本Schema、開始・途中失敗・停止・不明・再実行と別タブの経路を照合した。保存済みの通常ソース・試用DBを起動し、構成ごとのWebポートで別の構成への書き込みを防ぐ。SQLite・直接接続が既定。開始・停止の入力に実行ファイルやコマンドを含めない。macOSのユーザーセッションとlaunchdの登録元、実行IDを照合し、停止要求後に実際の終了を確認する。今回の対象は専用の試用機能で、Issue #14は範囲外。

固定HeadでNode 12試験、生成HTMLのバイト一致、未起動から4構成の起動・停止、実製品でのCRUDを確認。Chromeで別タブの登録・変更・削除、NyanRADの再読込後の停止、実DBを開き直した結果が一致した。無効な操作、古い実行ID、重複起動、既存リスナー、起動途中の失敗と後始末を確認した。このMacのNyanRADでも4構成を開いて停止し、別途起動済みの試用サービスへの影響がないことを確認した。

SQLite・Nyan8経由ではSafariでも、NyanRADの実行・試用フォームのCRUD・停止、SQLiteの再確認が成功した。Safariの既存デザイナー総合テストは完了通知が時間内に届かず、今回の機能は専用のシナリオで別に確認した。LAN側アドレスからの品目4 APIに、有効な認証を付けても接続元の条件で拒否されることを確認した。

## 技術判定

Verdict `conformant`、Gate `gate-passed`。判定者 ChatGPT。[PRのmacOS自動試験](https://github.com/kosaru/NyanRAD/actions/runs/53056015475)、[固定HeadのmacOS自動試験](https://github.com/kosaru/NyanRAD/actions/runs/53056009623) が4構成で成功した。初回のPR試験のタイムアウトに対し、各サービスが待ち受けを開始するまでの期限を8秒へ変更し、終了を確認できた場合は早く失敗を返すようにした。Work Start、固定Head・試験結果とマージ候補のツリーを再照合した。

Integrated Commit `0f7bed771305bcb79444bd45776cf1cbc46d34da`。開発ブランチに反映し、検証済みツリーと同一であることを再取得して確認した。このMacのNyanRADは統合済みの画面を配信し、管理対象の試用サービスを停止した状態で次の実行ができる。
