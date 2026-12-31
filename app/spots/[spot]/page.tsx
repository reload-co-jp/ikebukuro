import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/article-card"
import { EventTimeline } from "@/components/event-timeline"
import { Breadcrumb } from "@/components/breadcrumb"
import { LinkChips } from "@/components/link-chips"
import { PageHeader, Section } from "@/components/page-header"
import { googleMapsUrl, PlaceMap } from "@/components/place-map"
import {
  AREAS,
  CATEGORIES,
  getOngoingEvents,
  getUpcomingEvents,
  isEventArticle,
  type CategoryId,
} from "@/lib/articles"
import { formatLongDate, formatMonth, monthOf, todayJst } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import {
  genreLink,
  getGenresForSpot,
  getTopicsForSpot,
  topicLink,
} from "@/lib/links"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"
import { absoluteUrl, siteName } from "@/lib/site"
import { SPOT_INFO, SPOT_INFO_CHECKED_AT } from "@/lib/spot-info"
import {
  getChildSpots,
  getNearbySpots,
  getParentSpot,
  getSpotArticles,
  getSpotById,
  getSpotTrail,
  getSpotCurrentEvents,
  getSpotFacts,
  getSpotInfo,
  getSpots,
  isShopSpot,
  type Spot,
} from "@/lib/spots"

