import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader, Section } from "@/components/page-header"
import { SpotChips } from "@/components/spot-chips"
import { CATEGORIES } from "@/lib/articles"
import { formatMonth, monthOf, todayJst } from "@/lib/date"
import {
  getGenreArticles,
  getGenreCurrentEvents,
  getGourmetGenreById,
  getGourmetGenres,
  type GourmetGenre,
} from "@/lib/gourmet"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"
import { getSpots, spotMatches } from "@/lib/spots"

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
  const names = articles
    .slice(0, 3)
    .map((a) => a.event?.name ?? a.tags[0])
    .join("、")
  return pageMetadata({
    title: titleOf(genre, today),
    description: `${genre.description}掲載${articles.length}件。${names ? `${names}など。` : ""}`,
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
  const spots = getSpots().filter((s) =>
    articles.some((a) => spotMatches(s, a))
  )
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
        lead={`${genre.description}開催中・開催予定のイベントは${current.length}件です。`}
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
      <Section
        id="genre-news"
        kicker="News"
        title={`池袋の${genre.name} 新店・ニュース`}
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
