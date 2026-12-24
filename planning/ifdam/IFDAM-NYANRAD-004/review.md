# アプリを実行して動作を確認する：IFDAM確認用初稿

![処理フロー 1/2](flow-01.svg)

![処理フロー 2/2](flow-02.svg)

[全体図](flow.svg)（分割図の重複行は見切れ防止のため）

各処理のIDを選ぶと、開始画面・操作・機能・データ・結果・終了画面を示す個別図を開けます。条件は下表をご覧ください。

| Interaction | 種別 | 条件 | 返す結果 |
|---|---|---|---|
| [INT-NYANRAD-004-START](diagrams/01.svg) | normal | 部分保存がなく未保存時の選択を解決し二重起動でない | 対象ごとの起動結果とプレビュー先を表示する |
| [INT-NYANRAD-004-BLOCK](diagrams/02.svg) | exception | 保存内容が部分保存で混在 | 新規起動せず解消すべき対象を表示する |
| [INT-NYANRAD-004-PARTIAL](diagrams/03.svg) | exception | 今回起動したサービスの一部が失敗 | 今回起動した対象だけを停止し失敗・不明も表示する |
| [INT-NYANRAD-004-STOP](diagrams/04.svg) | normal | 管理対象の所有を確認できる | 実際の終了確認を停止結果として表示する |
| [INT-NYANRAD-004-UNKNOWN](diagrams/05.svg) | exception | 所有・終了を確認できない | 不明・失敗を停止済みと区別し自動強制終了しない |
| [INT-NYANRAD-004-LOG](diagrams/06.svg) | normal | 対象からログを取得できる | 上限と省略を示し表示クリアでログファイルを消さない |
| [INT-NYANRAD-004-EXPORT](diagrams/07.svg) | normal | 対象の保存済み内容を確認できる | 保存済みソースと出力用設定を渡す。既知の認証情報の実値を除き補う項目を示す。明示選択したSQLiteまたはDuckDBファイルを含める |
| [INT-NYANRAD-004-UNSAVED](diagrams/08.svg) | alternative | 未保存変更がある | 保存して実行・保存済み内容で実行・中止の選択を示す |
| [INT-NYANRAD-004-RUNSAVE](diagrams/09.svg) | alternative | 保存して実行を選び保存が成功 | 保存した内容で対象を起動する |
| [INT-NYANRAD-004-RUNSAVED](diagrams/10.svg) | alternative | 保存済み内容で実行を選択し部分保存でない | 未保存編集を保持して保存済み内容で起動する |
| [INT-NYANRAD-004-RUNCANCEL](diagrams/11.svg) | alternative | 中止を選択 | 起動せず未保存内容を保持する |
| [INT-NYANRAD-004-RESTART](diagrams/12.svg) | alternative | 同じ対象が実行済みで停止完了を確認 | 二重起動せず停止後に再実行する |
| [INT-NYANRAD-004-STOPFAIL](diagrams/13.svg) | exception | 終了を確認できない | 成功扱いせず失敗または不明と表示する |
| [INT-NYANRAD-004-CLEAR](diagrams/14.svg) | normal | 表示クリアを選択 | 画面表示を消しログファイルを削除しない |
| [INT-NYANRAD-004-RUNSAVEFAIL](diagrams/15.svg) | exception | 未保存時に保存して実行を選択し保存が失敗 | 新規起動せず対象別の失敗と未保存内容を示す |
| [INT-NYANRAD-004-RUNMISSING](diagrams/16.svg) | exception | 指定された実行ファイルが見つからない | 起動失敗を対象とともに表示する |
| [INT-NYANRAD-004-PORTCONFLICT](diagrams/17.svg) | exception | 対象のポートを使用できない | 対象と競合を表示し既存サービスを自動停止しない |
| [INT-NYANRAD-004-LOGFAIL](diagrams/18.svg) | exception | 対象のログを取得できない | ログが空と誤認させず取得失敗を表示する |
| [INT-NYANRAD-004-PREVIEW](diagrams/19.svg) | normal | 対象の起動を確認しプレビュー先を表示できる | 生成アプリを別タブで開いて操作できる |
| [INT-NYANRAD-004-STARTFORMMISSING](diagrams/20.svg) | exception | 実行に使う保存内容に複数フォームがあり開始フォームが未指定 | 起動せず開始フォームの設定を案内する |

検討中の部分集合。未実証の技術成立や提供条件を含み、正式候補・Baseline・実装開始は未成立。DB動作やIDE外実行の検証組合せは[網羅性確認表](../coverage-review.md)で追跡。

## 確認表と併せて読む実行・ログ条件

[実行・停止・ログの方針](../../requirements/16-run-lifecycle.md)と[操作方針](../../requirements/22-operation-decisions.md)の、次の条件も確認対象とする。

- プロジェクトに必要なサービスを扱い、全製品の常時起動を必須としない。起動済みの外部サービスを自動的にIDEの管理対象としない。
- ブラウザーのタブを閉じただけでは、サービスの自動停止を保証しない。
- ログは対象サービスと取得元を示し、古い表示を省略した場合は省略を示す。「表示クリア」は保存ログを削除せず、既存の保持設定を無断で変更しない。
- 起動・停止の結果と実際に確認できた状態を区別し、停止できない場合を成功扱いしない。既存の外部サービスを一部起動失敗時の停止対象に含めない。

個別図は各操作の要点を示している。上記の前提はこの補足も含めて確認する。起動・停止・所有確認・ログ取得の技術成立や、ブラウザー終了時の実挙動は未実証。

004 EXPORT のDB参照は明示選択時のみ。DB未選択ではソースと出力用設定を渡す。実行ファイルは別途用意する。[判断](../../requirements/31-export-scope-decision.md)

004 PREVIEW はブラウザーで生成アプリを開く操作。実行状態・ログ・停止はIDEで扱う。[プレビューの判断](../../requirements/35-preview-scope-decision.md)

004 STARTFORMMISSING は[開始フォームの判断](../../requirements/37-start-form-decision.md)を参照。

## 開始フォームと実行に使う設定

START・RUNSAVE・RUNSAVED・RESTART のどの経路でも、実行に使う保存内容に複数フォームがあり開始フォームが未指定なら、STARTFORMMISSING へ進む。RUNSAVE は保存成功後の内容、RUNSAVED は既存の保存内容を使う。PREVIEW は実行に使った設定の開始フォームを開く。「一覧」を指定して保存した後で「詳細」を編集中でも、「一覧」から開く。[判断](../../requirements/37-start-form-decision.md)
