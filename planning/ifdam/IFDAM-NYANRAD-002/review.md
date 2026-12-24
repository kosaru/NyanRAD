# フォームと画面イベントを編集する：IFDAM確認用初稿

![処理フロー 1/3](flow-01.svg)

![処理フロー 2/3](flow-02.svg)

![処理フロー 3/3](flow-03.svg)

[全体図](flow.svg)

各処理のIDを選ぶと、開始画面・操作・機能・データ・結果・終了画面を示す個別図を開けます。条件は下表をご覧ください。生成アプリの実行時の処理とIDEの編集操作は別の画面として示します。

| Interaction | 種別 | 条件 | 返す結果 |
|---|---|---|---|
| [INT-NYANRAD-002-EDIT](diagrams/01.svg) | normal | 入力が有効 | 変更と未保存状態を表示する |
| [INT-NYANRAD-002-EVENT](diagrams/02.svg) | normal | 対象イベントを選択 | 既存本文を開き未作成なら未保存の雛形を表示する |
| [INT-NYANRAD-002-DELETE](diagrams/03.svg) | normal | 対象部品を選択 | 部品を削除し手書き本文を保持する |
| [INT-NYANRAD-002-UNDO](diagrams/04.svg) | normal | 対象操作の履歴がある | 編集状態を更新し保存済みファイルは自動巻戻ししない |
| [INT-NYANRAD-002-INVALID](diagrams/05.svg) | exception | 名前重複・規則違反・不正な座標等 | 以前の値を保持し理由を表示する |
| [INT-NYANRAD-002-UNSUPPORTED](diagrams/06.svg) | alternative | 非対応または解析できない表現がある | ソースを保持し編集制限の範囲と理由を示す |
| [INT-NYANRAD-002-COPY](diagrams/07.svg) | normal | 対象部品を選択 | 新しい名前で部品を複製する。コピー先に元の処理は付けない。手書き本文を保持し、元の処理があればその存在を示す |
| [INT-NYANRAD-002-RENAME](diagrams/08.svg) | normal | 有効で重複しない識別名を入力 | 管理対象を更新し手書き本文への影響を示す。本文は無条件に文字列置換しない |
| [INT-NYANRAD-002-ROWKEY](diagrams/09.svg) | normal | 行キーが指定済みで欠落・重複しない | キーとその時点の行データを渡す |
| [INT-NYANRAD-002-ROWINDEX](diagrams/10.svg) | alternative | 行キーが未指定 | その時点の行番号であると示し行データを渡す |
| [INT-NYANRAD-002-ROWDUP](diagrams/11.svg) | exception | 指定行キーが欠落または重複 | 問題を示し曖昧な結果を渡さない |
| [INT-NYANRAD-002-ROWRELOAD](diagrams/12.svg) | normal | 一覧表を再読込 | 更新前の行選択を解除する |
| [INT-NYANRAD-002-CLIP](diagrams/13.svg) | alternative | 配置またはフォーム寸法の変更で部品が外へ出る | 警告し部品を自動移動・縮小・削除しない |
| [INT-NYANRAD-002-UNDODELETE](diagrams/14.svg) | normal | 部品削除がUndoの対象である | 部品と管理結線を戻し残る手書き本文を二重生成しない |
| [INT-NYANRAD-002-UNDOAFTERSAVE](diagrams/15.svg) | alternative | 同じ編集セッションで保存後に対象操作をUndo | 編集内容を戻して未保存と示し保存済みファイルを巻き戻さない |
| [INT-NYANRAD-002-ALIGN](diagrams/16.svg) | normal | 整列対象を選択し基準を指定 | 配置を反映しUndo対象とする |
| [INT-NYANRAD-002-FORMADD](diagrams/17.svg) | normal | 有効で重複しないフォーム名を入力 | フォームを追加し一覧に表示する |
| [INT-NYANRAD-002-FORMSWITCH](diagrams/18.svg) | normal | 対象フォームを選択 | 選択したフォームを表示する |
| [INT-NYANRAD-002-CODEEDIT](diagrams/19.svg) | normal | 対象イベントの処理を開いている | 編集中の本文と未保存状態を表示する |
| [INT-NYANRAD-002-FORMLOAD](diagrams/20.svg) | normal | 対象DOMとIDE管理の結線が利用可能 | フォームLoadを一度呼び出す |
| [INT-NYANRAD-002-EVENTARGS](diagrams/21.svg) | normal | 対象のイベント処理を呼び出す | 対象・現在値・ブラウザイベント等を実行場所に応じ明示的な引数で渡す |
| [INT-NYANRAD-002-FORMRENAME](diagrams/22.svg) | normal | 対象フォームとプロジェクト内で有効かつ重複しない新しい名前を指定する | フォーム名とIDE管理の開始画面・画面間参照を更新する。手書きコードを保持し分かる影響を示す |
| [INT-NYANRAD-002-STARTFORM](diagrams/23.svg) | normal | プロジェクト内のフォームを選択する | 開始フォームの選択を編集中の設定に反映する |

検討中の部分集合。未実証の技術成立や提供条件を含み、正式候補・Baseline・実装開始は未成立。DB動作やIDE外実行の検証組合せは[網羅性確認表](../coverage-review.md)で追跡。

関連する既存の編集条件・データの区別は[編集条件の補足](../editing-conditions-review.md)を参照。フォームLoad等の未表現の流れも同補足で追跡する。

一覧表の行選択・再読込は生成アプリの画面上の動作として区別する。

初回のイベント処理が未作成の場合は、[A案](../../requirements/24-event-handler-options.md)に従い未保存の雛形を表示する。開いただけでは保存済みファイルを変更せず、既存本文を勝手に再生成しない。

## 確認表と併せて読む編集条件

[編集条件の補足](../editing-conditions-review.md)と[操作方針](../../requirements/22-operation-decisions.md)に示された、次の条件も確認対象とする。

- 位置・寸法は整数CSSピクセルで、左・上は0以上、幅・高さは1以上。不正値は以前の値を保ち理由を示す。
- 配置等の履歴とコード編集の履歴は分け、同じ編集セッションで保存後も保持し、再読込・プロジェクト切替で区切る。Undoで保存済みファイルを自動で巻き戻さない。
- 一覧表のキー未指定時の行番号は、その時点の番号であり、データ更新後に同じ行を示す保証には使わない。
- 非対応・解析不能な表現は保持し、編集制限の理由とコードの場所を示す。手書き本文の参照は完全に追跡できるとは保証しない。

個別図は条件を短く表した検討用の図であり、この補足の全条件を図だけで確認できるとは限らない。署名・値型、対象範囲の詳細や技術成立は引き続き未確定・未実証。

002 UNDO は、配置などの編集を戻す Undo と、戻した操作を再適用する Redo の両方を扱う。両方とも編集状態を更新する。[編集細目](../../requirements/13-editing-details.md#編集操作の細目への了承)

002 FORMRENAME の無効名・重複名は 002 INVALID で拒否する。フォーム名と管理参照は元のまま、理由を表示する。手書き参照の確認・修正は開発者が行う。[判断](../../requirements/36-form-rename-decision.md)

002 STARTFORM は[開始フォームの判断](../../requirements/37-start-form-decision.md)を参照。

002 COPY は配置とプロパティを新しい名前でコピーする。元の処理がある場合はそのことを示す。コピー先のイベントを開いて処理を作るときは002 EVENTを参照。[判断記録](../../requirements/40-copy-event-binding-decision.md)
