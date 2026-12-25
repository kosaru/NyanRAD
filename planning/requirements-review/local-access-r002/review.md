# NyanRAD 管理機能の接続範囲

要件候補 `REQ-WS-NYANRAD-001-R002`。対象はプロジェクトの作成・再開で使うNyanRADの管理機能。

## 確認していただく変更

NyanRADの管理用NyanPUIは、同じMacからだけ接続できる設定で起動する。ブラウザーは `127.0.0.1` のNyanRADを開く。別のパソコンから、NyanRADがファイルを読み書きする管理機能へ接続できないことを確認する。NyanPUIの対応版を使い、利用者にmacOSのファイアウォール設定を求める案は採用しない。

判断の根拠は[Issue #9](https://github.com/kosaru/NyanRAD/issues/9#issuecomment-8050378843)。プロジェクトの保存先や作成・再開・保存時の操作は[PR #6の承認済み要件](https://github.com/kosaru/NyanRAD/blob/cd4ed10b9ef26e9ba6616e14c43488240e96c351/planning/requirements-review/review.pdf)を引き継ぐ。今回の接続制限はNyanRADの管理機能に適用する。生成アプリや既に運用しているNyanQL群の接続先は、それぞれのサービスの設定に従う。

## 実装と受入時に確認すること

| 項目 | 確認する結果 |
|---|---|
| ローカル限定 | Apple SiliconのMacで、Safari・Chromeから同じMacの管理機能へ接続できる。他の機器向けのネットワークアドレスでは接続できない。管理用NyanPUIが全インターフェースで待ち受けている場合は、書き込みを有効にしない |
| 操作の許可 | 同じMac上でも管理操作の許可を確認する。許可のない要求ではファイルの操作を行わない |
| 互換性 | NyanRADはHTML・CSS・JavaScriptで構築し、通常のNyanQL群のソースを生成する。動作確認に使うNyan8 v1.1.22とNyanQL v1.1.26は従来どおり |
| 検証用NyanPUI | NyanPUI v1.1.18を基に `listenIP` を追加したApple Silicon版 `v1.1.18-nyanrad-loopback-r002` を使う。正式提供版は実測結果を踏まえて別途判断する |

Apple Silicon macOS 27.2で、待ち受け先がループバックに限定されることを確認し、作業中の新規作成処理が生成した空フォームを表示した。macOS 26.0側とSafariでの操作、書き込みの許可と保存先の保護は実測が残る。[パッチ、照合値と検証記録](../../upstream/NyanPUI/README.md)
