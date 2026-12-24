# 正式候補の準備状況

確認日：2026-11-20。起点Commit：`c4412b38ff2f479b62174d551739a033c3a35d57`。これは準備状況の点検であり、正式なCandidate Manifestではない。

| 条件 | 現在の証拠・残り |
|---|---|
| 目的・利用上の主要方針 | [統合確認資料](20-consolidated-requirements.md)と判断履歴に記録。受入条件全体は未承認 |
| 対応環境 | macOSローカルは確認済み。初回CPUはApple Siliconを選択済み（[判断記録](26-macos-scope-decision.md)）。初回ブラウザーはSafari・Chromeを選択済み。最低OS版は [macOS 26.0](30-minimum-macos-decision.md)。最低ブラウザー版と実行ファイルの採用版は未固定 |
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

NyanRAD本体のライセンスは[MITに決定](32-license-decision.md)。最低ブラウザー版と採用実行ファイルの版、実機検証、正式Mapping、承認用Snapshotは残る。

## 2026-12-24 受入条件の照合

[受入条件案の18項目と関連する操作](33-acceptance-evidence-review.md)を照合した。Redoへの参照を002の確認表に追加した。接続・DBの実測と正式な承認資料は残る。[ブラウザーの対象版を決める方針](34-browser-support-policy.md)を判断待ちとして追加した。
