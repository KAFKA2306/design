---
type: "guide"
description: "利用者が欲しい答えを得られるかを試し、見た目と操作の変更を修正前後で確かめる手順。"
tags:
  - design/frontend
  - design/review
---

# 画面で利用者の用事が済むか確かめる

普段の入口から一つの用事を試し、画面とリンクだけで答えと根拠にたどり着けるかを見る。迷った箇所のうち、用事への影響が大きいものを一つ直す。

## 変更に合わせて試す範囲を決める

普段の入口で、変更が影響する用事を一つ試す。共有部品の別画面、空・エラー・未確認の状態、スマホやキーボード操作は、同じ試行で分からない影響があるときに足す。既知の不具合では記録済みの入口・入力・合格条件を使い、同じ版と条件の既存テスト結果を再利用する。見つけやすさや説明を変えたら初見でも試す。

用事は問い合わせや観察記録から選ぶ。仮に決めた用事は仮説として扱う。利用者の行動傾向を調べるときは実利用者に試してもらい、完了数／試行数と、必要なら所要時間を記録する。

## 答えを照合して、修正と再試行に使う

1. **答えを先に決める。** 誰が、どの場面で、何を決めるか。候補を選ぶなら、外せない条件・選ぶ理由・照合先を決める。
2. **最初に止まった場所を見る。** 版・入口・端末・初期状態をそろえ、正解や操作名を教えずに試す。最初の操作、迷った箇所、得られた答えと根拠を追い、途中で教えたことは分けて記す。
3. **止まった理由を直す。** 必要な情報が欠けたなら「一部完了」、条件外の結果を適合と示したら「誤った答え」。ほかは「完了」「未完了」「未確認」を使い、観測できなかった理由も添える。情報がない、別画面にある、見つけにくい、操作できない、のどこで止まったかを一件ずつ既存のIssueまたはPRに書く。修正後は同じ条件で再試行する。

```text
用事・合格条件・照合先：
入口・版・環境・試した人：
判定・得られた答え・最初に迷った操作や停止箇所・証拠URL：
利用者への影響・修正する場所と内容・再試行結果：
```

## 見た目を修正前後で比べる

見た目の改善を頼まれた場合や、変更が情報の並び、主操作の見つけやすさ、文字の読みやすさに影響する場合に行う。

1. 用事と判定基準を先に決める。たとえば「スマホで回答を送信した直後、追加でスクロールせず回答本文を読める」。見た目の好みを扱うときは、依頼者の指定や参照画面を基準に添える。
2. 変更前に、普段の入口と対象の操作状態を撮影する。版とURLを控え、入力・データ・端末幅・ブラウザー・テーマ・フォントの状態など、結果に効く条件をそろえる。エージェントは操作を教える前の画面も確認し、合格条件を外れた箇所を画像上で特定する。
3. 用事への影響が大きい一箇所を直す。同じ状態を撮影し、同じ入力で用事を最後まで試す。画面上で何が変わったか、操作でどこまで進めたかを別々に判定する。画像差分は変化した場所の確認に使い、目的の達成は先に決めた基準で判断する。
4. 既存のIssueまたはPRに、前後の版と画像、比較条件、見た目の判定、操作の結果を残す。前後どちらかを表示できない場合、見た目は「未確認」として再開条件を添える。参加者を募っていない場合は、エージェントや担当者の観察として記録する。

撮影条件をそろえる方法は [Playwrightの画面比較](https://playwright.dev/docs/test-snapshots) を参照。

## 同じ不具合を自動で検出する

再発を防ぐ必要があり、画面に表示される値・状態・操作結果で合否が決まる場合は、既存のテストに再現条件と合格条件を加える。固定した入力で、既知の失敗を落とし、成立する結果を通す。失敗時は、期待と実際の差、画面、再現に使った入力を残す。既存テストで検出できる条件はその結果を使う。

データが変わる公開画面では、失敗した操作とそのときの証拠を残す。固定したテストデータでの合格と、現在の公開データでの動作確認は個別に記録する。見つけやすさや説明の理解は、手順を知らない人の操作を観察する。エージェントが再現した停止箇所は修正に使い、実利用者の試行とは区別する。

機械検証が返す指摘には[既存の違反スキーマ](../schemas/violation.schema.json)を使う。観察と測定は [GOV.UKの利用者テスト](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)・[使いやすさの測定](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service)・[初見での操作の観察](https://www.nngroup.com/articles/cognitive-walkthroughs/)を参照。操作結果の自動確認は [Playwrightの実践ガイド](https://playwright.dev/docs/best-practices#test-user-visible-behavior)を参照。

## 公開画面で試した例

**比較画面を開けても、選ぶ理由が分からなければ用事は途中。** [ボドゲのミカタ](https://bodoge-no-mikata.vercel.app/)で、初参加者を含む4人が30分以内に遊ぶゲームを探した。人数と時間は比較できたが、概要が両方「確認中」で選べなかった。[みんなでぽんこつペイント](https://bodoge-no-mikata.vercel.app/games/minna-de-ponkotsu-paint)と[Ipso](https://bodoge-no-mikata.vercel.app/games/ipso)の詳細には、比較に必要な遊び方と出典があった。

一方、[designの公開見本](https://kafka2306.github.io/design/)では「Use shared styles in your project」から、設定ファイルと同期・適合確認のコマンドを特定できた。

[試行記録](https://github.com/KAFKA2306/design/issues/104)：2026年11月18日、エージェントがデスクトップで各1回。

## 外部の画面から同じ用途の配置を借りる

現行の[操作パターン](../registry/ui/product/journey.ts)から、利用者がしたい作業に合う順を選ぶ。用途に合う外部事例を開き、どの情報がどの操作を支えるかを確かめる。対象の画面では、[共通の部品とトークン](../README.md#current-design-contract)で同じ役割を実現する。確認日は2026年11月18日。

| 利用者がしたいこと | 取り入れる構成 | 一次資料 |
| --- | --- | --- |
| 何ができるか知り、始める | 見出し、用途の短い説明、最初の操作を入口にそろえる | [USWDSの案内ページ](https://designsystem.digital.gov/templates/landing-page/)、[GOV.UKのサービス開始](https://design-system.service.gov.uk/patterns/start-using-a-service/) |
| 読みたい手順や根拠を探す | 本文を中心に置き、目次や根拠を補助欄から開けるようにする | [USWDSの文書ページ](https://designsystem.digital.gov/templates/documentation-page/)、[Primerのページ構成](https://primer.style/product/components/page-layout/) |
| 候補を絞って比較する | 適用中の条件と、候補を選ぶのに必要な違いを一覧や比較の場で見せる。条件が厳しすぎる場合と取得に失敗した場合で次の操作を変える | [Baymardの一覧表示の観察](https://baymard.com/research-articles/product-listing-information)、[Board Game Finderの絞り込みと適合根拠](https://pickyourboardgame.com/about)、[Carbonの空の状態](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) |
| 根拠を確認して判断を返す | 対象箇所に指摘を残し、全体の判断とその根拠をひと目で見つけられるようにする | [GitHubのPRレビュー](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request) |
| 入力し、確認して完了する | 入力名とエラーを対応させ、確認画面と完了の目印を示す | [デジタル庁のテキスト入力](https://design.digital.go.jp/dads/components/input-text/usage/)、[GOV.UKの確認・完了パターン](https://design-system.service.gov.uk/patterns/) |

評価では、選んだ構成が主要な作業に役立ったかを同じ課題で確かめる。画面幅や入力方法に関する確認は [designの共通条件](../README.md#current-design-contract)を使う。
