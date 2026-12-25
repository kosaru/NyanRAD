# 部品ごとのプロパティを編集する

対象は IFDAM-NYANRAD-002 の EDIT、INVALID、CLIP。正式要件は `REQ-WS-NYANRAD-002-R001`。起点は [PR #15の統合版](https://github.com/kosaru/NyanRAD/commit/ad37ce93913a7b7e821b9ead94399a016e3a229d)。[作業指示 R002](https://github.com/kosaru/NyanRAD/blob/58deefb0589fe4e717d15b39230b48838657592f/planning/work-requests/WR-WS-NYANRAD-002-001-R002.yaml)

| 部品 | 右欄で追加した項目 | 通常のHTMLへの対応 |
| --- | --- | --- |
| 選択欄 | 候補の表示と値、追加・削除・並べ替え、初期選択 | `option` の表示、`value` と `selected` |
| チェック | 初期状態 | `input type="checkbox"` の `checked` |
| 入力欄・複数行入力 | 案内文字、読み取り専用、改行を含む複数行の初期値 | `placeholder`、`readonly` と通常のHTMLの初期値 |
| ラベル | 対応する入力部品 | `label` の `for`。接続先の名前変更にも反映する |
| 一覧表 | 列の名前、見出し、幅、追加・削除・並べ替え | `colgroup` と `th`。列名は `data-field` |
| ボタン | 初回版の表示文字と有効状態を使用 | `button` のテキストと `disabled` |

設定はブラウザーの編集中の状態に反映し、既存ファイルの書き込みは行わない。以前のデザイナーが生成した単一の選択肢・列とチェック欄も新しいプロパティに対応づける。未対応の手書きソースは読み取り表示を維持する。フォーム全体のプロパティ、イベント、一覧表の行選択は後続で扱う。

ChromeとSafariで部品別設定を入力し、ダウンロードしたHTMLと再読込を検証する。単体試験は属性、選択肢と列の順序、入力値の拒否を検証する。
