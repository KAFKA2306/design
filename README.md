# KAFKA2306/design

複数のプロジェクトで使う色・寸法・UI部品をここで管理します。業務ロジック・データ・公開は各プロジェクトが持ちます。

[画面の見本を見る](https://kafka2306.github.io/design/) · [自分のプロジェクトに導入する](#consumer-adoption) · [変更先を探す](#authority-map)

<a id="current-design-contract"></a>
## 設計の考え方

- **次の判断を先に見せる。** 次に何をするか、その理由と根拠を同じ場所で読めるようにする。実績・予測・仮説・未確認は別の状態として見せる。
- **見た目の値は一か所で決める。** 色・文字・余白は[デザイントークン](tokens/foundation.tokens.json)を変えてCSSを生成する。各プロジェクトで値や共通部品を再実装しない。暖色の背景が必要なら `data-theme="paper"` を選ぶ。
- **画面幅ではなく入力方法に合わせる。** キーボードで操作でき、フォーカスが見え、320 CSS px幅でも横にはみ出さない。動きを減らす設定に対応する。Designの共通寸法は、タッチ操作の対象が44 CSS px、密度を優先するデスクトップのコントロールが高さ32 CSS px。WCAG 2.2のポインター操作の基準は、[AA（2.5.8）：24 × 24 CSS px](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)、[AAA（2.5.5）：44 × 44 CSS px](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)が原則。各基準の例外はリンク先を参照。
- **装飾より状態を伝える。** 使える、読み込み中、空、失敗、利用不可、未確認を必要に応じて区別する。表示を隠す効果より、見出し・余白・配置で順序を伝える。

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

導入する側のリポジトリのルートに `design.config.json` を作る。導入先と、同期コマンドを実行するdesign側の作業場所を分ける。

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

`designSha` と同じコミットを開いたdesign側で、導入先を指定して実行する。設定と実行元の版が違うと同期は止まる。

```bash
pnpm sync --consumer "/path/to/your-project"
```

同期で `design.lock.json` と共通のCSSが生成され、`cssEntry` に共通CSSを読み込むための区画が入る。その区画の外にある既存のCSSは残る。共通の見た目を変えるときはdesign側の正本を変更し、採用する版を更新してから再同期する。

利用状況を画面設計に使う場合は、集計済みの値だけをProduct UIに渡し、操作ログの原本は各プロジェクトに残す。

<a id="operational-ontology"></a>
