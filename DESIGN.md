---
version: alpha
name: nukoruk-white-gallery
description: 白い壁に作品を掛けるギャラリー型。白黒と細い罫線が基本、アクセントは瑠璃1色。大きな欧文見出しと等幅の小ラベル。
source: https://nukoruk.pages.dev

colors:
  light:
    canvas: "#ffffff"
    ink: "#111111"
    sub: "#6e6e6e"
    line: "#e7e7e7"
    surface: "#f4f4f4"
    accent: "#1d4aa0"     # 瑠璃
    on-accent: "#ffffff"
    ok: "#1e7b4f"
    ok-soft: "#e7f4ec"
    ng: "#b42323"
    ng-soft: "#fbeeee"
  dark:
    canvas: "#0e0e0f"
    ink: "#f1f1f1"
    sub: "#8f8f93"
    line: "#26262a"
    surface: "#1a1a1d"
    accent: "#88a8f0"
    on-accent: "#0e0e0f"
    ok: "#6fcf97"
    ok-soft: "#13261b"
    ng: "#f08a8a"
    ng-soft: "#2a1515"

typography:
  sans: "\"Inter\", \"Noto Sans JP\", \"Hiragino Sans\", \"Yu Gothic\", system-ui, sans-serif"
  mono: "\"IBM Plex Mono\", ui-monospace, \"SFMono-Regular\", Consolas, monospace"
  display: { size: "clamp(44px, 9vw, 128px)", weight: 600, tracking: "-0.05em", leading: 1 }
  page-title: { size: "clamp(36px, 6vw, 72px)", weight: 600, tracking: "-0.045em", leading: 1.05 }
  article-title: { size: "clamp(26px, 4vw, 36px)", weight: 600 }
  h2: { size: 22px, weight: 600, tracking: "-0.02em" }
  row-title: { size: 18px, weight: 600, tracking: "-0.01em" }
  body: { size: 15px, leading: 1.8, tracking: "0.03em" }
  prose: { size: 16px, leading: 1.9 }
  small: { size: 13px }
  label: { font: mono, size: 11px, tracking: "0.14em", transform: uppercase, color: sub }

spacing:
  gutter: "clamp(24px, 4vw, 64px)"
  gutter-sp: 18px
  max-width: 1440px
  read-width: 40em
  article-width: 46rem

rounded:
  none: 0         # 区画、行リスト
  small: 4px      # タグ、タイル、コード
  pill: 999px     # ボタン、チップ、解答入力
  circle: 50%     # アイコン画像
---

# DESIGN.md: nukoruk

## 1. コンセプト
- 白い壁に作品を掛けるギャラリー型
- サイトは黒子、主役はコンテンツ
- 装飾は罫線、余白、書体差のみ
- 参考: nendo、Vercel、Arc

## 2. 色
- 基本は白黒5色。純黒は不使用
- ダークは `prefers-color-scheme` で自動切替
- 色はCSS変数経由のみ
- `accent` の使用箇所
  - リンク、矢印、件数、番号、種別ラベル
  - ナビ現在地の下線、フォーカスリング
  - 名前と見出し末尾の点（`nukoruk.`、`About.`）
  - 主ボタン、タグ
- 見出し、背景面など大面積への青は禁止
- `ok` / `ng` は正誤など状態表示専用

## 3. 書体
- Google Fonts: Inter 400/500/600、Noto Sans JP 400/500/700、IBM Plex Mono 400/500
- ラベル、日付、件数は等幅。日付は `tabular-nums`
- 見出し: `font-feature-settings: "palt"`、`text-wrap: balance`、行間1.4（大見出しは `normal`）
- 本文: `line-break: strict`、`overflow-wrap: anywhere`

## 4. レイアウト
- 中央寄せコンテナ、最大1440px、左右余白 `gutter`
- 読み物は左端揃え、幅制限あり
- ラベル列200px + 内容の2列が基本形
- 区切りは1pxの `line`

### ヘッダー、フッター
- ヘッダー: 左にロゴ `ぬこるく / nukoruk`（15px、600、区切りは `sub`）、右に等幅ナビと検索アイコン。間隔24px、上下24px
- フッター: 左に著作権、右に外部リンク。上40px、下32px

### トップ
```
┌ (○ icon 256) ─ LABEL / nukoruk. / bio ┐
├ NEWEST │ 日付  種別  タイトル       ↗ ┤
├ About   │ Blog    │ Puzzles │ Music   ┤
└ CONTACT ──────────────────────────────┘
```
- Hero: 上56px、下80px、列間 `clamp(32px, 5vw, 72px)`
- Newest: 5件。列 `96px 64px 1fr 16px`、行の上下16px
- セクション: 4等分、縦罫線。タイトル + 件数、13pxの説明、リンク文 + 矢印
- Contact: 上下罫線の1行

### 一覧
- ページ見出し: ラベル、大見出し + 瑠璃の点、リード文（`sub`、34em）。上48px、下36px
- 絞り込み: ピル型ボタン（等幅12px、`4px 14px`）。選択中は瑠璃の文字と枠
- 行: `左列（日付 96px / 番号 72px） 1fr auto 24px`、列間24px、上下24px

### 記事
- 本文 `article-width` + 目次240px、列間 `clamp(64px, 8vw, 128px)`
- 目次は右に追従。1024px以下は本文上の折りたたみ
- 末尾に作成者欄（アイコン56px、上下罫線）、前後リンク

### プロフィール
- アイコン160px + 名前 + bio
- 以下はラベル列 + 内容の行
- 技術タイル: 幅84px、単色ロゴ22px + 名前、間隔8px
- 単語列: 18px、`/` 区切り
- タブ: 等幅12px、選択中は瑠璃の下線

### 検索
- 下線のみの入力欄（18px、フォーカスで瑠璃）
- 結果は種別、タイトル、抜粋。一致箇所は太字 + 瑠璃の下線

## 5. 部品

| 部品 | 仕様 |
| --- | --- |
| リンク | `accent`、下線1px、offset 3px |
| 主ボタン | `accent` 塗り、pill、14px、`9px 22px` |
| 枠ボタン | 1px `line`、pill。ホバーで枠 `ink` |
| タグ | 等幅11px、`accent` の枠と文字、4px、`0 8px` |
| チップ | 等幅10px、`sub`、1px `line`、pill、`1px 9px` |
| 入力欄 | 1px `line`、pill、16px。フォーカスで枠 `accent` |
| ヒント欄 | 左2px `accent`、`surface` 背景 |
| コード | 等幅13px、1px `line`、4px、ライト/ダーク切替 |
| 引用 | 左2px `line`、`sub` |

- 未公開項目: 文字色 `sub` + `準備中` チップ、リンクなし
- アイコン: 線画または単色SVG。矢印は右上向き（↗）

## 6. 動き
- 遷移0.2s（色、枠、位置）
- 行ホバー: タイトルに瑠璃の下線、矢印は瑠璃化 + `translate(2px, -2px)`
- タイルホバー: ロゴ瑠璃化 + `translateY(-2px)`
- `prefers-reduced-motion: reduce` で全停止
- フォーカス: 2px `accent`、offset 3px

## 7. レスポンシブ

| 幅 | 変化 |
| --- | --- |
| ≤1024px | 記事の目次を本文上へ |
| ≤768px | 1列化、余白18px、縦罫線を横罫線へ、アイコン152px |
| ≤480px | フォーム、作成者欄、前後リンクを縦積み |

## 8. 禁止事項
- 区画やカードの影、角丸
- アクセント以外の有彩色（状態表示を除く）
- グラデーション
- 絵文字による区別
- 全要素の中央寄せ
