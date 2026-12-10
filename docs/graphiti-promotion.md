# Graphitiの知見を共通UIに取り込む

Graphitiで見つけた根拠を元資料で確かめ、採用した変更は共通のトークン・部品・操作パターンに反映する。導入先は、このリポジトリで公開するレジストリとトークンを使う。

## 候補を作る

`candidate.json` に、根拠の版と変更先の版を別々に記す。

| 項目 | 入れるもの |
| --- | --- |
| `provenance` | 元リポジトリ（`repo`）、小文字の16進数40桁で表した元のコミットSHA（`commit`）、根拠のパス（`evidence`）、GraphitiのID（`graphitiId`）、観測日時（`observedAt`） |
| `target` | 種別（`kind`：`token`／`component`／`interaction`）と変更先（`authorityPath`） |
| `expectedAuthorityHash` | 観測時点の変更先ファイルのGit blob SHA |
| `status`／`sourceState` | `candidate`／`active` |

`expectedAuthorityHash` は、変更先を観測した版で `git hash-object <authority-file>` を実行して得る。変更先が `registry.json#kafka-button` なら `registry.json` を指定する。`currentAuthorityHash` は候補から省く。検査時に手元の変更先ファイルから計算する。

## 根拠を読み、設計に反映する

```bash
node scripts/graphiti-design-promotion.mjs <candidate.json>
```

コマンドは候補JSONの必須項目と変更先のGit blob SHAを検査する。`sourceState` が `corrected`・`superseded`、または変更先の版が違う場合は、理由を返して止まる。

`ok: true` が出たら、元のコミットとGraphitiの最新状態を開く。根拠が今の設計に当てはまる場合だけ、該当する正本を編集する。
