# NyanRAD 初回提供条件の確認表

## 確認済み

初回はmacOSローカル利用。生成物はNyanQL群の通常ソース。実行ファイルは要求者側で用意し、リモートサービスはNyanQL群側で扱う。
専用管理サービスの追加は未採用。既存機能で保存・起動・停止の成立を調べる。

## 残る条件と影響

| 条件 | 現在の状態 | 決めないと固定できないこと |
|---|---|---|
| CPU | 初回はApple Silicon。Intel Macは後続の判断対象 | 対応実行ファイルの版と検証環境 |
| macOS | 最低対応版は macOS 26.0（[判断記録](30-minimum-macos-decision.md)） | 最低対象環境での動作確認 |
| ブラウザー | 対応OSで入手できるSafari・Chromeの更新済み通常版。[判断記録](34-browser-support-policy.md) | 最低OS側と現在の環境で実測し、確認した版と結果を明示 |
| 実行ファイル | 要求者が用意する。初回の互換性確認はApple Silicon向け公開版 NyanPUI v1.1.18、Nyan8 v1.1.22、NyanQL v1.1.26 | 最低OS側と現在の環境で起動・動作を確認し、正式提供版の判断に使う。[判断記録](39-runtime-inputs-decision.md) |
| 内蔵DB | SQLite既定、両DB基本CRUD・両接続経路は確認済み | 検証用SQL・データと採用バイナリの版 |
| ライセンス | NyanRAD本体はMIT。[判断記録](32-license-decision.md)・[LICENSE](../../LICENSE) | 採用する依存物の表示 |
| 期限・予算 | 未設定 | 工程計画と投入範囲。AIから値を補完しない |
| 受入条件 | 観点は整理済み、最終条件は未確定 | 初期版を完成と判断する条件 |
| 正式要件の保管 | 初回は単一リポジトリ。ブランチの使い分けを整理済み | 要件候補の固定と要件PRの成立。[初回の運用方針](../requirements-review/readiness.md#初回のgithub運用) |

## 次に確認する順序

構築言語の前提を維持して管理機能を具体化する。最低OSは macOS 26.0 とする。選定した公開版と、検証に使うブラウザーの版を記録し、対象環境での動作を確認する。
DBは確認済みの範囲に沿って初期設定と検証用SQL・データを整える。

## 既存の未決定動作

部分保存後の実行条件、競合画面の具体的な選択、強制停止の提供条件等は11-open-decisions.mdで継続。
編集操作の了承を、提供条件や未受領の実行ファイルの互換性保証へ読み替えない。

参照：[判断一覧](11-open-decisions.md)、[macOS検証条件](04b-macos-validation.md)

## 構築言語の前提の再確認

要求者は「HTML＋CSS＋Javascriptで作るんだよね？」と確認し、「その前提を外してなければいい。次進めよう。」と指示した。
NyanRADの画面と管理処理はHTML・CSS・JavaScriptで構築する。OS側の能力は要求者が用意するNyanQL群の実行ファイルを通して使う。
新しいGo等の専用管理バイナリや、OS別の外部スクリプトを必須とする構成を採用済みとはしない。
既存機能で満たせない条件が見つかった場合は、その不足を提示する。前提を変えた案へ独断で切り替えない。

## 2026-11-20 初回のMac対応範囲

要求者は[対応Mac環境の選択肢](https://github.com/kosaru/NyanRAD/blob/0ff02627cb4c17c8e4b30eafb44b6e8ddb1943e5/planning/requirements/26-macos-scope-decision.md)に対して「A」と回答した。初回の対応対象はApple SiliconのMacとし、Intel Macは後続の判断対象とする。最低macOS版、ブラウザー、NyanQL群の実行ファイルの版は未決定。現在の作業環境での確認結果を最低対応条件や動作成功の証拠とは扱わない。

HTML・CSS・JavaScriptでの構築、NyanPUIの機能と要求者提供のNyanQL群実行ファイルを利用する前提は維持する。正式な要件承認、Baseline・実装開始・Releaseの判断ではない。

## 2026-11-20 初回の対応ブラウザー

要求者は[対応ブラウザーの選択肢](https://github.com/kosaru/NyanRAD/blob/aeb660e47cea0c3726dadd346231d531413bc10c/planning/requirements/28-browser-scope-decision.md)に対して「A」と回答した。初回リリースの対象は、Apple SiliconのMac上のSafariとChromeの両方とする。Firefox・Edge等は今回の対象に含めず、後続の判断対象とする。

最低ブラウザー版・最低macOS版、NyanQL群の実行ファイル版、両ブラウザーの実動作は未確定・未検証。HTML・CSS・JavaScriptによる構築とNyanQL群実行ファイルを使う前提は維持する。正式な要件承認、Baseline・実装開始・Releaseの判断ではない。

## ソースとDBの持ち出し

保存済みソースと出力用設定を渡し、SQLiteまたはDuckDBファイルは開発者が明示選択した場合に含める。既知の認証情報欄の実値は出力から除き、補う項目を示す。 [判断](31-export-scope-decision.md)
