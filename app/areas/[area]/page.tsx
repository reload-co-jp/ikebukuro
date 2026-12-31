import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { LinkChips } from "@/components/link-chips"
import { PageHeader } from "@/components/page-header"
import { SpotChips } from "@/components/spot-chips"
import {
  AREAS,
  currentFirst,
  getAreaIds,
  getArticlesByArea,
  isAreaId,
} from "@/lib/articles"
import { formatMonth, monthOf, todayJst } from "@/lib/date"
import { genreLink, getGenresForArea } from "@/lib/links"
import { pageMetadata } from "@/lib/seo"
import { getSpotsByArea, isShopSpot } from "@/lib/spots"

type Props = { params: Promise<{ area: string }> }

export const dynamicParams = false

export const generateStaticParams = () => getAreaIds().map((area) => ({ area }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area } = await params
  if (!isAreaId(area)) return {}
  return pageMetadata({
    title: `${AREAS[area].name}エリアのイベント・新店情報【${formatMonth(monthOf(todayJst()))}最新】`,
    description: `${AREAS[area].description}開催中・開催予定のイベントや新店情報をまとめています。`,
    path: `/areas/${area}/`,
  })
}

const Page = async ({ params }: Props) => {
  const { area } = await params
  if (!isAreaId(area)) notFound()
  return (
    <>
      <Breadcrumb
        items={[
          { name: "エリア", href: "/areas/" },
          { name: AREAS[area].name, href: `/areas/${area}/` },
        ]}
      />
      <PageHeader
        kicker="Area"
        title={`${AREAS[area].name}エリアのイベント・新店情報【${formatMonth(monthOf(todayJst()))}最新】`}
        lead={AREAS[area].description}
      />
      <SpotChips
        spots={getSpotsByArea(area).filter((s) => !isShopSpot(s))}
        label={`${AREAS[area].name}のスポット`}
      />
      <SpotChips
        spots={getSpotsByArea(area).filter(isShopSpot)}
        label={`${AREAS[area].name}の飲食店`}
        suffix=""
      />
      <ArticleGrid
        articles={currentFirst(getArticlesByArea(area), todayJst())}
        today={todayJst()}
        headingLevel={2}
      />
      <LinkChips
        links={getGenresForArea(area).slice(0, 10).map(genreLink)}
        label="グルメをジャンルから探す"
      />
      <LinkChips
        links={[
          ...getAreaIds()
            .filter((id) => id !== area)
            .map((id) => ({ href: `/areas/${id}/`, label: AREAS[id].name })),
          { href: "/areas/", label: "エリア一覧" },
        ]}
        label="ほかのエリア"
      />
    </>
  )
}

export default Page
