# 品目管理の接続先選択の技術レビュー

- 成立 `EST-REQ-WS-NYANRAD-003-R001`、要件 `REQ-WS-NYANRAD-003-R001` `cd4ed10b9ef26e9ba6616e14c43488240e96c351`、対象 `WS-NYANRAD-003` の `IFDAM-NYANRAD-003` EDIT・ERROR
- Work Request `WR-WS-NYANRAD-003-001 R006` `159388a116e2d66e24b4333e624b1af8b2b10711`、Attempt `ATT-INT-NYANRAD-003-EDIT-006`、起点 `4acdc5b1642b66a279689979af559cdc1465f06e`
- [PR #24](https://github.com/kosaru/NyanRAD/pull/24) のレビュー・試験対象 `15d67fc0aaae003bd0ee99f4b752ffe59da05e6f`。マージ候補 `ea668ed8281993b04a94815ddd5dc2ff8debbaf4` とツリーが一致
- [設計・コード・試験の対応](https://github.com/kosaru/NyanRAD/blob/15d67fc0aaae003bd0ee99f4b752ffe59da05e6f/planning/implementation/INT-NYANRAD-003-ITEM-DEMO-R006.md)

正式BaselineとHandoff Eligibility、IFDAMの正本Schema、Human-AIの対応、既存要件のDB既定・両経路・実行結果の別タブ表示を照合した。選択は試用フォームの既存経路を使う。NyanRADが起動済みのサービスの品目一覧を確認し、接続に失敗した場合はリンクを表示しない。同じMacのNyanRAD画面から操作でき、接続先はローカル設定のポートに限定する。通常の生成フォーム、NyanPUI・Nyan8・NyanQLのサンプルソースを変更していない。Issue #14の判断は今回の試用機能に影響しない。

固定HeadでNode 12試験、生成HTMLのバイト一致、4組のHTTP試験を確認した。ChromeでNyanRADの選択画面から4つの試用フォームを別タブで開き、一覧・登録・在庫保存・削除の取消と確定を操作し、対応する実DBを読んで照合した。Safariでも4組の選択、リンクとCRUDを確認した。利用者用のNyanRAD画面から4組の試用フォームが開き、編集中のフォームが保持されることも確認した。未設定、外部オリジン、停止、別の組み合わせへの切替、無効な選択での拒否を確認した。

## 技術判定

Verdict `conformant`、Gate `gate-passed`。判定者 ChatGPT。[固定HeadのmacOS CI](https://github.com/kosaru/NyanRAD/actions/runs/52455665876) は全4経路で成功した。対象ブランチに必須Status Checkの設定はない。マージ候補 `ea668ed8281993b04a94815ddd5dc2ff8debbaf4` はCI済みHeadと同じツリーで、取得したマージ候補自体からmacOSで全4経路を再実行し成功した。GitHubの[PRイベント](https://github.com/kosaru/NyanRAD/actions/runs/52455718562)と[検証ブランチ](https://github.com/kosaru/NyanRAD/actions/runs/52455905831) の追加ジョブはランナー待ちで取り消され、再実行した。判定のCI証拠は成功した固定Headの実行に置く。

Integrated Commit `63f0da883e4457bfdbfe433446cc75d129f65a32`。開発ブランチへ反映後、検証済みツリーとの一致と、このMacのNyanRADから4通りの試用先へ接続できることを確認した。
