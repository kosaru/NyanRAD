# 初回に互換性を確認するNyanQL群の実行ファイル

初回はApple Silicon、macOS 26.0以上でローカル利用する。NyanRADはHTML・CSS・JavaScriptで構成し、OS側の処理には要求者が用意するNyanQL群の実行ファイルを使う。初回に互換性を確認する版を決めると、動作確認の基準をそろえられる。[提供条件](14-delivery-conditions.md)・[構成](15-web-source-architecture.md)

| 選択 | 互換性確認の対象 | 提供元 |
|---|---|---|
| A（提案） | 公開済みのApple Silicon版 NyanPUI v1.1.18、Nyan8 v1.1.22、NyanQL v1.1.26 | GitHub Releasesの調査済みZIP |
| B | 要求者が指定する版または専用ビルド | 指定するタグ、配布先または提供ファイル |

Aの3製品は、公開ZIPのハッシュと、Apple Siliconおよび最低OSを示すバイナリの情報を確認済み。正式な作業開始後に、選んだ版で次の結果を記録する。[配布物の調査とハッシュ](29-macos-binary-and-access-review.md)

| 確認内容 | 記録する結果 |
|---|---|
| macOS・ブラウザー | 対応下限側と現在の環境で、実際に使ったmacOS、Safari、Chrome、各実行ファイルの版と結果 |
| 起動・停止・ログ | 起動、別タブのプレビュー、停止、ログの取得。ローカル管理機能の利用範囲と権限を確認 |
| 接続とDB | 直接接続とNyan8経由のJSON入出力。SQLiteとDuckDBそれぞれの基本CRUDを両経路で確認 |
| IDE外の実行 | 生成した通常ソースを取り出し、対応するNyanQL群で実行できることを確認 |

ここで決めるのは互換性確認に使う版。配布方法と正式な提供版は、対応条件と実測結果を確認してから扱う。

## 2026-12-24 要求者の判断

要求者は[比較資料](https://github.com/kosaru/NyanRAD/blob/b2628aa3e081a129cfbe9e6aced7ead9df2c07fd/planning/requirements/39-runtime-inputs-decision.md)に「A」と回答した。初回のmacOS互換性確認にはApple Silicon向けの公開版 NyanPUI v1.1.18、Nyan8 v1.1.22、NyanQL v1.1.26 を使う。[配布物と照合値](29-macos-binary-and-access-review.md)を参照する。正式に提供する版は、実機での結果を踏まえて扱う。
