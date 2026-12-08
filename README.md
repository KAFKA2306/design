# KAFKA2306/design

複数のプロジェクトで使う色・寸法・UI部品をここで管理します。業務ロジック・データ・公開は各プロジェクトが持ちます。

[画面の見本を見る](https://kafka2306.github.io/design/) · [自分のプロジェクトに導入する](#consumer-adoption) · [変更先を探す](#authority-map)

<a id="current-design-contract"></a>
## 設計の考え方

- **判断と根拠を同じ場所に。** 次の操作と理由を並べ、実績・予測・仮説・未確認を区別する。
- **見た目は共通の正本から。** 色・文字・余白は[デザイントークン](tokens/foundation.tokens.json)からCSSに反映する。暖色の背景は `data-theme="paper"`。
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

共通CSSを使うには、**導入先で設定を作り、design側で同期する。** Reactの部品は同期と別に、[UIレジストリ](registry.json)から必要なものを選ぶ。

### 1. 導入先で設定する

導入先のルートに `design.config.json` を作る。

| 設定 | 指定するもの |
| --- | --- |
| `designSha` | 採用するdesignのコミット。40文字すべてを記入 |
| `cssEntry` | アプリがすでに読み込んでいるCSSファイル |
| `managedDir` | 共通のCSSなどを生成する場所 |

`cssEntry` と `managedDir` は、導入先のルートからの相対パス。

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

`designSha` で指定したコミットをdesign側で開き、導入先を指定して実行する。指定と実行元の版が違うと同期は止まる。

```bash
pnpm sync --consumer "/path/to/your-project"
```

同期は共通CSSと適合確認用のスクリプトを導入先へ配置し、`design.lock.json` に版を記録する。`cssEntry` では共通CSSを読み込む区画だけを更新する。

共通の見た目を変えるときはdesign側の正本を直し、導入先の `designSha` を更新して再同期する。

利用状況を画面設計に使う場合は、集計済みの値だけをProduct UIに渡し、操作ログの原本は各プロジェクトに残す。

<a id="operational-ontology"></a>
