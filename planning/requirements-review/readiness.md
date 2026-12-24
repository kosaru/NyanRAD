# NyanRAD 初回要件の確認

[承認用PDF](review.pdf)の1〜4ページは初回の目的・範囲・動作・確認条件をまとめている。5ページ以降は4つの仕事に含まれる63操作の条件と結果。要件Pull Requestに記載したCommitの版を確認する。

| 確認する内容 | 対応する資料 |
|---|---|
| 初回の目的・利用環境 | [統合確認資料](../requirements/20-consolidated-requirements.md)・[動作確認に使う実行ファイル](../requirements/39-runtime-inputs-decision.md) |
| プロジェクト、画面、処理と実行 | [4つの仕事の確認表と個別図](../ifdam/README.md)・[部品コピー](../requirements/40-copy-event-binding-decision.md)・[再編集の対象](../requirements/41-reopen-project-scope.md) |
| 要件と対応する操作 | [PDFのページと構造化資料](review-mapping.yaml)・[63操作と個別図](../ifdam/mapping.json)・[各操作の元資料](../ifdam/source-index.json) |
| データ | [概念データモデル](../requirements/07-conceptual-data-model.md)・[データの関係図とCRUD](../requirements/10-data.md)・[データの作成元](../ifdam/data-lineage-review.md) |
| 受入条件 | [確認する18項目](../requirements/18-acceptance-criteria.md)・[関連する操作と確認結果](../requirements/33-acceptance-evidence-review.md) |

## 4つの仕事と完了条件

| 仕事 | できるようにすること | 完了時に確認すること |
|---|---|---|
| WS-NYANRAD-001 プロジェクトを作成・再開する | 新規作成から通常ソースでの保存・再開まで進める | 画面付きの新規作成で空のフォームを編集できる。保存・再読込に成功し、保存競合や部分保存の結果が分かる。[プロジェクトの操作図](../ifdam/IFDAM-NYANRAD-001/review.md) |
| WS-NYANRAD-002 フォームと画面イベントを編集する | 部品を配置し、通常のJavaScriptでイベント処理を書く | 配置とプロパティを再編集でき、未保存の雛形、コピー、改名、履歴操作で手書き本文を保持する。[フォームの操作図](../ifdam/IFDAM-NYANRAD-002/review.md) |
| WS-NYANRAD-003 サーバー処理・SQLと接続を編集する | 製品別のソースと設定を編集する | 通常ソースを編集・保存して、両接続経路のJSON入出力と、SQLite・DuckDBの基本CRUDを確認する。[処理・接続の操作図](../ifdam/IFDAM-NYANRAD-003/review.md) |
| WS-NYANRAD-004 アプリを実行して動作を確認する | 保存したアプリを起動し、プレビュー・停止・持ち出しを行う | 対象別の起動・ログ・停止の結果を確認し、通常ソースを取り出してNyanQL群で実行できる。[実行の操作図](../ifdam/IFDAM-NYANRAD-004/review.md) |

要件の範囲は仕事ごとの候補に固定した。[プロジェクト](REQ-WS-NYANRAD-001-R001.yaml)・[フォーム](REQ-WS-NYANRAD-002-R001.yaml)・[処理と接続](REQ-WS-NYANRAD-003-R001.yaml)・[実行](REQ-WS-NYANRAD-004-R001.yaml)

## 実装後に確認すること

保存競合と失敗時のデータ保持、管理操作の公開範囲と権限、既存NyanQL群での常駐起動・所有確認・停止、ログ取得、SafariとChrome、両DB・両接続経路、IDE外実行は実測が残っている。既存機能で要件を満たせない点や新たな残存リスクが判明した場合は、根拠と選択肢を要求者の判断に戻す。[既存機能の調査](../requirements/25-runtime-capability-review.md)・[配布物と管理APIの調査](../requirements/29-macos-binary-and-access-review.md)

日程と予算は未設定。動作確認に使う公開版を選定済みで、正式提供版は実測結果を踏まえて判断する。今回確認するのは初回の要件と、完成時に確認する条件。完成した製品の受入と正式リリースは別途判断する。[提供条件](../requirements/14-delivery-conditions.md)

## 初回のGitHub運用

初回は `kosaru/NyanRAD` を開発に使い、最初の正式リリース時に同じリポジトリを正式版として扱う。要件PRのCommitを固定し、その版に対する要求者の判断を記録する。承認後に要件PRを `main` へ反映して内容を照合し、正式要件のCommitと成立記録を固定する。実装は正式要件と作業指示の成立後に進める。初回リリース後の別バージョンはフォークで開発する。[初回運用の判断](../requests/DR-NYANRAD-001/decision-log.md#2026-10-22-リポジトリ運用方針の人間判断)
