# Graphitiの知見を共通UIに取り込む

Graphitiは、採用の根拠を探す場所。正式な設計ルールは、採用後もこのリポジトリのトークン・コンポーネント・操作パターンに置く。導入先は引き続き、このリポジトリのレジストリとトークンを使う。

## 候補を作る

Graphitiの知見は `candidate` として扱う。元のリポジトリ、コミット、根拠ファイルのパス、Graphitiの識別子、観測日時に加え、変更先のファイルと観測時点のGit blob SHAを記す。

候補の `expectedAuthorityHash` は、観測した版で `git hash-object <authority-file>` を実行して得る。対象が `registry.json#kafka-button` なら `registry.json` を指定する。現在のSHAはスクリプトが手元のファイルから計算するため、候補に `currentAuthorityHash` は入れない。

## 根拠を読み、設計に反映する

```bash
node scripts/graphiti-design-promotion.mjs <candidate.json>
```

スクリプトは出典の記載形式、変更先のファイルとレジストリ項目の存在、現在のSHAとの一致を確かめる。出典が欠けた候補、訂正・置換済みの知見、変更先が消えた候補、SHAが古い候補は通さない。

採用する人は、元のコミット、根拠の内容、Graphitiでの最新の状態を読む。採用したルールは既存の正本に直接反映する。
