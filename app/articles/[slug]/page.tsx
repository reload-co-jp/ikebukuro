import type { Metadata } from "next"
import Link from "next/link"
import { googleMapsUrl, PlaceMap } from "@/components/place-map"
import { notFound } from "next/navigation"
import { ArticleGrid, StatusBadge } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { InArticleAd } from "@/components/in-article-ad"
import { Markdown } from "@/components/markdown"
import { Section } from "@/components/page-header"
import { ShareButtons } from "@/components/share-buttons"
import { Thumb } from "@/components/thumb"
import {
  AREAS,
  CATEGORIES,
  ARTICLE_REDIRECTS,
  getEventStatus,
  getAllArticles,
  getArticleBySlug,
  getModifiedAt,
  getModifiedIso,
  getPublishedIso,
  getRedirectTarget,
  getRelatedArticles,
  type Article,
  type ArticleShop,
} from "@/lib/articles"
import { formatDotDate, formatLongDate, todayJst } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { defaultOgImage } from "@/lib/seo"
import { absoluteUrl, siteName } from "@/lib/site"
import {
  getParentSpot,
  getSameSpotEvents,
  getSpotForTag,
  getSpotTrail,
  getSpotForArticle,
  getSpotForShop,
  getSpotsForArticle,
  linkSpotMentions,
  type Spot,
} from "@/lib/spots"
import { getGenreForTag, getGenresForArticle } from "@/lib/gourmet"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () => [
  ...getAllArticles().map((a) => ({ slug: a.slug })),
  ...Object.keys(ARTICLE_REDIRECTS).map((slug) => ({ slug })),
]

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const slug = (await params).slug
  const article = getArticleBySlug(slug)
  if (!article) {
    const target = getRedirectTarget(slug)
    if (!target) return {}
    // Merged article: point search engines at the surviving one.
    return {
      title: target.title,
      alternates: { canonical: `/articles/${target.slug}/` },
      robots: { index: false, follow: true },
    }
  }
  const url = `/articles/${article.slug}/`
  return {
    title: article.seoTitle ?? `【池袋】${article.title}`,
    description: article.summary,
    keywords: [
      "池袋",
      "池袋 イベント",
      AREAS[article.area].name,
      ...article.tags,
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName,
      locale: "ja_JP",
      url,
      title: article.title,
      description: article.summary,
      publishedTime: getPublishedIso(article),
      modifiedTime: getModifiedIso(article),
      section: CATEGORIES[article.categories[0]].name,
      tags: article.tags,
      images: [
        article.image
          ? {
              url: article.image.src,
              width: article.image.width,
              height: article.image.height,
              alt: article.image.alt,
            }
          : defaultOgImage,
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
    },
  }
}

const restaurantJsonLd = (shop: ArticleShop, image?: string) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: shop.name,
  servesCuisine: shop.cuisine,
  address: {
    "@type": "PostalAddress",
    streetAddress: shop.address,
    addressLocality: "豊島区",
    addressRegion: "東京都",
    addressCountry: "JP",
  },
  ...(shop.latitude != null && shop.longitude != null
    ? {
        geo: {
          "@type": "GeoCoordinates",
          latitude: shop.latitude,
          longitude: shop.longitude,
        },
        hasMap: googleMapsUrl(shop.latitude, shop.longitude),
      }
    : {}),
  ...(shop.url ? { url: shop.url } : {}),
  ...(shop.budget ? { priceRange: shop.budget } : {}),
  ...(image ? { image } : {}),
})

