# NyanRAD 初回要件の承認準備

[閲覧用PDF](review.pdf)は、これまでに決まった内容で作った確認資料の下書き。判断待ちの項目を本文に記載している。正式な承認対象は、資料と構造化要件の同期を済ませた後、PDFと対象Commitを固定して提示する。

| 確認する内容 | 現在の資料と残作業 |
|---|---|
| 初回の目的・利用環境 | [統合確認資料](../requirements/20-consolidated-requirements.md)に集約。動作確認に使う実行ファイルの版も[決定済み](../requirements/39-runtime-inputs-decision.md) |
| プロジェクト、画面、処理と実行 | [4つの仕事・63操作](../ifdam/README.md)の確認表と個別図を使用する。[部品コピーの判断](../requirements/40-copy-event-binding-decision.md)は反映済み。[外部で作ったプロジェクトを初回の再編集対象に含めるか](../requirements/41-reopen-project-scope.md)の判断が残る |
| 要件と操作の追跡 | [今回の資料と構造化資料の対応](review-mapping.yaml)を追加。[63操作の対応](../ifdam/mapping.json)と[関連節の索引](../ifdam/source-index.json)も参照できる。63操作の条件・結果を確認表、構造化資料、個別図と照合した。承認に使う版は再編集範囲を決めた後に固定する |
| データ | [概念データモデル・CRUD](../requirements/10-data.md)と[作成元の追跡](../ifdam/data-lineage-review.md)を参照。イベントの本文と結線を区別する。部品コピーは部品を作り、元のイベント対応と本文を参照する |
| 受入条件 | [18項目](../requirements/18-acceptance-criteria.md)および[関連する操作・証拠](../requirements/33-acceptance-evidence-review.md)を使用。条件全体の正式判断は承認用の固定版で行う |
| 実機での確認 | 保存競合、起動・停止・ログ、Safari・Chrome、両DB・両経路、IDE外実行を確認する。実装と試験は正式要件の成立後。既存基盤で要件を満たせない点や新たなリスクが判明した場合は、その内容を要求者の判断に戻す |
| 提供条件 | 日程と予算は未設定。正式提供版は、選んだ公開版の実測結果を踏まえて扱う。[提供条件](../requirements/14-delivery-conditions.md) |

## 初回のGitHub運用

初回は要求者が選んだとおり、`kosaru/NyanRAD`を開発に使い、最初の正式リリース時に同じリポジトリを正式版として扱う。最初の要件候補は要件作業ブランチにまとめ、`main`を反映先とする要件PRで審査する。候補のCommitとPDFを示し、同じCommitについて正式判断を受けてから要件PRを反映する。反映内容を照合し、正式要件のCommitと成立記録を固定する。実装はその正式入力を確認してから作業ブランチで進める。初回リリース後の別バージョンはフォークで開発する。[初回運用の判断](../requests/DR-NYANRAD-001/decision-log.md#2026-10-22-リポジトリ運用方針の人間判断)・[正本のブランチ方針](https://github.com/kosaru/AI-powered-development/blob/cbf58de3d2470686558c03b9961520086162b68a/docs/12-sandbox-branch-strategy.md)
