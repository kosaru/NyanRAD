# 試用品目の新規登録と削除

正式要件は `REQ-WS-NYANRAD-003-R001` の EDIT・ERROR。 [作業指示 R003](https://github.com/kosaru/NyanRAD/blob/afa6e57c82548974e7a8c648c12c14b8bf295c03/planning/work-requests/WR-WS-NYANRAD-003-001-R003.yaml)

「新しい品目」で品目名・倉庫・在庫数を入力し、登録後は取得し直した一覧に表示する。名前と倉庫は空欄不可、在庫数は0以上の整数とする。品目IDは専用SQLiteが採番し、新規の試用DBでは削除済みのIDを再利用しない。一覧は最も新しい100件を対象とする。

一覧から選んだ品目だけを削除する。確認で品目名と品目IDを表示し、中止時にはDBを変えない。SQLiteのDELETEで選択時のID・品目名・在庫数・倉庫と現在値を照合し、異なる場合は再読込を案内する。複数の書き込みが同じ画面で重ならないよう処理中は操作を止める。

ブラウザーは同じ配信元のNyanPUIにJSONを送る。NyanPUIの通常のサーバーJavaScriptがオリジンと入力を検証し、NyanQLへ決められた経路で渡す。NyanQLのSQLはバインドされた値でINSERT・DELETEを実行する。認証はサーバー側で保持する。フォームのHTML・CSS・JavaScript、API設定とSQLは[単独実行用ソース](../../examples/sqlite-list/README.md)から使用できる。

試験は公開版NyanQL、NyanPUI、ChromeとSafariを使用する。登録と削除のSQLite上の結果、再読込、取り消し、入力不正、元の行からの変更と認可、在庫更新の回帰を確認する。
