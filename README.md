# イケブクロLive

池袋で開催中・開催予定のイベント、コラボカフェ、POPUP、グルメフェス、展示などの最新情報を紹介するニュースメディアです。
姉妹サイト「アキバLive」（秋葉原）・浅草のサイトと同じく、Next.js の静的書き出し（`output: "export"`）で GitHub Pages に配信します。

## 技術スタック

- Next.js 16（App Router / Static Export）
- React 19 / TypeScript
- marked（記事本文の Markdown 変換）
- Vitest + Testing Library

## ページ構成

| パス | 内容 |
| --- | --- |
| `/` | トップ（今週末・開催予定・新着・まもなく終了・エリア/ジャンル） |
| `/events/` | 開催中・開催予定のイベント一覧 |
| `/events/today/` `/events/this-weekend/` `/events/this-week/` `/events/free/` | 日付・条件別のイベント一覧 |
| `/events/month/[YYYY-MM]/` | 月別のイベント一覧（「池袋イベント 11月」など月指定の検索向け） |
| `/events/[theme]/` | テーマ別のイベント一覧（コラボカフェ・POP UPストア・原画展・舞台／ライブ・展望台／プラネタリウム・バレンタイン。`lib/topics.ts` の `EVENT_THEMES` で定義） |
| `/works/` `/works/[work]/` | 作品・キャラクター別の一覧（ちいかわ・サンリオ・ポケモン・呪術廻戦 など。`lib/topics.ts` の `WORKS` で定義し、該当記事が2件以上ある作品を生成） |
| `/gourmet/` `/gourmet/[genre]/` | グルメのジャンル別一覧（ラーメン・カフェ・居酒屋・寿司 など。`lib/gourmet.ts` で定義。記事の `shop` / `shops` の `cuisine` から店舗一覧を自動生成） |
| `/articles/` | 新着記事一覧 |
| `/articles/[slug]/` | 記事詳細（NewsArticle / Event の JSON-LD 付き） |
| `/areas/` `/areas/[area]/` | エリア別一覧（東口・西口・サンシャインシティ・池袋駅・南長崎・目白・全域） |
| `/categories/[category]/` | ジャンル別一覧 |
| `/spots/` `/spots/[spot]/` | スポット別一覧（サンシャインシティ・噴水広場・ナンジャタウン・東武百貨店・池袋PARCO・アニメイト池袋本店・切手の博物館 など。`lib/spots.ts` で定義し、該当記事が1件以上あるスポットを生成。記事が少ないスポットは記事内の店舗情報・座標から営業時間・地図・説明文を補い、同エリアのイベントも表示。`parent` で親子関係を持ち、パンくずと施設内スポットのリンクに使う。施設の営業時間・アクセス・料金・公式URL・休業のお知らせは `lib/spot-info.ts` に公式ページで確認した内容を記載し、確認日 `SPOT_INFO_CHECKED_AT` を更新する。飲食店の多くは `lib/gourmet-spots.ts` に定義し、一覧ページでは施設・会場と分けて表示） |
| `/about/` | サイトについて・編集方針 |
| `/rss.xml` `/sitemap.xml` `/news-sitemap.xml` `/robots.txt` | フィード・SEO（RSS は全文＋画像付き。ニュースサイトマップは直近2日の記事のみ） |

デザインはアキバLiveに合わせ、白いヘッダー（ピル型ナビ＋検索）、左サイドバー、クリーム色のカード、ピンク／シアン／イエロー／パープルのピルタグ、右カラムのウィジェット、イベントカレンダーで構成しています。ヘッダーの検索は `/articles/?q=` に送られ、記事一覧側でクライアントサイドに絞り込みます。

「今日」「今週末」などはビルド時の日付（JST）で計算します。`deploy.yml` で毎日 JST 0:05 に再ビルドします。

## スポットと記事の紐づけ

記事は `lib/spots.ts` の `match`（会場名・タグ・タイトルの部分一致）でスポットに自動で紐づきます。紐づいた記事には次が付きます。

- パンくず（ホーム › スポット › サンシャインシティ › アルパ › 噴水広場 › 記事）とスポットのピルタグ
- 本文中の施設名の初出を該当スポットページへ自動リンク（`linkTerms`、見出し・既存リンク内は除外）
- 「同じ会場で開催中・開催予定のイベント」セクション
- Event 構造化データの住所補完（記事に住所がない場合はスポットの住所）と `containedInPlace`

エリア・カテゴリ・イベント一覧・エリア一覧の各ページにも、該当スポットへのリンクを表示します。

作品名（ちいかわ など）も、本文中の初出を `/works/` のページへ自動リンクします。スポット・グルメジャンル・テーマ・作品・月別ページを相互につなぐリンクは `lib/links.ts` で組み立てています。スポットページの「同じエリアのスポット」は近い順に並べ、どのスポットにも他のスポットからのリンクが付くようにしています。

## 回遊の導線と計測

