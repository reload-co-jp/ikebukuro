import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader, Section } from "@/components/page-header"
import { restaurantJsonLd, ShopList } from "@/components/shop-list"
import { SpotChips } from "@/components/spot-chips"
import { CATEGORIES } from "@/lib/articles"
import { formatMonth, monthOf, todayJst } from "@/lib/date"
import {
  getGenreArticles,
  getGenreCurrentEvents,
  getGenreShops,
  getGourmetGenreById,
  getGourmetGenres,
  type GourmetGenre,
} from "@/lib/gourmet"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"
import { getSpots, isShopSpot, spotMatches } from "@/lib/spots"

type Props = { params: Promise<{ genre: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getGourmetGenres().map((g) => ({ genre: g.id }))

const titleOf = (genre: GourmetGenre, today: string) =>
  `池袋の${genre.name} ${genre.topic}情報【${formatMonth(monthOf(today))}最新】`

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const genre = getGourmetGenreById((await params).genre)
  if (!genre) return {}
  const today = todayJst()
  const articles = getGenreArticles(genre)
  const shops = getGenreShops(genre)
  const names = (
    shops.length > 0
      ? shops.map((s) => s.name)
      : articles.map((a) => a.event?.name ?? a.tags[0])
  )
    .slice(0, 3)
    .join("、")
  const count =
    shops.length > 0 ? `掲載${shops.length}店` : `掲載${articles.length}件`
  return pageMetadata({
    title: titleOf(genre, today),
    description: `${genre.description}${count}。${names ? `${names}など。` : ""}`,
    path: `/gourmet/${genre.id}/`,
  })
}

const Page = async ({ params }: Props) => {
  const genre = getGourmetGenreById((await params).genre)
  if (!genre) notFound()
  const today = todayJst()
  const path = `/gourmet/${genre.id}/`
  const articles = getGenreArticles(genre)
  const current = getGenreCurrentEvents(genre, today)
  const currentSlugs = new Set(current.map((a) => a.slug))
  const others = articles.filter((a) => !currentSlugs.has(a.slug))
  const shops = getGenreShops(genre)
  // The shop list already links each shop, so show only venues beside it.
  const spots = getSpots().filter(
    (s) =>
      (shops.length === 0 || !isShopSpot(s)) &&
      articles.some((a) => spotMatches(s, a))
  )
  // Some shops are in 大塚, 巣鴨 or 雑司が谷, so say so rather than call it all 池袋.
  const nearbyNote = shops.some((s) => !s.address.includes("池袋"))
    ? "池袋周辺の豊島区内の店も含みます。"
    : ""
  const siblings = getGourmetGenres().filter((g) => g.id !== genre.id)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            eventItemListJsonLd({
              name: `池袋の${genre.name} ${genre.topic}`,
              path,
              events: articles,
            })
          ),
        }}
      />
      {shops.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `池袋の${genre.name} 店舗一覧`,
              numberOfItems: shops.length,
              itemListElement: shops.map((s, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: restaurantJsonLd(s),
              })),
            }),
          }}
        />
      )}
      <Breadcrumb
        items={[
          { name: CATEGORIES.gourmet.name, href: "/categories/gourmet/" },
          { name: "ジャンル別", href: "/gourmet/" },
          { name: genre.name, href: path },
        ]}
      />
      <PageHeader
        kicker="Gourmet"
        title={titleOf(genre, today)}
        lead={`${genre.description}${shops.length > 0 ? `掲載店舗は${shops.length}店、` : ""}開催中・開催予定のイベントは${current.length}件です。${nearbyNote}`}
      />
      <SpotChips spots={spots} label="お店・会場があるスポット" suffix="" />
      {current.length > 0 && (
        <Section
          id="genre-current"
          kicker="Now & Next"
          title={`開催中・開催予定の${genre.name}イベント`}
        >
          <ArticleGrid articles={current} today={today} headingLevel={3} />
        </Section>
      )}
      {shops.length > 0 && (
        <ShopList shops={shops} title={`池袋の${genre.name} 店舗一覧`} />
      )}
      <Section
        id="genre-news"
        kicker="News"
        title={`池袋の${genre.name} 新店・ガイド・ニュース`}
      >
        <ArticleGrid
          articles={others}
          today={today}
          headingLevel={3}
          empty={`${genre.name}の新店・ニュースはまだありません。`}
        />
      </Section>
      <nav className="chips" aria-label="ほかのグルメジャンル">
        {siblings.map((g) => (
          <Link key={g.id} href={`/gourmet/${g.id}/`} className="chip">
            池袋の{g.name}
          </Link>
        ))}
        <Link href="/categories/gourmet/" className="chip">
          池袋のグルメイベント
        </Link>
      </nav>
    </>
  )
}

export default Page