const buildJsonLd = (article: Article, spot: Spot | undefined) => {
  const url = absoluteUrl(`/articles/${article.slug}/`)
  const news = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    datePublished: getPublishedIso(article),
    dateModified: getModifiedIso(article),
    mainEntityOfPage: url,
    url,
    inLanguage: "ja",
    keywords: article.tags.join(","),
    image: article.image
      ? {
          "@type": "ImageObject",
          url: absoluteUrl(article.image.src),
          width: article.image.width,
          height: article.image.height,
        }
      : {
          "@type": "ImageObject",
          url: absoluteUrl(defaultOgImage.url),
          width: defaultOgImage.width,
          height: defaultOgImage.height,
        },
    isAccessibleForFree: true,
    articleSection: CATEGORIES[article.categories[0]].name,
    author: {
      "@type": "Organization",
      name: `${siteName}編集部`,
      url: absoluteUrl("/about/"),
    },
    publisher: { "@id": absoluteUrl("/#organization") },
  }
  if (spot)
    Object.assign(news, {
      about: { "@type": "Place", name: spot.name },
    })
  const image = absoluteUrl(article.image?.src ?? defaultOgImage.url)
  const shop = article.shop
  if (shop) {
    Object.assign(news, { about: { "@type": "Restaurant", name: shop.name } })
    if (!article.event) return [news, restaurantJsonLd(shop, image)]
  }
  if (article.shops?.length && !article.event) {
    const list = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.shops.length,
      itemListElement: article.shops.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: restaurantJsonLd(s),
      })),
    }
    return [news, list]
  }
  if (!article.event) return [news]
  const e = article.event
  const parent = spot && getParentSpot(spot)
  // The spot's address stands in when the article has none: Google needs a
  // street address for Event rich results.
  const streetAddress = e.address ?? spot?.address
  const event = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    description: article.summary,
    startDate: e.startDate,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue,
      address: {
        "@type": "PostalAddress",
        ...(streetAddress ? { streetAddress } : {}),
        addressLocality: "豊島区",
        addressRegion: "東京都",
        addressCountry: "JP",
      },
      ...(e.latitude != null && e.longitude != null
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: e.latitude,
              longitude: e.longitude,
            },
            hasMap: googleMapsUrl(e.latitude, e.longitude),
          }
        : {}),
      ...(parent
        ? { containedInPlace: { "@type": "Place", name: parent.name } }
        : {}),
    },
    image: absoluteUrl(article.image?.src ?? defaultOgImage.url),
    ...(e.free
      ? {
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            price: 0,
            priceCurrency: "JPY",
            availability: "https://schema.org/InStock",
            url,
          },
        }
      : {}),
    // sources are listed official-first, so [0] is the official event page
    url: article.sources[0]?.url ?? url,
  }
  return [news, event]
}

const ShopBox = ({ shop, spot }: { shop: ArticleShop; spot?: Spot }) => (
  <aside className="event-box" aria-labelledby="shop-box-title">
    <h2 id="shop-box-title" className="event-box__title">
      店舗情報
    </h2>
    <dl>
      <dt>店名</dt>
      <dd>{shop.name}</dd>
      <dt>ジャンル</dt>
      <dd>{shop.cuisine}</dd>
      <dt>住所</dt>
      <dd>
        {spot ? (
          <Link href={`/spots/${spot.id}/`}>{shop.address}</Link>
        ) : (
          shop.address
        )}
      </dd>
      {shop.access && (
        <>
          <dt>アクセス</dt>
          <dd>{shop.access}</dd>
        </>
      )}
      {shop.hours && (
        <>
          <dt>営業時間</dt>
          <dd>{shop.hours}</dd>
        </>
      )}
      {shop.closed && (
        <>
          <dt>定休日</dt>
          <dd>{shop.closed}</dd>
        </>
      )}
      {shop.budget && (
        <>
          <dt>予算</dt>
          <dd>{shop.budget}</dd>
        </>
      )}
      {shop.openedAt && (
        <>
          <dt>開業日</dt>
          <dd>{formatLongDate(shop.openedAt)}</dd>
        </>
      )}
      {shop.url && (
        <>
          <dt>公式</dt>
          <dd>
            <a href={shop.url} target="_blank" rel="noopener noreferrer">
              店舗公式ページ
            </a>
          </dd>
        </>
      )}
    </dl>
    {shop.latitude != null && shop.longitude != null && (
      <PlaceMap
        latitude={shop.latitude}
        longitude={shop.longitude}
        name={shop.name}
      />
    )}
    <p className="notice">
      ※営業時間・定休日・料金は変更になる場合があります。来店前に公式情報をご確認ください。
    </p>
  </aside>
)