type Props = { params: Promise<{ spot: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getSpots().map((s) => ({ spot: s.id }))

const titleOf = (spot: Spot, today: string) =>
  `${spot.name}の${spot.topic}情報【${formatMonth(monthOf(today))}最新】`

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const spot = getSpotById((await params).spot)
  if (!spot) return {}
  const today = todayJst()
  const current = getSpotCurrentEvents(spot, today)
  const names = current
    .slice(0, 3)
    .map((a) => a.event.name)
    .join("、")
  const { hours } = getSpotInfo(spot)
  return pageMetadata({
    title: titleOf(spot, today),
    description:
      current.length > 0
        ? `${spot.name}で開催中・開催予定の${spot.topic}${current.length}件をまとめました。${names ? `${names}など。` : ""}会期・料金・予約の有無を公式情報をもとに掲載しています。`
        : `${spot.description}${hours ? `営業時間は${hours}。` : ""}${spot.address ? `所在地は${spot.address}。` : ""}関連記事と周辺のイベント情報をまとめています。`,
    path: `/spots/${spot.id}/`,
  })
}

const Page = async ({ params }: Props) => {
  const spot = getSpotById((await params).spot)
  if (!spot) notFound()
  const today = todayJst()
  const path = `/spots/${spot.id}/`
  const current = getSpotCurrentEvents(spot, today)
  const currentSlugs = new Set(current.map((a) => a.slug))
  const others = getSpotArticles(spot).filter((a) => !currentSlugs.has(a.slug))
  // Past events read best as a compact record of what was held here (e.g.
  // which 物産展 come round each year); other articles keep their cards.
  const pastEvents = others
    .filter(isEventArticle)
    .sort(
      (a, b) =>
        b.event.startDate.localeCompare(a.event.startDate) || b.id - a.id
    )
  const otherNews = others.filter((a) => !isEventArticle(a))
  const parent = getParentSpot(spot)
  const children = getChildSpots(spot)
  const nearby = getNearbySpots(spot)
  // Genres held here, most frequent first, for links to category pages.
  const genreCount = new Map<CategoryId, number>()
  for (const a of getSpotArticles(spot))
    for (const c of a.categories)
      genreCount.set(c, (genreCount.get(c) ?? 0) + 1)
  const genres = [...genreCount].sort((a, b) => b[1] - a[1]).map(([c]) => c)
  const articles = getSpotArticles(spot)
  const facts = getSpotFacts(spot)
  const shop = facts.shop
  const info = getSpotInfo(spot)
  const hasMap = facts.latitude != null && facts.longitude != null
  // With nothing on now, show what is on nearby so the page stays useful.
  const areaEvents =
    current.length > 0
      ? []
      : [...getOngoingEvents(today), ...getUpcomingEvents(today)]
          .filter((a) => a.area === spot.area)
          .slice(0, 6)
  const place = {
    "@context": "https://schema.org",
    "@type": shop ? "Restaurant" : "Place",
    name: spot.name,
    description: spot.description,
    url: absoluteUrl(path),
    ...(info.url ? { sameAs: info.url } : {}),
    ...(shop
      ? {
          servesCuisine: shop.cuisine,
          ...(shop.budget ? { priceRange: shop.budget } : {}),
        }
      : {}),
    ...(hasMap
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: facts.latitude,
            longitude: facts.longitude,
          },
          hasMap: googleMapsUrl(facts.latitude!, facts.longitude!),
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      ...(spot.address ? { streetAddress: spot.address } : {}),
      addressLocality: "豊島区",
      addressRegion: "東京都",
      addressCountry: "JP",
    },
    ...(parent
      ? {
          containedInPlace: {
            "@type": "Place",
            name: parent.name,
            url: absoluteUrl(`/spots/${parent.id}/`),
          },
        }
      : {}),
    ...(children.length > 0
      ? {
          containsPlace: children.map((c) => ({
            "@type": "Place",
            name: c.name,
            url: absoluteUrl(`/spots/${c.id}/`),
          })),
        }
      : {}),
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            place,
            eventItemListJsonLd({
              name: `${spot.name}の${spot.topic}`,
              path,
              events: current,
            }),
          ]),
        }}
      />
      <Breadcrumb
        items={[
          { name: "スポット", href: "/spots/" },
          ...getSpotTrail(spot).map((s) => ({
            name: s.id === spot.id ? s.name : s.shortName,
            href: `/spots/${s.id}/`,
          })),
        ]}
      />
      <PageHeader
        kicker="Spot"
        title={titleOf(spot, today)}
        lead={
          current.length > 0 || !shop
            ? `${spot.description}開催中・開催予定の${spot.topic}は${current.length}件です。`
            : spot.description
        }
      />
      {info.notice && (
        <p className="spot-alert" role="note">
          <strong>お知らせ：</strong>
          {info.notice}
        </p>
      )}
      <dl className="spot-info">
        <dt>エリア</dt>
        <dd>
          <Link href={`/areas/${spot.area}/`}>{AREAS[spot.area].name}</Link>
        </dd>
        {parent && (
          <>
            <dt>施設</dt>
            <dd>
              <Link href={`/spots/${parent.id}/`}>{parent.name}</Link>
            </dd>
          </>
        )}
        {(spot.address ?? shop?.address) && (
          <>
            <dt>所在地</dt>
            <dd>{spot.address ?? shop?.address}</dd>
          </>
        )}
        {info.access && (
          <>
            <dt>アクセス</dt>
            <dd>{info.access}</dd>
          </>
        )}
        {info.hours && (
          <>
            <dt>営業時間</dt>
            <dd>{info.hours}</dd>
          </>
        )}
        {info.closed && (
          <>
            <dt>定休日</dt>
            <dd>{info.closed}</dd>
          </>
        )}
        {info.price && (
          <>
            <dt>料金</dt>
            <dd>{info.price}</dd>
          </>
        )}
        {shop?.budget && (
          <>
            <dt>予算</dt>
            <dd>{shop.budget}</dd>
          </>
        )}
        {info.url && (
          <>
            <dt>公式</dt>
            <dd>
              <a href={info.url} target="_blank" rel="noopener noreferrer">
                公式ページ
              </a>
            </dd>
          </>
        )}
      </dl>
      {(SPOT_INFO[spot.id] || shop) && (
        <p className="notice">
          {SPOT_INFO[spot.id]
            ? `※営業時間などは${formatLongDate(SPOT_INFO_CHECKED_AT)}に確認した情報です。年末年始や催しにより変わるため、お出かけ前に公式情報をご確認ください。`
            : "※営業時間などは掲載記事の公開時点の情報です。来店前に公式情報をご確認ください。"}
        </p>
      )}
      {hasMap && (
        <PlaceMap
          latitude={facts.latitude!}
          longitude={facts.longitude!}
          name={spot.name}
        />
      )}
      <Section
        id="spot-about"
        kicker="About"
        title={`${spot.shortName}について`}
      >
        <div className="prose">
          <p>{spot.description}</p>
          <p>
            {spot.name}は、{AREAS[spot.area].name}エリアにある
            {parent ? `${parent.name}内の` : ""}スポット。
            {(spot.address ?? shop?.address) &&
              `所在地は${spot.address ?? shop?.address}。`}
            {info.hours && `営業時間は${info.hours}。`}
            {info.closed && `定休日：${info.closed}。`}
            {info.access && `アクセス：${info.access}。`}
          </p>
          <p>
            {siteName}では{spot.shortName}に関する記事を{articles.length}
            件掲載しています。最新の記事は「
            <Link href={`/articles/${articles[0].slug}/`}>
              {articles[0].title}
            </Link>
            」です。
          </p>
          {children.length > 0 && (
            <p>
              施設内には
              {children.slice(0, 8).map((c, i) => (
                <span key={c.id}>
                  {i > 0 && "、"}
                  <Link href={`/spots/${c.id}/`}>{c.shortName}</Link>
                </span>
              ))}
              などがあります。
            </p>
          )}
          {nearby.length > 0 && (
            <p>
              同じ{AREAS[spot.area].name}エリアには
              {nearby.slice(0, 4).map((s, i) => (
                <span key={s.id}>
                  {i > 0 && "、"}
                  <Link href={`/spots/${s.id}/`}>{s.shortName}</Link>
                </span>
              ))}
              などもあります。
            </p>
          )}
        </div>
      </Section>
      {children.length > 0 && (
        <nav className="chips" aria-label={`${spot.shortName}の施設`}>
          {children.map((s) => (
            <Link key={s.id} href={`/spots/${s.id}/`} className="chip">
              {s.shortName}
              {!isShopSpot(s) && `の${s.topic}`}
            </Link>
          ))}
        </nav>
      )}
      {(current.length > 0 || !shop) && (
        <Section
          id="spot-current"
          kicker="Now & Next"
          title={`${spot.shortName}で開催中・開催予定の${spot.topic}`}
        >
          <ArticleGrid
            articles={current}
            today={today}
            empty={`${spot.shortName}で開催中・開催予定のイベント情報は現在ありません。`}
            headingLevel={3}
          />
        </Section>
      )}
      {shop && others.length > 0 && (
        <Section
          id="spot-archive"
          kicker="Archive"
          title={`${spot.shortName}の掲載記事`}
        >
          <ArticleGrid articles={others} today={today} headingLevel={3} />
        </Section>
      )}
      {!shop && pastEvents.length > 0 && (
        <Section
          id="spot-archive"
          kicker="Archive"
          title={`${spot.shortName}で過去に開催された${spot.topic}`}
        >
          <EventTimeline events={pastEvents} today={today} />
        </Section>
      )}
      {!shop && otherNews.length > 0 && (
        <Section
          id="spot-news"
          kicker="News"
          title={`${spot.shortName}の店舗・ニュース`}
        >
          <ArticleGrid articles={otherNews} today={today} headingLevel={3} />
        </Section>
      )}
      {areaEvents.length > 0 && (
        <Section
          id="spot-area-events"
          kicker="Nearby"
          title={`${AREAS[spot.area].name}で開催中・開催予定のイベント`}
        >
          <ArticleGrid articles={areaEvents} today={today} headingLevel={3} />
        </Section>
      )}
      <LinkChips
        links={[
          ...getGenresForSpot(spot).slice(0, 6).map(genreLink),
          ...getTopicsForSpot(spot).slice(0, 8).map(topicLink),
        ]}
        label={shop ? "同じジャンルのお店を探す" : "テーマ・作品から探す"}
      />
      {genres.length > 0 && (
        <nav className="chips" aria-label="ジャンルから探す">
          {genres.map((c) => (
            <Link key={c} href={`/categories/${c}/`} className="chip">
              池袋の{CATEGORIES[c].name}
            </Link>
          ))}
          <Link href={`/areas/${spot.area}/`} className="chip">
            {AREAS[spot.area].name}のイベント
          </Link>
        </nav>
      )}
      {nearby.length > 0 && (
        <nav className="chips" aria-label="同じエリアのスポット">
          {nearby.map((s) => (
            <Link key={s.id} href={`/spots/${s.id}/`} className="chip">
              {s.shortName}
              {!isShopSpot(s) && "のイベント"}
            </Link>
          ))}
          <Link href="/spots/" className="chip">
            スポット一覧
          </Link>
        </nav>
      )}
    </>
  )
}

export default Page
