# 一覧表の行選択

Baseline `REQ-WS-NYANRAD-002-R001`、対象 ROWKEY・ROWINDEX・ROWDUP・ROWRELOAD。起点は [PR #17の統合版](https://github.com/kosaru/NyanRAD/commit/099e9c90caaf3e2c59fb42153b7c430d7e2406d1)。[作業指示 R004](https://github.com/kosaru/NyanRAD/blob/9e3b030634a1dfe705ab4176296a1c9dbf3000b7/planning/work-requests/WR-WS-NYANRAD-002-001-R004.yaml)

一覧表の右側で行データのJSON配列と、必要に応じて行キーの項目名を設定する。列名は表示する項目を表す。キー列は非表示でも利用でき、イベントには選んだ行の全項目を渡す。初期行データとキーはHTMLのデータ属性、描画・選択・イベント登録は通常のJavaScriptで出力し、NyanPUIの通常のHTML配信で動く。

## コードを書く

一覧表をダブルクリックし「行選択 (RowSelect)」に処理を書く。引数は `target`（HTMLのtable）、`value`（選択結果）、`event`（ブラウザーのclick）。`value` には `key`、`row`（選択時点のデータのコピー）、`rowNumber`（1開始）、`keyMode`（`field` または `index`）が入る。数字と文字列のキーは型を保持する。項目を指定しない場合、キーは現在の表示順の行番号で、一覧にもその旨を表示する。指定キーが空欄・無効・重複している一覧では警告し、行選択イベントを呼ばない。

行を入れ替えるときは標準DOMイベントを使う。以前の選択は解除され、入れ替え自体では行選択イベントを発生させない。

```javascript
table.dispatchEvent(new CustomEvent("rowschange", {detail: newRows}));
```

プレビューは分離したiframeで出力を実行する。デザイナーには行データと本文を保存していない編集状態として保持する。実データ接続、既存ファイルへの書き戻し・ソート・セル編集はこの作業の範囲外。

## 確認

- ChromeでプレビューとNyanPUI配信の両方を使用。文字列・数値キー、全項目の受渡し、キーボード選択、キー未指定、重複・欠落、再読込時の選択解除、ソースの再読込を試験する。
- Safariで行キー設定、サンプル行、イベント編集と生成ソースの行選択を試験する。
- 単体試験で形式、出力のエスケープ、HTML・CSS・標準JavaScriptの生成を確認する。
