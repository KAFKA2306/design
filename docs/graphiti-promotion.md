# Graphitiの知見を共通UIに取り込む

Graphitiで根拠を探し、採用した変更はこのリポジトリのトークン・部品・操作パターンに反映する。導入先はここで公開するレジストリとトークンを使う。

## 候補を作る

`candidate.json` に、根拠の版と変更先の版を別々に記す。

| 項目 | 入れるもの |
| --- | --- |
| `provenance` | 元リポジトリ（`repo`）、40桁のコミットSHA（`commit`）、根拠のパス（`evidence`）、GraphitiのID（`graphitiId`）、観測日時（`observedAt`） |
| `target` | 種別（`kind`：`token`／`component`／`interaction`）と変更先（`authorityPath`） |
| `expectedAuthorityHash` | 観測時点の変更先ファイルのGit blob SHA |
| `status`／`sourceState` | `candidate`／`active` |

SHAは観測した版で `git hash-object <authority-file>` を実行して得る。変更先が `registry.json#kafka-button` なら `registry.json` を指定する。現在のSHAはスクリプトが計算するので、`currentAuthorityHash` は候補に入れない。

## 根拠を読み、設計に反映する

```bash
node scripts/graphiti-design-promotion.mjs <candidate.json>
```

候補JSONの出典欄と変更先の版を照合する。`sourceState` の記載が `corrected`・`superseded` の場合や、変更先の版が違う場合は停止する。通過後、元のコミットとGraphitiの最新状態を読み、根拠が今の設計に当てはまる場合だけ正本に反映する。
