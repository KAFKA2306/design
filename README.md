# KAFKA2306/design

複数のプロジェクトで使う色・寸法・UI部品をここで管理します。業務ロジック・データ・公開は各プロジェクトが持ちます。

[画面の見本を見る](https://kafka2306.github.io/design/) · [自分のプロジェクトに導入する](#consumer-adoption) · [変更先を探す](#authority-map)

<a id="current-design-contract"></a>
## 設計の考え方

- **判断と根拠を同じ場所に。** 次の操作と理由を並べ、実績・予測・仮説・未確認を区別する。
- **見た目は共通の正本から。** 色・文字・余白は[デザイントークン](tokens/foundation.tokens.json)からCSSに反映する。暖色の背景は `data-theme="paper"`、ラムネ水色 `#A8DDF4`×白は `data-theme="ramune"`。
- **状態が分かれば、次へ進める。** 利用可・読み込み中・空・失敗・利用不可・未確認を区別し、見出し・余白・配置で読む順を示す。

### 操作する部分の大きさ

画面幅ではなく、入力方法で決めます。単位は CSS px です。

| 入力方法 | Designの寸法 |
| --- | ---: |
| タッチ | 44 |
| デスクトップで表示密度を優先する場合 | 32 |

WCAG 2.2の操作対象サイズは、例外を除き [AA（2.5.8）は24 × 24](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)、[AAA（2.5.5）は44 × 44](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)です。キーボードで操作でき、フォーカスが見えるようにします。320 CSS px幅に収め、動きを減らす設定にも対応します。

<a id="scope"></a>
<a id="authority-map"></a>
## 何をどこで変えるか

| 変えるもの | 正本 |
| --- | --- |
| 色・文字・余白 | [デザイントークン](tokens/foundation.tokens.json)。`styles/tokens.css` は生成物 |
| 共通スタイル・部品 | [共通CSS](styles/components.css)、[UIレジストリ](registry.json)、[実装](registry/ui/) |
| 判断・グラフ・利用者の操作順 | [Product UI](registry/ui/product-ui.tsx)。実装は `registry/ui/product/` |
| 意味・出典・表示状態 | [コンテンツのスキーマ](artifacts/content.schema.json)と[プロジェクトの構造](ontology/project.yaml) |
| 導入設定・同期 | [設定スキーマ](schemas/design.config.schema.json)、[ロックのスキーマ](schemas/design.lock.schema.json)、`scripts/design-sync.mjs` |
| 役割・公開範囲 | [作業規約](AGENTS.md)、[公開条件](PUBLIC_RELEASE.md) |

画面を見直すときは[利用者の最初の操作から考える](docs/frontend-review.md)。共有する設計は[導入・更新手順](skills/frontend-design/SKILL.md#workflow)に従う。

<a id="development"></a>
## 開発する

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

トークンを変更したら `pnpm tokens:build` でCSSを生成する。

<a id="consumer-adoption"></a>
## 自分のプロジェクトに導入する

Reactの部品は[UIレジストリ](registry.json)から選ぶ。共通CSSは次の手順で取り込む。

### 1. 導入先で設定する

導入先のルートに `design.config.json` を作る。`cssEntry` と `managedDir` はそのルートからの相対パス。

| 設定 | 指定するもの |
| --- | --- |
| `designSha` | 使うdesignのコミット（40文字） |
| `preset` | `base` または `financial-dashboard` |
| `cssEntry` | アプリが読み込む既存CSS |
| `managedDir` | 共通CSSなどの生成先 |

```json
{
  "schemaVersion": 1,
  "designSha": "REPLACE_WITH_FULL_DESIGN_COMMIT_SHA",
  "preset": "base",
  "cssEntry": "src/index.css",
  "managedDir": "src/design"
}
```

### 2. design側で同期する

designを `designSha` の版に切り替え、**designのルート**で実行する。`--consumer` は設定を置いた導入先のルート。版が違うと同期は止まる。

```bash
pnpm sync --consumer "/path/to/your-project"
pnpm conformance --consumer "/path/to/your-project"
```

共通CSSと確認用スクリプトが生成され、版は `design.lock.json` に残る。既存CSSは読み込み区画だけが変わる。更新するときは `designSha` を替え、同じ手順で同期・確認する。

利用状況を画面設計に使う場合は、集計済みの値だけをProduct UIに渡し、操作ログの原本は各プロジェクトに残す。

<a id="operational-ontology"></a>
