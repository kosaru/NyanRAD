# ブラウザーからプロジェクトを作成する

対象は001 CREATE、CREATEWITHFORM、EXISTS、EMPTYDIR、CREATEFAIL。正式要件コミットは `2979218e99dd59c3824aff5d2bd1836f3e052fe0`、作業開始は `1bfe17dbf04f182d177e034ed22072593950ae56`。[作業指示 R002](https://github.com/kosaru/NyanRAD/blob/aae2678e69d973e0859d1569ddd89c32967bac52/planning/work-requests/WR-WS-NYANRAD-001-001-R002.yaml)

| 要素 | 実装 |
|---|---|
| 画面・イベント | `app/web` で名前、作業フォルダ内の場所、構成と操作キーを入力する。空フォーム、ファイル一覧、既存ファイル時の操作、エラーの結果を表示する |
| 管理操作 | `app/server` でブラウザーのOrigin、操作キー、実際のNyanPUIの待ち受け先を確認する。待ち受けの確認に失敗した場合は書き込みを行わない |
| ファイル・設定 | `src/project/creation.js` で通常のNyanQL群ソースを生成する。管理側では現在のユーザー専用の作業フォルダを使い、範囲外の場所やシンボリックリンクを拒否する |
| 新規ファイルの保存 | 作成中のフォルダをロックし、既存の内容を再確認する。生成ファイルを一時保存し、同名ファイルがない場合だけ配置する。失敗時は作成済みのファイルを報告する |

macOS既存機能はNyanPUIのホスト機能から使用する。テストで使うNode、Python、Playwrightは製品の実行時に不要。テスト用の作業領域は試験終了時に削除する。

## ローカルの試験

- `node --test tests/project-creation.test.cjs` で、途中に既存ファイルが発生した場合の保持と、画面なしのNyanQL構成に既定のSQLite設定が入ることを確認する。
- `python3 tests/local-projects-smoke.py /path/to/NyanPUI` で、両構成、競合、空フォルダ、無許可、他のOrigin、範囲外、同時作成、全インターフェース待ち受け時の拒否を確認する。
- `--chrome` と `--safari` は、実際のブラウザーで新規作成、空フォームの表示、競合後の中止を確認する。Safariの試験コードは一時的なテスト用ページでだけ読み込まれる。

Apple SiliconのmacOS 27.2で、Chrome 159.0.8154.113とSafari 27.2の実ブラウザー操作を確認した。最低対応版macOS 26.0ちょうどでの実機確認と正式な提供版の選定は後続で扱う。

プロジェクト再開と競合時の保存は別の作業単位。
