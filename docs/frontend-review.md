---
type: "guide"
description: "利用者が欲しい答えを得られるかを試し、見た目と操作の変更を修正前後で確かめる手順。"
tags:
  - design/frontend
  - design/review
---

# 画面で利用者の用事が済むか確かめる

**普段の入口から、利用者が答えを選び、根拠を開けるかを見る。** 画面が開くだけでは完了ではありません。

## 変更に合わせて試す範囲を決める

問い合わせや観察記録から、変更の影響を受ける用事を一つ選びます。根拠のない想定は仮説として扱います。一つの操作で判断できなければ、同じ部品を使う別画面、空・エラー・未確認、スマホやキーボードに広げます。

既知の不具合は記録済みの入口・入力・合格条件を使い、同じ版と条件の既存結果を再利用します。見つけやすさや説明は初見で試します。行動傾向を測る場合は実利用者の完了数／試行数と、必要なら所要時間を記録します。

## 答えを照合して、修正と再試行に使う

1. 誰が何を決めるか。外せない条件、選ぶ理由、答えの照合先を先に決めます。
2. 版・入口・端末・初期状態をそろえ、正解や操作名を教えず試します。最初の操作、停止箇所、答えと根拠を記録し、途中で与えたヒントは分けます。
3. 「完了」「一部完了」「誤った答え」「未完了」「未確認」で判定します。必要情報が足りなければ一部完了、条件外を適合と示したら誤った答えです。情報がない、別画面にある、見つけにくい、操作できない、観測できなかった、のどれかを既存Issue・PRに残し、修正後は同条件で試します。

```text
用事・合格条件・照合先：
入口・版・環境・試した人：
判定・得られた答え・最初に迷った操作や停止箇所・証拠URL：
利用者への影響・修正する場所と内容・再試行結果：
```

## 見た目を修正前後で比べる

見た目の改善や、情報の順序・主操作・文字の読みやすさが変わる場合は、同じ用事で前後を比べます。

1. 合格条件を具体化します。例：「スマホで回答を送信した直後、追加スクロールなしで本文が読める」。好みを扱うときは、依頼者の指定や参照画面を添えます。
2. 前後を普段の入口から撮影します。版・URL・入力・端末幅・ブラウザー・テーマ・フォントなど、結果に効く条件をそろえます。操作を教える前の画面で、基準を外れた箇所を特定します。
3. 用事を妨げる一箇所を修正し、同条件で撮影・再試行します。画像差分は変化の特定に使い、合否は操作結果と先に決めた条件で判断します。
4. 既存Issue・PRに前後の版と画像、条件、判定、操作結果を残します。片方を表示できなければ「未確認」と再開条件を記し、実利用者が参加していなければ担当者の観察として扱います。

撮影条件をそろえる方法は [Playwrightの画面比較](https://playwright.dev/docs/test-snapshots) を参照。

## 同じ不具合を自動で検出する

値・状態・操作結果で再発を判定できる場合は、既存テストに、失敗を検出し正常な結果を通す固定入力・合格条件を置きます。既存結果で判定できるなら再利用します。失敗時には期待との差、画面、入力を残します。

公開データが変わる画面では、そのときの操作と証拠を残し、固定データでのテスト結果とは分けます。見つけやすさと説明は初見の操作を観察し、エージェントによる再現と実利用者の試行を区別します。

機械的な指摘には[既存の違反スキーマ](../schemas/violation.schema.json)を使う。観察と測定は [GOV.UKの利用者テスト](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)・[使いやすさの測定](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service)・[初見での操作の観察](https://www.nngroup.com/articles/cognitive-walkthroughs/)を参照。操作結果の自動確認は [Playwrightの実践ガイド](https://playwright.dev/docs/best-practices#test-user-visible-behavior)を参照。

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
