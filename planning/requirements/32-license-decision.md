# NyanRAD本体のライセンス

2026-12-24の判断案。確認したNyanRADのCommitは `fc1cbac5322c92a9f5c0cf4f7ca91e03ff51bb00`。リポジトリにライセンスファイルはなく、提供条件表でも未決定になっている。一方、NyanPUI・Nyan8・NyanQLは確認したリリースタグでそれぞれMITを掲げている。[提供条件](14-delivery-conditions.md)・[NyanPUI](https://github.com/NyanQL/NyanPUI/blob/v1.1.18/LICENSE.md)・[Nyan8](https://github.com/NyanQL/Nyan8/blob/v1.1.22/LICENSE.md)・[NyanQL](https://github.com/NyanQL/NyanQL/blob/v1.1.26/LICENSE.md)

| 選択 | NyanRAD本体の提供条件 |
|---|---|
| A（提案） | MITで公開する。著作権表示とライセンス文を残す条件で、利用、修正、再配布を認める |
| B | 具体的なライセンスは保留し、NyanRAD本体を第三者に配布する条件を後で決める |
| C | 別のライセンスを指定する |

NyanRADも同じように利用・改変できる形で提供したい場合はAが適する。各フレームワークや追加依存物はそれぞれのライセンスに従う。利用者が持ち出す既存DB、手書きコード、第三者素材の権利はそれぞれの権利者と既存の条件に従う。NyanRAD本体に適用するライセンスをこの判断で選ぶ。

決定後、ライセンスの対象と権利者の表示を確認してリポジトリへ反映する。[MITの原文](https://opensource.org/license/mit)・[GitHubのライセンスの説明](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)

## 2026-12-24 要求者の判断

要求者は[比較資料](https://github.com/kosaru/NyanRAD/blob/cde28ac93090782bdac903ada6492e36c2b608ca/planning/requirements/32-license-decision.md)に「A」と回答した。NyanRAD本体をMITで公開する。著作権表示は公開GitHubプロフィールとコミット履歴の表記に合わせて「2026 Masaru Kobashigawa」とし、リポジトリの[LICENSE](../../LICENSE)に記載した。出典を明示した外部資料、フレームワークと依存物、利用者のソース・データにはそれぞれの条件が適用される。依存物が確定した段階で配布時の表示を確認する。[GitHubプロフィール](https://github.com/kosaru)