記事ページの「次に読みたい記事」（本文直後）、終了したイベントの代わりに行けるイベント（冒頭）、同じ会場のイベント、類似記事は `lib/links.ts` の `getNextReads` で重複しないように振り分けています。

サイト内リンクのクリックは GA4 に `internal_link_click` として送信します。`block` はリンクのあるブロック（最も近い `data-track`、なければ `id`）、`link_url` はリンク先です。GA4 の標準レポートで `block` 別に見るには、カスタムディメンションとして登録します。

## 記事の追加

`data/articles.json` に記事を追加すると、一覧・詳細・サイトマップ・RSS に反映されます。

```jsonc
{
  "id": 20,                        // 一意の連番
  "slug": "example-event-2026",    // URL（半角英小文字・数字・ハイフン）
  "title": "記事タイトル",
  "seoTitle": "検索結果用の短いタイトル", // 任意。<title> に使う（未指定なら「【池袋】＋title」）。イベント名・会場・会期を前に置き、「池袋」を含める
  "summary": "概要文（description にも使用）",
  "content": "## 概要\n\n...\n\n## 内容\n\n...\n\n## 開催情報\n\n...\n\n## こんな人におすすめ\n\n...",
  "publishedAt": "2026-11-04",
  "updatedAt": "2026-11-10",       // 任意。公開後に内容を更新した日（dateModified・サイトマップ・記事ページに反映）
  "area": "sunshine",              // lib/articles.ts の AREAS のキー
  "categories": ["anime"],         // lib/articles.ts の CATEGORIES のキー（先頭がメイン）
  "tags": ["サンシャインシティ"],
  "sources": [{ "label": "公式サイト", "url": "https://example.com" }],
  "image": {                       // 任意。public/images/articles/ に保存したサムネイル
    "src": "/images/articles/example-event-2026.jpg",
    "alt": "「イベント名」の告知画像",
    "sourceLabel": "公式サイト",     // 記事ページに「画像出典」として表示
    "sourceUrl": "https://example.com",
    "width": 1200,
    "height": 630
  },
  "event": {                       // イベント記事のみ
    "name": "イベント名",
    "venue": "会場",
    "address": "東京都豊島区…",     // 任意
    "latitude": 35.72929,           // 任意。pnpm geocode:events で address から付与
    "longitude": 139.719193,        // 緯度経度があると記事に会場の地図を表示
    "startDate": "2026-11-07",
    "endDate": "2026-11-08",        // 終了日未定なら省略
    "hours": "10:00〜18:00",         // 任意
    "price": "入場無料",
    "free": true,
    "reservation": false
  },
  "shop": {                        // 店舗紹介・新店記事のみ（店舗情報ボックスと Restaurant 構造化データを出力）
    "name": "店名（公式表記）",
    "cuisine": "焼肉",               // ジャンル。/gourmet/ のジャンル判定にも使う
    "address": "東京都豊島区…",      // 必須。pnpm geocode:events で緯度経度を付与
    "access": "池袋駅東口から徒歩5分", // 任意。以下すべて公式ページの記載どおり
    "hours": "17:00〜23:00",         // 任意
    "closed": "無休",                // 任意（定休日）
    "budget": "ディナー5,000円〜",    // 任意
    "url": "https://example.com/shop", // 任意。店舗公式ページ
    "openedAt": "2026-10-21"         // 任意（開業日）
  },
  "shops": [ /* shop と同じ形 */ ]   // エリア別まとめ記事など複数店舗を紹介する記事のみ（掲載店舗一覧と ItemList を出力）
}
```

編集方針：主催者の公式サイト・プレスリリース・施設の公式ページで事実を確認し、`sources` に出典を必ず記載します。サムネイルは公式サイト・プレスリリースの告知画像（og:image）を `public/images/articles/` に保存し、記事ページに画像出典を表示します。画像がない記事はカテゴリ色のタイポグラフィで表示します。

重複記事を統合して記事を削除するときは、`data/redirects.json` に `"旧slug": "統合先slug"` を追加します。旧URLには統合先へ移動する noindex のページ（canonical は統合先）が生成されます。

`pnpm test` で記事データの整合性（ID・slug の重複、日付形式、エリア/カテゴリのキーなど）を検証できます。

記事の収集は `.claude/skills/ikebukuro-article-harvester` を参照してください（`pnpm harvest scan` で候補を一覧化、`pnpm harvest image "<画像URL>" "<slug>" "<出典URL>" "<出典名>" "<alt>"` で画像を保存）。

## スクリプト

| コマンド | 説明 |
| --- | --- |
| `pnpm dev` | 開発サーバーを起動 |
| `pnpm build` | 静的サイトをビルド（`/out` に出力） |
| `pnpm test` | Vitest を実行 |
| `pnpm lint` | ESLint を実行 |
| `pnpm typecheck` | TypeScript の型チェック |
| `pnpm format` | Prettier でフォーマット |

## 環境変数

- `NEXT_PUBLIC_SITE_URL`：canonical・サイトマップ等に使う公開 URL（既定値 `https://ikebukuro.reload.co.jp`）
