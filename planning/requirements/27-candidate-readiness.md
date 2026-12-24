# 正式候補の準備状況

確認日：2026-11-20。起点Commit：`c4412b38ff2f479b62174d551739a033c3a35d57`。これは準備状況の点検であり、正式なCandidate Manifestではない。

| 条件 | 現在の証拠・残り |
|---|---|
| 目的・利用上の主要方針 | [統合確認資料](20-consolidated-requirements.md)と判断履歴に記録。受入条件全体は未承認 |
| 対応環境 | macOSローカルは確認済み。初回CPUはApple Siliconを選択済み（[判断記録](26-macos-scope-decision.md)）。初回ブラウザーはSafari・Chromeを選択済み。最低OS版は [macOS 26.0](30-minimum-macos-decision.md)。ブラウザーは[更新済み通常版](34-browser-support-policy.md)。実行ファイルの採用版と動作結果は未固定 |
| UI・機能・データ・IFDAM | 初稿はある。データの作成元と仕事間の対応について[確認事項](../ifdam/data-provenance-review.md)が残る |
| 人間向け確認資料と構造化資料 | 個別図と確認表はあるが、条件の一部が補足に分かれる。[文言上の差](../ifdam/data-provenance-review.md)と条件・例外の意味確認、画像の再確認が残る |
| Mappingと固定Snapshot | 検討用の索引・対応表はあるが、正式Mapping・承認用Snapshotは未完成 |
| 技術の成立 | 実行管理、競合保存、両DBと両接続、IDE外実行は未実証。未実証を成功または受け入れたリスクと扱わない |
| 正式Baseline・引渡し | Candidate Package、人間の正式判断、正確なRequirement Commitと成立記録、Work Requestは未成立 |

提供対象の判断を受けても、上記の未完了事項が自動的に完了するわけではない。実装を開始する正式な入力はまだ成立していない。

## 2026-11-20 配布物と管理APIの確認

公開macOS配布物を静的に確認し、NyanPUI・NyanQLには最低macOS 26.0、Nyan8には12.0と記録されていることを確認。[調査](29-macos-binary-and-access-review.md)と[最低版の判断材料](30-minimum-macos-decision.md)を参照。動作試験と提供版の採用は未成立。ローカル管理APIのアクセス制御・公開範囲は既存機能による成立を調べる必要がある。

## 2026-12-24 対応OS決定後の準備

最低対応OSの判断を提供条件と受入条件案に反映した。公開配布物の再確認を[調査記録](29-macos-binary-and-access-review.md)に追加し、３つのデータ区分から関連要件・作成元への参照を[追跡表](../ifdam/data-lineage-review.md)に接続した。IDE外へ持ち出す範囲は[要求者がBを選択](31-export-scope-decision.md)。正式候補には、判断後の条件の同期、意味の照合、正式Mappingと承認用Snapshotが残る。

## 2026-12-24 持ち出し範囲の反映

要求者が選んだBを要件・受入条件案・004 EXPORTへ反映した。[判断記録](31-export-scope-decision.md)・[004の確認表](../ifdam/IFDAM-NYANRAD-004/review.md)

NyanRAD本体のライセンスは[MITに決定](32-license-decision.md)。採用実行ファイルの版、実機検証、正式Mapping、承認用Snapshotは残る。

## 2026-12-24 受入条件の照合

[受入条件案の18項目と関連する操作](33-acceptance-evidence-review.md)を照合した。Redoへの参照を002の確認表に追加した。接続・DBの実測と正式な承認資料は残る。[ブラウザーの対応方針](34-browser-support-policy.md)は要求者がAを選択した。

## 2026-12-24 ブラウザー方針を決定した後の残件

| 論点 | 今回そろえた内容 | 残る確認 |
|---|---|---|
| ブラウザー | 対応OSで入手できるSafari・Chromeの更新済み通常版。最低OS側と現在の環境の確認欄を用意 | macOS 26側での確認環境、採用した実行ファイルと各ブラウザーの実測結果。[判断記録](34-browser-support-policy.md) |
| 実行ファイル | NyanPUI v1.1.18、Nyan8 v1.1.22、NyanQL v1.1.26を静的調査と互換性確認の参照候補とした | 実際に提供される版を照合し、起動・停止・ログ・両接続と両DBを確認する。[配布物の調査](29-macos-binary-and-access-review.md) |
| プレビュー | 要求者がAを選択。生成アプリはIDEの「プレビューを開く」から別タブで操作。[判断](35-preview-scope-decision.md) | [開始フォームの指定](37-start-form-decision.md)を反映。URLの対応とSafari・Chromeでの実測が残る |
| フォーム名称変更 | 要求者がAを選択。フォーム名とIDE管理の参照を更新する [002 FORMRENAME](../ifdam/IFDAM-NYANRAD-002/review.md) を追加 | 手書きへの影響表示と無効・重複名の拒否を実装段階で確認。[判断](36-form-rename-decision.md) |
| 受入・正式資料 | 受入条件18項目と既存操作の対応は照合済み | 未決定事項の反映、正式Mapping、承認用Snapshot、正式Candidateの準備 |

ここで記録した実行ファイルの版は検証候補。採用版は提供される実行ファイルと現物を照合してから固定する。将来の実装・検証は正本の手順に従い、正式Baseline・Work Requestを確認して進める。

## 2026-12-24 フォーム名変更の反映後

フォーム名変更の操作と無効名の既存分岐を対応づけた。次の利用者判断は[実行時に最初に開くフォーム](37-start-form-decision.md)。開始フォームを選ぶ方法によって、プロジェクト設定と実行前の案内を更新する。正式な承認資料と実機の確認は残る。

## 2026-12-24 開始フォームの反映後

開始フォームを選ぶ操作と、複数フォームの未指定で起動を止める分岐を追加した。次の利用者判断は[新規作成の直後に出す画面](38-new-project-first-form.md)。実機・承認資料・正式Mappingの作業は継続する。

## 2026-12-24 初期フォームの反映後

[初期フォームの判断](38-new-project-first-form.md)を要件、受入条件案と001の処理に反映した。互換性確認に使う実行ファイルは[版の選択資料](39-runtime-inputs-decision.md)に整理した。正式な要件承認資料とMapping、実機結果は準備中。

## 2026-12-24 互換性確認に使う版を選定

[要求者の判断](39-runtime-inputs-decision.md)を提供条件、統合要件、受入条件に反映した。[要件確認資料の下書き](../requirements-review/review.pdf)と[正式承認へ向けた点検](../requirements-review/readiness.md)を作成した。利用者から見た効果が変わる[部品コピー時のイベント結線](40-copy-event-binding-decision.md)は判断待ち。正式な承認対象Commitは未固定。

## 2026-12-24 部品コピーの反映後

[部品コピーの判断](40-copy-event-binding-decision.md)を要件、操作図、構造化資料と受入条件に反映した。４つの仕事に含まれる63操作の条件・結果を確認表、構造化資料、個別図で照合した。[今回の点検](../requirements-review/readiness.md)に確認範囲を記録した。初回にデザイナーで開ける範囲は、[NyanRADの外で作った既存プロジェクトを含めるか](41-reopen-project-scope.md)の判断が残る。

## 2026-12-24 再編集範囲の反映と要件確認

[初回の再編集対象の判断](41-reopen-project-scope.md)を反映。4つの仕事・63操作を対象とする[承認用PDF](../requirements-review/review.pdf)、[要件の確認](../requirements-review/readiness.md)、[対応表](../requirements-review/review-mapping.yaml)を要件PRにそろえた。実装と実機確認は正式な作業指示の成立後に行う。
