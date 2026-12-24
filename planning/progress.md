# NyanRAD 進捗一覧

最終更新：2026-11-20

## 現在地

[初期版の統合確認資料](requirements/20-consolidated-requirements.md)を作成済み。目的・範囲・編集・実行・DBの合意を一つの入口へ整理し、[残件](requirements/21-remaining-items.md)を利用上の判断、技術設計・検証、提供条件、成果物準備に分類した。
正式Baseline Candidateは未完成。構造化IFDAM・Mapping・固定Snapshot等の整備とBlocking不足の解消が残る。

## 追跡する作業

| 作業 | 状態 | 記録 |
|---|---|---|
| 初期構想・判断の保存 | 完了 | [議論の整理](requests/DR-NYANRAD-001/discussion-summary.md)、[判断履歴](requests/DR-NYANRAD-001/decision-log.md) |
| VB6とNyanQL群の対応調査 | 比較資料作成済み | [対応資料](requests/DR-NYANRAD-001/vb6-nyan-mapping.md) |
| 初期範囲・対象外の比較と着手判断材料 | 着手判断記録済み | [Issue #2](https://github.com/kosaru/NyanRAD/issues/2) |
| 人間向け要件定義 | 初稿・主要合意の記録済み／承認準備の不足を解消中 | [点検結果](requirements/19-readiness-review.md)、[Issue #5](https://github.com/kosaru/NyanRAD/issues/5) |
| 正式Baseline・実装引渡し | 未着手 | 要件定義と正式判断の後 |
| 設計・実装・テスト・内部レビュー | 未着手 | 正式なWork Requestの後 |
| 初回正式リリース | 未着手 | 人間の正式受入の後 |

助走編の追跡：[Issue #4](https://github.com/kosaru/NyanRAD/issues/4)

全体の追跡：[Issue #1](https://github.com/kosaru/NyanRAD/issues/1)

## 次に進める内容

既存合意とIFDAMの意味・主要例外を照合し、正式候補の境界、対応表、固定資料と未決定事項を整理する。実行管理・提供条件は[現在のソース確認](requirements/25-runtime-capability-review.md)をもとに、実証が必要な範囲を追跡する。正式Baseline・Work Request成立前に実装を開始しない。

## 更新方法

- 作業開始時にIssueへ目的、次の作業、完了条件を記録する。
- まとまった作業が終わったら、成果物・Commit・PR・確認結果と残る作業をIssueと本一覧へ反映する。
- 判断待ちの場合は、判断対象と影響する作業を明示する。
- 正式な要件・Gate・Release等の状態は、それぞれの正式記録へリンクする。
- 手順の正本は[kosaru/AI-powered-development](https://github.com/kosaru/AI-powered-development)。本一覧は進捗の入口とする。

## 作業履歴

- 2026-10-22：既存記録を確認し、全体追跡Issueと次の作業Issue、進捗一覧を作成。資料の既存状態はCommit `5efc52027aa263c16b0e23ba6208166943819223`で確認。

- 2026-10-22：Issue #2の範囲比較資料を作成（`e1b98fa49946ae428afc81eecd275d0f77e684bd`）。初回候補・後続候補と影響を提示。受付状態はexploringを維持。

- 初期範囲の検討方針への人間の了承を判断履歴へ保存。残る受付事項の確認へ進む。

- 2026-10-22：利用者・困り事・改善方向の人間確認を反映。受付条件を評価しcandidateへ移行。要件定義着手は判断待ち。

- 2026-10-22：人間の明示指示で要件定義着手。開始資料と企画確認書初稿を作成。

- 2026-10-22：企画を材料に全体像・情報の流れを図示。その後、大まかな４区分と依存を整理。両文書は初稿であり正式承認前。

- 2026-10-22：現行ソースで保存・実行管理の技術を調査し比較案を作成。Nyan8のホストコマンド実行と常駐プロセス管理を区別。採用方式は未決定。

- 2026-10-22：ローカル方針を記録。PUI・QLの保存機能を追加確認し、既存機能を先に調べる方針で調査資料を保存。OS別実証は未実施。

- 2026-10-22：初回対象OSをmacOSとする人間判断を記録。保存・起動・停止・ログ等の検証条件案を作成。動作実証は未実施。

- 2026-10-22：確認済みの目的・前提と初回候補を区別した要求一覧の初稿を作成。重複・矛盾・代替案、後続候補、未決定事項との対応を整理。

- 2026-10-22：要求一覧を材料に行動シナリオ初稿を作成。作成・実行、再開・修正、失敗時の継続、生成物利用と要求16項目の対応を確認。

- 2026-10-22：行動シナリオを材料に概念データモデル初稿を作成。アプリ構成、ソース・編集・保存、実行・確認の関係を図示し、物理DB設計や保存形式を未決定のまま維持。

- 2026-10-22：UI初稿と画面ラフを作成。行動シナリオ・概念モデルから画面動線と４つのWorkset候補を整理。以降は[Issue #5](https://github.com/kosaru/NyanRAD/issues/5)でUI・機能・データを追跡。次は機能の入力・出力・状態・例外を検討する。

- 2026-10-22：UIの４つのWorkset候補ごとに機能の入力・出力・状態・例外の初稿を作成。未保存実行・競合・削除・停止失敗の扱いは判断対象として明示。次はデータの検討。

- 2026-10-22：データ項目・関係図・CRUD対応の初稿を作成。通常ソース、編集中の情報、保存結果、実行状態を区別し、作成元と削除・保持の未決定事項を確認。物理DB・専用保存形式は未確定。

- 2026-10-22：UI・機能・データを接続する４つの検討図と要求16項目の対応を確認。[整合確認](requirements/11-consistency.md)と[判断・解消一覧](requirements/11-open-decisions.md)を作成。現在は初稿整理済み・未決定事項の解消段階。要件定義完了・実装開始は未成立。

- 2026-10-22：未保存実行・未保存切替・競合・部品削除・失敗表示の５方針を人間が了承。UI・機能・データ・接続図へ同期。部分保存の実行条件、競合の具体操作、名称変更・Undo等の詳細は未決定として継続。

- 2026-10-22：[部品・イベント・配置・再編集の対応案](requirements/12-designer-editing-options.md)を作成。通常ソースとの対応と対応外部分の保持・編集制限を整理。固定座標中心等の初回範囲について人間判断待ち。

- 2026-10-22：初回デザイナーの固定座標中心・基本部品／イベント・通常JS・一覧表の表示と行選択・手書き保持と対応外の編集制限を人間が了承。資料へ同期。残るイベント引数・コピー・Undo等の細目を整理する。

- 2026-10-22：編集操作の細目案について人間の了承を記録。コピー・名前変更・Undo・イベントの検討方針を同期。署名・値型等の明示された未決定事項は維持し、対応環境・実行ファイル・DB等の提供条件の整理へ進む。

- 2026-10-22：HTML・CSS・JavaScript構築と提供されるNyanQL群実行ファイル利用の前提を再確認。[構成案](requirements/15-web-source-architecture.md)に管理用JavaScriptと既存能力の対応・不足を整理。追加専用バイナリは未採用。環境細目は実証・提供条件の固定時に確認。

- 2026-10-22：[実行・停止・ログの動作案](requirements/16-run-lifecycle.md)を作成。利用者へ返す結果・管理対象・失敗時の動作と、既存機能で未実証の条件を分離。追加動作方針は人間判断待ち。

- 2026-10-22：実行・停止の５追加方針を人間が了承。部分保存での起動制限、二重起動回避、一部起動失敗時の停止対象、タブ終了と停止の区別、状態不明時の強制終了禁止を関連資料へ同期。技術成立と提供条件は引き続き未決定。

- 2026-10-22：現行NyanQLの接続処理を再確認し、[DB初回範囲案](requirements/17-database-scope.md)と[受入条件案](requirements/18-acceptance-criteria.md)を作成。SQLite既定・両DB基本CRUD検証を提案。人間判断と正式承認は未成立。

- 2026-10-22：DB初回範囲のB案を人間が了承。SQLite既定、SQLite・DuckDB両方の基本CRUD、直接・Nyan8経由の両経路を確認対象として同期。技術実証と受入条件全体の正式判断は未成立。

- 2026-10-23：全29文書の点検と相対リンク確認を実施。合意済みのDB・配置・編集方針に関する古い記述を10文書で修正。正式候補の不足と次の作業を点検結果に整理。

- 2026-10-27：固定起点7a44a4d73d8aceb1f3b6c70aa3e7ebd749392ff0から合意を統合し、残件をU01〜U04・T01〜T05・P01〜P03へ分類。新しい要件承認やリスク受入は行っていない。

- 2026-10-27：U01〜U04の[操作上の残件案](requirements/22-operation-decisions.md)を作成。既存合意と区別し、競合・新規作成先・名前／配置／行キー・ログについて具体例と結果を提示。採用判断待ち。

- 2026-10-27：U01〜U04具体案全体への人間の了承を記録。競合、新規作成先、名前・座標・行キー、ログの扱いをUI・機能・データ・受入条件・統合資料へ同期。利用上の４残件を判断済みとし、設計・技術成立・提供条件・正式資料整備へ進む。

- 2026-10-27：[IFDAM初稿](ifdam/README.md)として４つの仕事・22 Interactionを作成。構造化JSON・Mermaid・SVG・確認表・対応表とSchema固定参照を保存。Schema、ID、内部参照、Mapping位置、SVG XMLを検証。操作網羅性・画像表示・正式Mapping・Snapshot・Candidate完成は未確認／未成立。次は不足Interactionの補完と表示・意味一致の確認。

- 2026-10-27：IFDAM初稿を22から43 Interactionへ補完。競合・未保存時の選択、コピー・名前変更・行選択・停止失敗・ログ消去表示を追加。Schema・全IFDAM間ID・参照・対応表・SVG形式を確認。Quick Lookは４図生成、003・004のプレビュー一部を目視。全領域・全要求網羅と意味一致は未確認。正式Candidate・Baseline・実装開始は未成立。

- 2026-10-27：要求16項目・受入条件をIFDAMと照合し、53 Interactionへ補完。[網羅性確認表](ifdam/coverage-review.md)に残る不足と両DB×両接続４組の未実施を記録。Schema・ID・参照・Mapping・SVG XMLは成功。４図の画像生成と先頭側目視を実施。全領域の目視、意味の完全一致、正式Candidateは未完了。

- 2026-10-27：IFDAM の53処理を７枚に分割して全範囲を目視。既存要件との照合で、コピー・名称変更・保存失敗の記述、フォーム操作の対応、図の矢印に修正・確認対象を発見。[照合メモ](ifdam/semantic-visual-review.md)に記録。同期修正と再確認は未完了。正式Baseline・実装着手は未成立。

- 2026-10-27：IFDAMのコピー・名称変更・保存失敗の不足を合意済み要件へ同期。フォーム追加・切替を追加し55処理に整理。形式・ID・参照・対応位置・SVG XMLを検証。修正後の画像表示、Mermaidからの正式レンダリング、意味の完全一致、DB・実行管理の実証は未完了。正式Baseline・実装開始は未成立。

- 2026-10-27：修正後IFDAMの７分割図を目視、欠落していた凡例を補足。55処理の構造・Mermaid・SVG・表の記述を照合。Mermaidから４図を一時生成できたが、承認用の可読性・Interaction ID・種別・終了Interface表示の整備は未完了。[照合メモ](ifdam/semantic-visual-review.md)。正式Baseline・実装開始は未成立。

- 2026-10-27：Mermaidから55処理の個別図を生成。ID・種別・開始と終了の画面を表示し、確認表と検討用対応表にリンク。全55図をXML解析し代表４図を目視。残りの個別表示確認、元要件の意味確認、正式Mapping・Snapshot、技術実証は未完了。正式Baseline・実装開始は未成立。

- 2026-10-27：55個別図のCommit一致を確認し一覧画像で全図を目視。GitHubの代表１図は確認表から表示できたが小さく表示された。既存要件との照合でイベント・編集データ・配置値・履歴条件の明示不足を[記録](ifdam/requirements-semantic-audit.md)。同期修正と細部の再確認、技術実証、正式Baseline・実装開始は未完了。

- 2026-10-27：配置値・履歴・管理結線と手書き本文・サーバー処理の編集中データについて、既存合意を[補足表](ifdam/editing-conditions-review.md)と構造化資料へ同期。４資料のSchemaを再確認。Load・イベント引数・本文編集の独立した流れ、データのCRUD上の分離、形式以外の意味確認と技術実証は未完了。正式Baseline・実装開始は未成立。

- 2026-10-27：手書き本文編集、フォームLoad、イベント引数を編集時と生成アプリ実行時に分けて追加。002の管理結線と手書き本文を分離し、図・表・対応表を更新。58処理のSchema・ID・参照・対応位置と更新SVG XMLを確認。イベント署名・値型や雛形作成、更新図の表示・意味の完全確認、技術実証は未完了。正式Baseline・実装開始は未成立。

- 2026-10-27：002の21個別図と全体図３枚の旧版を全域表示確認。行選択・再読込の画面を生成アプリに修正し図・構造化資料を同期。全体図に白背景を追加。[初回イベント処理の比較案](requirements/24-event-handler-options.md)を作成し人間判断待ち。技術実証・正式Baseline・実装開始は未成立。

- 2026-10-27：要求者が初回イベント処理のA案を選択。未作成時は未保存の雛形を表示し保存時に反映、既存本文を保護する方針を要件・IFDAMへ同期。署名・値型・コード形、技術実証・正式Baseline・実装開始は未成立。

- 2026-10-27：NyanPUI・NyanQL・Nyan8の現在のmainを固定して保存とコマンド処理を静的再確認。[調査](requirements/25-runtime-capability-review.md)にソースの根拠、未実証の実行管理・競合条件を整理。配布版とmacOSでの動作は未確認。正式Baseline・実装開始は未成立。

- 2026-10-27：固定Commit `ec00ea33ff5cab9708141ca2677217a0fa326750`を対象に58処理の確認表・構造化資料・個別Mermaidの対応を点検し、[要件参照の整理](ifdam/source-review.md)と105件の参照索引を作成。参照先の存在を確認したが、意味の完全一致、正式Mapping・Snapshot・Baselineと実装開始は未成立。

- 2026-11-20：[プロジェクト操作の要件照合](ifdam/project-semantics-review.md)を記録。16処理について関連する要件と確認表・構造化資料を部分照合し、保存失敗後の切替の確定度の差などを抽出。002〜004と正式な意味一致は未確認。

- 2026-11-20：切替・再読込前の保存に失敗した場合は切替せず編集画面に留まる方針を要求者が了承。要件と確認表・構造化資料へ補足。フォーム・イベント操作の[部分照合](ifdam/form-semantics-review.md)も記録。全意味一致・正式Baseline・実装開始は未成立。

- 2026-11-20：固定Commit `3985c2252264013863661420811a62adceb31529`の[サーバー処理・実行確認の要件照合](ifdam/runtime-semantics-review.md)を記録。003の３行・004の18行を人間向け資料と部分照合し、タブ終了時の扱い等の表外の前提と技術的未実証を整理。構造化資料・図との完全一致や正式Baselineは未成立。

- 2026-11-20：固定Commit `72dafc788839f17f8de29f8d3fb259699475dfec`の002〜004・42操作について構造化資料のIDと結果文言が個別Mermaidにあることを確認。既存方針を３つの確認表へ補足し、[対応点検](ifdam/representation-check.md)に限界と残件を記録。条件・例外の完全一致やSVG表示、正式Mapping・Baselineは未確認・未成立。

- 2026-11-20：58操作の条件・結果の文言照合と12データ区分の作成元の点検を行い、[未解決の対応](ifdam/data-provenance-review.md)を記録。現在の実機情報と区別して[初回の対応Mac環境の選択肢](requirements/26-macos-scope-decision.md)を作成。正式候補・実装開始は未成立。

- 2026-11-20：初回のMac対応範囲として要求者がA（Apple Silicon）を選択。Intel Macは後続の判断対象とし、最低macOS版・ブラウザー・実行ファイル版は未固定。関連資料へ同期。001-SWITCHFAILの確認表の行へ編集画面に留まる結果を明示し、図の再生成・確認は残件。

- 2026-11-20：001-SWITCHFAILの個別図をMermaidから再生成し、全体図３件と元Mermaidへ編集画面に留まる結果を反映。個別図・全体図の対象部分を表示確認。４つの構造化IFDAMを固定Schemaで検証し、58件の対応表のJSON位置、個別図ID、Mermaidの結果文言を確認。意味の完全一致・データ作成元・正式Mapping・Snapshot・Baselineは未成立。

- 2026-11-20：作成元が同一区分内で明示されない３データ区分について、[仕事間の追跡](ifdam/data-lineage-review.md)に元資料・関連操作・残る対応を整理。初回対応ブラウザーの[選択肢](requirements/28-browser-scope-decision.md)を作成し、人間判断待ち。正式Mapping・Snapshot・技術実証・Baselineは未成立。

- 2026-11-20：初回対応ブラウザーとして要求者がA（macOS版SafariとChrome）を選択。Firefox・Edge等は後続の判断対象。関連資料へ同期。最低OS・ブラウザー版、実行ファイル版と動作検証は未完了。

- 2026-11-20：NyanQL群の最新macOS配布ZIPのSHA-256・Mach-Oを実行せず確認。３製品ともarm64で、ヘッダー上の最低macOS版はNyanPUI 26.0、Nyan8 12.0、NyanQL 26.0。[調査](requirements/29-macos-binary-and-access-review.md)と[最低macOS版の選択肢](requirements/30-minimum-macos-decision.md)を作成。NyanPUIの待受範囲と管理APIのアクセス制御も技術的確認事項に追加。動作・保護の実証は未実施。

- 2026-12-24：要求者が初回の最低対応OSに macOS 26.0 を選択。要件・提供条件・受入条件案に反映。公開配布物を再確認し、イベント結線、保存済みソースと編集状態、実行設定の３区分から[関連要件と作成元](ifdam/data-lineage-review.md)への参照を追加。[IDE外への持ち出し範囲](requirements/31-export-scope-decision.md)は判断待ち。

- 2026-12-24：要求者が持ち出し範囲Bを選択。要件・受入条件案・004 EXPORTの図表・構造化資料を同期。[判断記録](requirements/31-export-scope-decision.md)

- 2026-12-24：NyanQL群の各ライセンスを確認し、[NyanRAD本体の提供条件](requirements/32-license-decision.md)を判断待ちとして記録。

- 2026-12-24：要求者がNyanRAD本体にMITを選択。[LICENSE](../LICENSE)と[判断記録](requirements/32-license-decision.md)を反映。

- 2026-12-24：[受入条件18項目と関連する操作](requirements/33-acceptance-evidence-review.md)を照合。[初回ブラウザーの対応方針](requirements/34-browser-support-policy.md)は判断待ち。

- 2026-12-24：要求者がブラウザー方針Aを選択し、提供条件と受入条件案へ反映。最低OS側と現在の環境の確認欄を作成し、NyanQL群の公開タグと配布ZIPの情報を照合。[準備状況](requirements/27-candidate-readiness.md)を更新。[プレビューの開き方](requirements/35-preview-scope-decision.md)は判断待ち。

- 2026-12-24：プレビューは別タブとするAを反映。UI、機能、受入条件案、004 PREVIEWの確認表・図・構造化資料を更新し、全59操作となった。[プレビューの判断](requirements/35-preview-scope-decision.md)・[フォーム名称変更の判断案](requirements/36-form-rename-decision.md)

- 2026-12-24：フォーム名変更はAを選択。IDE管理の画面参照の更新と手書きコード保持を要件・図表へ反映し、全60操作となった。[判断記録](requirements/36-form-rename-decision.md)・[開始フォームの比較案](requirements/37-start-form-decision.md)

- 2026-12-24：開始フォーム指定はAを反映。開始フォームの選択と実行前の未指定分岐を追加し、全62操作となった。[判断](requirements/37-start-form-decision.md)・[新規作成直後の画面の比較](requirements/38-new-project-first-form.md)

- 2026-12-24：初期フォームはAを反映。[要件判断](requirements/38-new-project-first-form.md)、受入条件案と001の図・構造化資料を同期し、全63操作となった。[互換性確認に使う版](requirements/39-runtime-inputs-decision.md)を判断候補に整理。

- 2026-12-24：初回の互換性確認には調査済みの公開3版を使用する。[判断記録](requirements/39-runtime-inputs-decision.md)と提供・受入条件へ反映。[要件確認資料の下書き](requirements-review/review.pdf)を作成。[コピー時のイベント結線](requirements/40-copy-event-binding-decision.md)の利用上の判断が残る。

- 2026-12-24：コピーした部品に元のイベント処理を付けないAを反映。[判断記録](requirements/40-copy-event-binding-decision.md)と受入条件、[更新した要件確認資料](requirements-review/review.pdf)を同期。全63操作の確認表・構造化資料・個別図で条件と結果の対応を点検し、[初回の再編集対象](requirements/41-reopen-project-scope.md)の業務判断を整理した。

- 2026-12-24：[再編集の範囲](requirements/41-reopen-project-scope.md)はAを採用。NyanRADで作成したソースの再編集と、外部アプリの取込の境界を、受入条件・001 OPEN・承認用PDFへ反映。初回要件を要件PRで確認する。