/** Compact facts for each shop of a guide article, linked to its spot. */
const ShopList = ({ shops }: { shops: ArticleShop[] }) => (
  <aside className="shop-list" aria-labelledby="shop-list-title">
    <h2 id="shop-list-title" className="event-box__title">
      掲載店舗一覧（{shops.length}店）
    </h2>
    <ol>
      {shops.map((shop) => {
        const shopSpot = getSpotForShop(shop)
        return (
          <li key={shop.name}>
            <p className="shop-list__name">
              {shopSpot ? (
                <Link href={`/spots/${shopSpot.id}/`}>{shop.name}</Link>
              ) : (
                shop.name
              )}
              <span className="shop-list__cuisine">{shop.cuisine}</span>
            </p>
            <dl>
              <dt>住所</dt>
              <dd>{shop.address}</dd>
              {shop.access && (
                <>
                  <dt>アクセス</dt>
                  <dd>{shop.access}</dd>
                </>
              )}
              {shop.hours && (
                <>
                  <dt>営業時間</dt>
                  <dd>{shop.hours}</dd>
                </>
              )}
              {shop.closed && (
                <>
                  <dt>定休日</dt>
                  <dd>{shop.closed}</dd>
                </>
              )}
              {shop.url && (
                <>
                  <dt>公式</dt>
                  <dd>
                    <a
                      href={shop.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      店舗公式ページ
                    </a>
                  </dd>
                </>
              )}
            </dl>
          </li>
        )
      })}
    </ol>
    <p className="notice">
      ※営業時間・定休日・料金は変更になる場合があります。来店前に公式情報をご確認ください。
    </p>
  </aside>
)

const RedirectStub = ({ target }: { target: Article }) => {
  const href = `/articles/${target.slug}/`
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${href}`} />
      <section className="article">
        <h1 className="article__title">記事を移動しました</h1>
        <p>
          この記事は「
          <Link href={href}>{target.title}</Link>
          」に統合しました。自動で移動しない場合はリンクから開いてください。
        </p>
      </section>
    </>
  )
}

const Page = async ({ params }: Props) => {
  const slug = (await params).slug
  const article = getArticleBySlug(slug)
  if (!article) {
    const target = getRedirectTarget(slug)
    if (target) return <RedirectStub target={target} />
    notFound()
  }
  const today = todayJst()
  const e = article.event
  const spots = getSpotsForArticle(article)
  const spot = getSpotForArticle(article)
  const trail = spot ? getSpotTrail(spot) : []
  const sameSpot = getSameSpotEvents(article, today, 6)
  const sameSpotSlugs = new Set(sameSpot.map((a) => a.slug))
  const related = getRelatedArticles(article, 12, today)
    .filter((a) => !sameSpotSlugs.has(a.slug))
    .slice(0, 6)
  const ended = e != null && getEventStatus(e, today) === "ended"

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(buildJsonLd(article, spot)),
        }}
      />
      <Breadcrumb
        items={[
          ...(trail.length > 0
            ? [
                { name: "スポット", href: "/spots/" },
                ...trail.map((s) => ({
                  name: s.shortName,
                  href: `/spots/${s.id}/`,
                })),
              ]
            : [
                {
                  name: AREAS[article.area].name,
                  href: `/areas/${article.area}/`,
                },
              ]),
          {
            name: e?.name ?? article.title,
            href: `/articles/${article.slug}/`,
          },
        ]}
      />
      <article className="article">
        <div className="article__tags">
          <StatusBadge article={article} today={today} />
          {article.categories.map((id) => (
            <Link
              key={id}
              href={`/categories/${id}/`}
              className="pill"
              style={{ background: CATEGORIES[id].color }}
            >
              {CATEGORIES[id].name}
            </Link>
          ))}
          <Link href={`/areas/${article.area}/`} className="pill pill--area">
            {AREAS[article.area].name}
          </Link>
          {getGenresForArticle(article).map((g) => (
            <Link
              key={g.id}
              href={`/gourmet/${g.id}/`}
              className="pill pill--genre"
            >
              池袋の{g.name}
            </Link>
          ))}
          {spots.map((s) => (
            <Link
              key={s.id}
              href={`/spots/${s.id}/`}
              className="pill pill--spot"
            >
              {s.shortName}
            </Link>
          ))}
        </div>
        <h1 className="article__title">{article.title}</h1>
        <p className="article__date">
          <time dateTime={getPublishedIso(article)}>
            {formatDotDate(article.publishedAt)} 公開
          </time>
          {getModifiedAt(article) !== article.publishedAt && (
            <>
              {" ／ "}
              <time dateTime={getModifiedIso(article)}>
                {formatDotDate(getModifiedAt(article))} 更新
              </time>
            </>
          )}
          {" ／ "}
          <span className="article__byline">
            文：<Link href="/about/">{siteName}編集部</Link>
          </span>
        </p>
        <Thumb article={article} large />
        {article.image && (
          <p className="thumb-credit">
            画像出典：
            <a
              href={article.image.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {article.image.sourceLabel}
            </a>
          </p>
        )}
        <p className="article__summary">{article.summary}</p>

        {ended && e && (
          <aside className="ended-notice" aria-label="開催終了のお知らせ">
            <p>
              このイベントは{formatLongDate(e.endDate ?? e.startDate)}
              に終了しました。開催中・開催予定のイベントはこちら：
            </p>
            <ul>
              {spot && (
                <li>
                  <Link href={`/spots/${spot.id}/`}>
                    {spot.shortName}の{spot.topic}
                  </Link>
                </li>
              )}
              <li>
                <Link href={`/categories/${article.categories[0]}/`}>
                  池袋の{CATEGORIES[article.categories[0]].name}
                </Link>
              </li>
              <li>
                <Link href="/events/">開催中・開催予定の池袋イベント</Link>
              </li>
            </ul>
          </aside>
        )}

        {e && (
          <aside className="event-box" aria-labelledby="event-box-title">
            <h2 id="event-box-title" className="event-box__title">
              イベント情報
            </h2>
            <dl>
              <dt>会場</dt>
              <dd>
                <Link
                  href={spot ? `/spots/${spot.id}/` : `/areas/${article.area}/`}
                >
                  {e.venue}
                </Link>
              </dd>
              <dt>期間</dt>
              <dd>
                {formatLongDate(e.startDate)}
                {e.endDate &&
                  e.endDate !== e.startDate &&
                  `〜${formatLongDate(e.endDate)}`}
                {!e.endDate && "〜"}
              </dd>
              {e.hours && (
                <>
                  <dt>時間</dt>
                  <dd>{e.hours}</dd>
                </>
              )}
              {e.address && (
                <>
                  <dt>住所</dt>
                  <dd>{e.address}</dd>
                </>
              )}
              <dt>料金</dt>
              <dd>{e.price}</dd>
              <dt>予約</dt>
              <dd>
                {typeof e.reservation === "string"
                  ? e.reservation
                  : e.reservation
                    ? "チケット・予約が必要"
                    : "不要"}
              </dd>
            </dl>
            {e.latitude != null && e.longitude != null && (
              <PlaceMap
                latitude={e.latitude}
                longitude={e.longitude}
                name={e.venue}
              />
            )}
            <p className="event-box__links">
              <Link href="/events/today/">
                → 今日開催の池袋イベント一覧を見る
              </Link>
              {spot && (
                <Link href={`/spots/${spot.id}/`}>
                  → {spot.shortName}の{spot.topic}一覧を見る
                </Link>
              )}
              <Link href={`/areas/${article.area}/`}>
                → {AREAS[article.area].name}のイベント特集を見る
              </Link>
            </p>
          </aside>
        )}

        {article.shop && <ShopBox shop={article.shop} spot={spot} />}

        {article.shops && article.shops.length > 0 && (
          <ShopList shops={article.shops} />
        )}

        <Markdown
          source={article.content}
          transform={linkSpotMentions}
          insert={<InArticleAd />}
        />

        <ShareButtons
          url={absoluteUrl(`/articles/${article.slug}/`)}
          title={`${article.title}｜${siteName}`}
          slug={article.slug}
        />

        <InArticleAd />

        <nav className="next-action" aria-labelledby="next-action-title">
          <p className="kicker">Next Action</p>
          <h2 id="next-action-title" className="next-action__title">
            次に行く場所を探す
          </h2>
          <ul>
            <li>
              <Link href="/events/today/">今日行ける池袋イベント</Link>
            </li>
            <li>
              <Link href="/events/this-weekend/">今週末の池袋イベント</Link>
            </li>
            <li>
              <Link href={`/categories/${article.categories[0]}/`}>
                {CATEGORIES[article.categories[0]].name}の記事をもっと見る
              </Link>
            </li>
            {trail
              .slice()
              .reverse()
              .map((s) => (
                <li key={s.id}>
                  <Link href={`/spots/${s.id}/`}>
                    {s.shortName}の{s.topic}をもっと見る
                  </Link>
                </li>
              ))}
            {getGenresForArticle(article).map((g) => (
              <li key={g.id}>
                <Link href={`/gourmet/${g.id}/`}>池袋の{g.name}情報</Link>
              </li>
            ))}
            <li>
              <Link href={`/areas/${article.area}/`}>
                {AREAS[article.area].name}のイベント
              </Link>
            </li>
          </ul>
        </nav>

        <section className="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">公式URL・参考URL</h2>
          <ul>
            {article.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="notice">
            ※掲載内容は記事公開時点の情報です。日程・内容・料金は変更になる場合があります。お出かけ前に必ず公式情報をご確認ください。
          </p>
        </section>

        <p className="article__author">執筆: {siteName}編集部</p>

        {article.tags.length > 0 && (
          <section
            className="article__keywords"
            aria-labelledby="keywords-title"
          >
            <p id="keywords-title" className="kicker">
              Tag
            </p>
            <div className="keyword-list">
              {article.tags.map((t) => {
                const tagSpot = getSpotForTag(t)
                const tagGenre = getGenreForTag(t)
                return (
                  <Link
                    key={t}
                    href={
                      tagSpot
                        ? `/spots/${tagSpot.id}/`
                        : tagGenre
                          ? `/gourmet/${tagGenre.id}/`
                          : `/articles/?q=${encodeURIComponent(t)}`
                    }
                    className="keyword-list__item"
                  >
                    {t}
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </article>

      {spot && sameSpot.length > 0 && (
        <Section
          id="same-spot"
          kicker="Same Spot"
          title={`${spot.shortName}で開催中・開催予定のイベント`}
        >
          <ArticleGrid articles={sameSpot} today={today} />
          <p className="section-more">
            <Link href={`/spots/${spot.id}/`}>
              → {spot.name}の{spot.topic}をすべて見る
            </Link>
          </p>
        </Section>
      )}

      <Section id="related" kicker="Related" title="類似記事">
        <ArticleGrid articles={related} today={today} />
      </Section>
    </>
  )
}

export default Page
