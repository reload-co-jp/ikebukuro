import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { SpotChips } from "@/components/spot-chips"
import {
  CATEGORIES,
  getArticlesByCategory,
  getCategoryIds,
  isCategoryId,
} from "@/lib/articles"
import { currentFirst, getEventStatus, isEventArticle } from "@/lib/articles"
import { formatMonth, monthOf, todayJst } from "@/lib/date"
import { pageMetadata } from "@/lib/seo"
import { getGourmetGenres } from "@/lib/gourmet"
import { getSpotArticles, getSpots } from "@/lib/spots"
import { getTopicsForCategory, topicPath } from "@/lib/topics"

type Props = { params: Promise<{ category: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getCategoryIds().map((category) => ({ category }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { category } = await params
  if (!isCategoryId(category)) return {}
  const today = todayJst()
  const { seoTitle, lead } = CATEGORIES[category]
  const current = countCurrent(category, today)
  return pageMetadata({
    title: `${seoTitle}【${formatMonth(monthOf(today))}最新】開催中・開催予定`,
    description: `${lead}開催中・開催予定は${current}件。`,
    path: `/categories/${category}/`,
  })
}

const countCurrent = (
  category: Parameters<typeof getArticlesByCategory>[0],
  today: string
) =>
  getArticlesByCategory(category)
    .filter(isEventArticle)
    .filter((a) => getEventStatus(a.event, today) !== "ended").length

/** Published spots with articles in the category, most articles first. */
const spotsFor = (category: Parameters<typeof getArticlesByCategory>[0]) =>
  getSpots()
    .map((s) => ({
      spot: s,
      n: getSpotArticles(s).filter((a) => a.categories.includes(category))
        .length,
    }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 10)
    .map((x) => x.spot)

const Page = async ({ params }: Props) => {
  const { category } = await params
  if (!isCategoryId(category)) notFound()
  const { name, seoTitle, lead } = CATEGORIES[category]
  const today = todayJst()
  const topics = getTopicsForCategory(category)
  return (
    <>
      <Breadcrumb items={[{ name, href: `/categories/${category}/` }]} />
      <PageHeader
        kicker="Category"
        title={`${seoTitle}【${formatMonth(monthOf(today))}最新】`}
        lead={`${lead}開催中・開催予定は${countCurrent(category, today)}件です。`}
      />
      {category === "gourmet" && (
        <nav className="chips chips--spots" aria-label="ジャンルから探す">
          <span className="chips__label">ジャンルから探す</span>
          {getGourmetGenres().map((g) => (
            <Link key={g.id} href={`/gourmet/${g.id}/`} className="chip">
              池袋の{g.name}
            </Link>
          ))}
        </nav>
      )}
      {topics.length > 0 && (
        <nav className="chips chips--spots" aria-label="テーマ・作品から探す">
          <span className="chips__label">テーマ・作品から探す</span>
          {topics.map((t) => (
            <Link key={t.id} href={topicPath(t)} className="chip">
              池袋の{t.name}
            </Link>
          ))}
        </nav>
      )}
      <SpotChips
        spots={spotsFor(category)}
        label={`${name}が多いスポット`}
        suffix=""
      />
      <ArticleGrid
        articles={currentFirst(getArticlesByCategory(category), today)}
        today={today}
        headingLevel={2}
      />
    </>
  )
}

export default Page
