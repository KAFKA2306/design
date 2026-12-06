# Graphitiの知見を共通UIに取り込む

**Graphitiで根拠を探し、採用した設計はこのリポジトリで管理する。** 変更先は既存のトークン・コンポーネント・操作パターン。導入先が読むのは、引き続きこのリポジトリのレジストリとトークン。

## 候補を作る

Graphitiの知見は `candidate` として扱う。候補には、根拠を読んだ版と、変更先を見た版を分けて記す。

- **根拠**：元のリポジトリ、コミット、ファイルのパス、Graphitiの識別子、観測日時。
- **変更先**：ファイルと、観測時点の内容を表すGit blob SHA。

候補の `expectedAuthorityHash` は、観測した版で `git hash-object <authority-file>` を実行して得る。対象が `registry.json#kafka-button` なら `registry.json` を指定する。現在のSHAはスクリプトが手元のファイルから計算するため、候補に `currentAuthorityHash` は入れない。

## 根拠を読み、設計に反映する

```bash
node scripts/graphiti-design-promotion.mjs <candidate.json>
```

スクリプトは出典の記載形式、変更先のファイルとレジストリ項目の存在、現在のSHAとの一致を確かめる。出典が欠けた候補、訂正・置換済みの知見、変更先が消えた候補、SHAが古い候補は通さない。

採用する人は、元のコミット、根拠の内容、Graphitiでの最新の状態を読む。採用したルールは既存の正本に直接反映する。
