# NyanPUIのローカル待ち受け設定

[変更パッチ](0001-configure-http-listen-ip.patch)の適用対象は [NyanPUI v1.1.18のソース `f824156`](https://github.com/NyanQL/NyanPUI/tree/f8241567aee9bc6159ddd4da6cf59500edf46831)。ソースのライセンスは[上流のMITライセンス](https://github.com/NyanQL/NyanPUI/blob/f8241567aee9bc6159ddd4da6cf59500edf46831/LICENSE.md)を参照する。パッチは上流のREADME、HTTP/HTTPSリスナーと設定のテストを更新する。

NyanRADの管理用NyanPUIでは、`config.json` に `"listenIP": "127.0.0.1"` を指定し、ブラウザーは同じアドレスを開く。NyanPUIはIPv6の `::1` にも対応する。設定を省略した従来のサービスは従来どおり動作する。空文字、`null`、ホスト名、無効なアドレスは設定エラーになる。

## 検証用ビルド

開発用のApple Silicon版を Go 1.27.4 と macOS 27.2 SDK で作成した。ビルド識別子は `v1.1.18-nyanrad-loopback-r002`。バイナリに記録される最低macOSは26.0。 macOS 26.0実機上の動作は今後確認する。

```sh
git checkout --detach f8241567aee9bc6159ddd4da6cf59500edf46831
git apply /path/to/NyanRAD/planning/upstream/NyanPUI/0001-configure-http-listen-ip.patch
go test ./...
MACOSX_DEPLOYMENT_TARGET=26.0 go build -trimpath \
  -ldflags='-linkmode=external -X main.buildVersion=v1.1.18-nyanrad-loopback-r002' \
  -o NyanPUI .
```

| 照合対象 | SHA-256 |
|---|---|
| パッチ | `0cea39041f8a0af99ba9143ced8cca63dd87aebabb2519320bb4c383a17576c6` |
| 今回動作確認したApple Silicon版の実行ファイル | `49c46cca231ee19deecf58e241c892d58f01b3fcca2bd7f64324402d0aca7e7c` |

Apple Silicon macOS 27.2で `go test ./...` が成功した。実行時の確認では、IPv4・IPv6のループバックでHTTP 200、IPv4のループバックでHTTPS 200を確認した。各ループバック設定ではOSに表示された待ち受け先が指定アドレスに限定され、同じMacの非ループバックアドレスへ接続した場合は拒否された。設定省略時は全インターフェースで待ち受け、空文字指定では起動を中止した。

別途、作業中の新規作成処理で生成した通常ソースの空フォームが、`listenIP: 127.0.0.1` の検証用ビルドで表示できることを確認した。管理書き込みの認可と保存先の保護、Safariでの操作、macOS 26.0側の確認は今後行う。

上流への反映には上流リポジトリでの書き込み権限、またはPRを出せるフォークが必要。この作業では変更をNyanRADで参照できるパッチに固定した。正式な配布版は別途判断する。[接続範囲の判断 #9](https://github.com/kosaru/NyanRAD/issues/9)
