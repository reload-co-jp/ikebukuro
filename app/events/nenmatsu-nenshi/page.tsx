import Link from "next/link"
import { ArticleGrid } from "@/components/article-card"
import { Breadcrumb } from "@/components/breadcrumb"
import { EventTimeline } from "@/components/event-timeline"
import { PageHeader, Section } from "@/components/page-header"
import { getEventMonths, getNewYearEvents } from "@/lib/articles"
import { formatLongDate, formatShortDate, todayJst } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"

const PATH = "/events/nenmatsu-nenshi/"

const seasonLabel = (newYear: number) => `${newYear - 1}-${newYear}`

// Evaluated at build time; the site is rebuilt daily so the season stays fresh.
export const generateMetadata = () => {
  const { season, specials, all } = getNewYearEvents(todayJst())
  const names = specials
    .slice(0, 3)
    .map((a) => a.event.name)
    .join("、")
  return pageMetadata({
    title: `池袋の年末年始おすすめイベント【${seasonLabel(season.newYear)}】初売り・正月イベント・冬休みのお出かけ`,
    description: `${formatShortDate(season.start)}〜${formatShortDate(season.end)}に池袋で楽しめるイベント${all.length}件を掲載。${names ? `${names}など` : ""}年末年始限定のイベントから、三が日も開催中のコラボカフェ・展示、年内で終わるイベントまで、会期順にまとめました。`,
    path: PATH,
  })
}

const Page = () => {
  const today = todayJst()
  const { season, specials, yearEnd, sanganichi, january, all } =
    getNewYearEvents(today)
  const title = `池袋の年末年始おすすめイベント【${seasonLabel(season.newYear)}】`
  const january1 = `${season.newYear}-01`
  const period = `${formatShortDate(season.start)}〜${formatShortDate(season.end)}`

  return (
    <>
      {all.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(
              eventItemListJsonLd({ name: title, path: PATH, events: all })
            ),
          }}
        />
      )}
      <Breadcrumb
        items={[
          { name: "イベント", href: "/events/" },
          { name: "年末年始のイベント", href: PATH },
        ]}
      />
      <PageHeader
        kicker="New Year Holidays"
        title={title}
        lead={`年末年始（${period}）に池袋で楽しめるイベントをまとめました。初売りや正月イベントなど年末年始ならではのおすすめから、三が日も開催中のコラボカフェ・展示、年内で終わるイベント、年明けに始まるイベントまで。${formatLongDate(today)}時点で${all.length}件を掲載しています。`}
      />

      <nav aria-label="このページの内容" className="chips chips--spots">
        <span className="chips__label">目次</span>
        {specials.length > 0 && (
          <a href="#specials" className="chip">
            年末年始限定（{specials.length}件）
          </a>
        )}
        {yearEnd.length > 0 && (
          <a href="#year-end" className="chip">
            年内で終了（{yearEnd.length}件）
          </a>
        )}
        {sanganichi.length > 0 && (
          <a href="#sanganichi" className="chip">
            三が日も開催（{sanganichi.length}件）
          </a>
        )}
        {january.length > 0 && (
          <a href="#january" className="chip">
            年明けにスタート（{january.length}件）
          </a>
        )}
      </nav>

      <p className="notice">
        年末年始は施設やお店の営業時間が変わったり、休業日があったりします。お出かけ前に各記事の出典（公式サイト）で最新情報を確認してください。
      </p>

      <Section
        id="specials"
        kicker="Pick Up"
        title="年末年始限定のおすすめイベント"
      >
        <ArticleGrid
          articles={specials}
          today={today}
          headingLevel={3}
          empty="年末年始限定のイベント情報はまだありません。"
        />
      </Section>

      {yearEnd.length > 0 && (
        <Section
          id="year-end"
          kicker="Year End"
          title="年内で終わるイベント（終了が近い順）"
        >
          <EventTimeline events={yearEnd} today={today} />
        </Section>
      )}

      <Section
        id="sanganichi"
        kicker="Sanganichi"
        title={`三が日（1/1〜1/3）も開催中のイベント`}
      >
        <EventTimeline
          events={sanganichi}
          today={today}
          empty="三が日に開催されるイベント情報はまだありません。"
        />
      </Section>

      {january.length > 0 && (
        <Section
          id="january"
          kicker="January"
          title={`年明けに始まるイベント（〜${formatShortDate(season.end)}）`}
        >
          <EventTimeline events={january} today={today} />
        </Section>
      )}

      <nav aria-label="ほかの探し方" className="chips chips--spots">
        <span className="chips__label">ほかの探し方</span>
        <Link href="/events/this-weekend/" className="chip">
          今週末のイベント
        </Link>
        <Link href="/events/free/" className="chip">
          無料イベント
        </Link>
        {getEventMonths(today).includes(january1) && (
          <Link href={`/events/month/${january1}/`} className="chip">
            {season.newYear}年1月のイベント
          </Link>
        )}
        <Link href="/categories/family/" className="chip">
          親子で楽しむ
        </Link>
        <Link href="/events/" className="chip">
          イベント一覧
        </Link>
      </nav>
    </>
  )
}

export default Page
