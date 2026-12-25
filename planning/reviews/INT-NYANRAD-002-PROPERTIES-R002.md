# 部品別プロパティのレビュー

| 項目 | 固定値 |
| --- | --- |
| Baseline・成立 | `REQ-WS-NYANRAD-002-R001`、`EST-REQ-WS-NYANRAD-002-R001` |
| 要件 | `cd4ed10b9ef26e9ba6616e14c43488240e96c351` |
| 対象 | `WS-NYANRAD-002`、`IFDAM-NYANRAD-002`、`INT-NYANRAD-002-EDIT`・`INVALID`・`CLIP` |
| 依頼 R002・Attempt | `WR-WS-NYANRAD-002-001`、`58deefb0589fe4e717d15b39230b48838657592f`、`ATT-INT-NYANRAD-002-EDIT-002` |
| 起点 | `ad37ce93913a7b7e821b9ead94399a016e3a229d` |
| PR | [#16](https://github.com/kosaru/NyanRAD/pull/16) |
| Reviewed Head / Tested | `1b68f316db6ae734fb668f579a9f6f72ddf2aac2` |

- 承認済み要件とIFDAMの内容は同一。既存のブラウザー内編集を拡張し、製品のDBや保存処理は変更しない。
- 「選択欄」「チェック」「入力欄」「複数行入力」「ラベル」「一覧表」の不足を通常HTMLの属性・要素に対応づけた。ボタンの既存項目を維持。配置選択で既存部品を掴まないようにした。
- 単体試験9件、管理入口の回帰、ChromeとSafariで部品別設定、ダウンロードしたHTMLの通常ブラウザー表示、選択肢の初期値と並び順の再読込、旧版HTMLと手書き変更の保護を確認した。
- フォーム自体の編集、イベント、一覧表の行選択、既存ファイルの書き戻しは後続。

Gate は `pending`。[自動試験](https://github.com/kosaru/NyanRAD/actions/runs/51712059274)

## 技術判定

Verdict `conformant`、Gate `gate-passed`。判定者 ChatGPT。レビューと試験の対象 `1b68f316db6ae734fb668f579a9f6f72ddf2aac2` は一致し、[macOS 26系のPR自動試験](https://github.com/kosaru/NyanRAD/actions/runs/51712059274)も成功。

Integrated Commit `c0e8af09fe9af636b1e10a022197cdadf77838f1`。統合後のツリーが確認済みの版と一致。
