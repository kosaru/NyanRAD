# 初回の受入条件と確認する結果

対象は既存の[受入条件案](18-acceptance-criteria.md)の18項目。その項目を確認できる操作や証拠をまとめた。操作IDから個別図を引くには[IFDAM一覧](../ifdam/README.md)を参照する。照合元は `cde28ac93090782bdac903ada6492e36c2b608ca`。実測結果は今後、対象Commitと環境を付けて記録する。

| 受入条件案の項目 | 関連操作・資料 | 確認する結果 |
|---|---|---|
| 構築物 | [構成](15-web-source-architecture.md) | HTML・CSS・JavaScriptの実装と、提供されたNyanQL群の実行ファイルで動作することを、構成一覧と起動結果で確認 |
| プロジェクト | 001 CREATE・CREATEWITHFORM・EMPTYDIR・EXISTS・OPEN・SAVE・RELOAD | 画面付きの新規作成で部品のないフォーム1枚がデザイン画面で開く。画面なしの新規作成と既存プロジェクトの再開では自動追加がない。空の既存フォルダは生成直前に再確認し、既存ファイルがあれば生成を止める。保存後、開き直して各製品のソース・設定を再確認できる |
| 画面編集 | 002 FORMADD・EDIT・ALIGN、001 SAVE・OPEN | 部品の位置、寸法、プロパティが保存され、開き直して編集できる |
| コード編集 | 002 EVENT・CODEEDIT・FORMLOAD・EVENTARGS | イベントから本文を開き、本文がないときは未保存の雛形を表示する。保存して開き直しても手書き本文が残る |
| サーバー処理・SQL | 003 OPEN・EDIT・ERROR、004 START・LOG | 製品ごとのソースや設定を編集し、生成アプリの実行結果を確認できる |
| 接続 | 003 EDIT、004 START、[DB範囲](17-database-scope.md) | NyanPUIからの直接経路とNyan8経由のJSONの入出力を示す。個別の経路に対応する設定と実測が必要 |
| DB | 003 EDIT・ERROR、004 START・LOG、[DB範囲](17-database-scope.md) | SQLite、DuckDBそれぞれで基本CRUDと接続・SQL失敗の結果を記録する。確認用データと実測が必要 |
| 再編集 | 001 OPEN、002 UNSUPPORTED、003 ERROR | NyanRADで作成・保存したプロジェクトの構成を保ったまま、外部でイベント本文と対応属性を編集して開き直す。変更を保ちながら対応箇所を編集できる。非対応部分と元ファイルは保持され、制限の理由を確認できる |
| コピー・名前変更 | 002 COPY・RENAME・FORMRENAME・INVALID | コピー元の部品だけが元の処理を呼び、コピー先は新たに設定するまで呼ばない。元の処理があることを示し、コピーや名称変更で手書き本文を保持する。フォーム名変更でIDE管理の開始画面・画面間参照が新しい名前を指し、無効・重複名では元の名前と参照が残ることを確認 |
| Undo／Redo | 002 UNDO・UNDODELETE・UNDOAFTERSAVE、[編集細目](13-editing-details.md) | 戻した内容と再適用した内容を画面で確認する。保存後のUndoは未保存となる。確認表の002 UNDO補足から両方を追える |
| 未保存実行 | 004 UNSAVED・RUNSAVE・RUNSAVED・RUNCANCEL・RUNSAVEFAIL | ３つの選択に応じた保存・起動・中止の結果、および保存できなかった場合の結果を記録 |
| 未保存切替 | 001 SWITCHSAVE・SWITCHDISCARD・SWITCHCANCEL・SWITCHFAIL | ３つの選択に応じた切替結果。保存失敗時は理由と未保存内容が分かり、編集画面に留まる |
| 競合・保存失敗 | 001 CONFLICT・OVERWRITE・RECHECK・SAVEFAIL、004 BLOCK | 競合の差分と選択肢、失敗した対象、部分保存時に起動が止まることを確認 |
| 起動・再実行 | 002 STARTFORM、004 START・RESTART・RUNMISSING・PORTCONFLICT・PREVIEW・STARTFORMMISSING | 使用した設定・対象と起動結果、停止確認後の再実行、競合時の扱いを確認。「プレビューを開く」からSafari・Chromeで別タブを開き、生成アプリを操作できることを確認 |
| 一部起動失敗 | 004 PARTIAL・STOPFAIL | 起動できた対象と失敗した対象を識別でき、今回起動した対象だけが停止操作の対象となる |
| 停止・不明状態 | 004 STOP・UNKNOWN・STOPFAIL | 終了を確認できた状態と失敗・不明を区別し、他サービスは動作を続ける |
| ログ | 004 LOG・CLEAR・LOGFAIL | 対象と取得元、表示の省略や取得失敗が分かり、表示クリア後も保存ログが残る |
| IDE外利用 | 004 EXPORT、[持ち出し条件](31-export-scope-decision.md) | 出力先の環境で設定を補い起動する。DB未選択、SQLite選択、DuckDB選択の出力内容と、既知の認証情報欄の実値の扱いを確認 |

ブラウザーの検証は対応OSで入手できるSafari・Chromeの更新済み通常版を対象に行う。最低OS側と現在の環境で、OS・ブラウザー・実行ファイルの版と結果を残す。[判断記録](34-browser-support-policy.md)

この表は要件案と操作の対応を示す。承認用Snapshotと正式な要件候補には、残る表示・操作条件の同期と確認が必要。

開始フォームは、保存したフォームとIDEで編集中のフォームを別にして確認する。複数フォームで未指定のケースでは、設定案内を表示して起動しないことを確認する。[判断](37-start-form-decision.md)
