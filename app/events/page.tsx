import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"
import { EventTimeline } from "@/components/event-timeline"
import { PageHeader, Section } from "@/components/page-header"
import {
  CATEGORIES,
  getCurrentEventCountsByCategory,
  getEventMonths,
  getEventsInMonth,
  getEventsWithin,
  getOngoingEvents,
  getUpcomingEvents,
  getWeekendEvents,
} from "@/lib/articles"
import { formatLongDate, formatMonth, monthOf, todayJst } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"
import {
  getEventThemes,
  getTopicCurrentEvents,
  getWorks,
  topicPath,
} from "@/lib/topics"
import { getSpotById, getSpotCurrentEvents, getSpots } from "@/lib/spots"

// Evaluated at build time; the site is rebuilt daily so the month stays fresh.
export const generateMetadata = () => {
  const today = todayJst()
  const count = getOngoingEvents(today).length + getUpcomingEvents(today).length
  return pageMetadata({
    title: `池袋のイベント情報一覧【${formatMonth(monthOf(today))}】開催中・開催予定のイベント`,
    description: `池袋で開催中・開催予定のイベント${count}件を日付順に掲載。サンシャインシティ、東武・西武の催事や物産展、池袋PARCOのPOP UP、アニメ・マンガのコラボカフェや展示、池袋西口公園のフェスまで、会期・会場・ジャンルから探せます。毎日更新。`,
    path: "/events/",
  })
}

/** Department stores whose 催事 (fairs) people search for by name. */
const FAIR_SPOT_IDS = ["tobu-ikebukuro", "seibu-ikebukuro"]

const Page = () => {
  const today = todayJst()
  const ongoing = getOngoingEvents(today)
  const upcoming = getUpcomingEvents(today)
  const months = getEventMonths(today)
  const thisMonth = monthOf(today)

  const periods = [
    {
      href: "/events/today/",
      label: "今日開催中",
      count: ongoing.length,
    },
    {
      href: "/events/this-weekend/",
      label: "今週末",
      count: getWeekendEvents(today).length,
    },
    {
      href: "/events/this-week/",
      label: "1週間以内",
      count: getEventsWithin(today, 7).length,
    },
    ...(months.includes(thisMonth)
      ? [
          {
            href: `/events/month/${thisMonth}/`,
            label: `${Number(thisMonth.slice(5))}月`,
            count: getEventsInMonth(thisMonth).length,
          },
        ]
      : []),
    { href: "/events/free/", label: "無料", count: undefined },
    { href: "/events/nenmatsu-nenshi/", label: "年末年始", count: undefined },
  ]

  const genres = getCurrentEventCountsByCategory(today).filter(
    (g) => g.count > 0
  )

  // Top-level venues only: child spots (噴水広場, 展示ホール …) are reachable
  // from their parent's page and would crowd the row.
  const venues = getSpots()
    .filter((s) => !s.parent)
    .map((s) => ({ spot: s, count: getSpotCurrentEvents(s, today).length }))
    .filter((v) => v.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)

  const fairSpots = FAIR_SPOT_IDS.map(getSpotById).filter(
    (s) => s != null && getSpots().includes(s)
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            eventItemListJsonLd({
              name: "池袋のイベント情報一覧（開催中・開催予定）",
              path: "/events/",
              events: [...ongoing, ...upcoming],
            })
          ),
        }}
      />
      <Breadcrumb items={[{ name: "イベント", href: "/events/" }]} />
      <PageHeader
        kicker="Events"
        title="池袋のイベント情報一覧（開催中・開催予定）"
        lead={`池袋駅周辺・サンシャインシティ・東口・西口などで開かれるイベントを、会期・会場・ジャンルで探せる一覧です。${formatLongDate(today)}時点で開催中${ongoing.length}件、開催予定${upcoming.length}件。終了したイベントは一覧から外しています。`}
      />

      <nav aria-label="開催時期で探す" className="chips chips--spots">
        <span className="chips__label">開催時期で探す</span>
        {periods.map((p) => (
          <Link key={p.href} href={p.href} className="chip">
            {p.label}
            {p.count !== undefined && `（${p.count}件）`}
          </Link>
        ))}
      </nav>

      {genres.length > 0 && (
        <nav aria-label="ジャンルで探す" className="chips chips--spots">
          <span className="chips__label">ジャンルで探す</span>
          {genres.map((g) => (
            <Link key={g.id} href={`/categories/${g.id}/`} className="chip">
              {CATEGORIES[g.id].name}（{g.count}件）
            </Link>
          ))}
        </nav>
      )}

      <nav aria-label="テーマで探す" className="chips chips--spots">
        <span className="chips__label">テーマで探す</span>
        {getEventThemes().map((t) => (
          <Link key={t.id} href={topicPath(t)} className="chip">
            {t.name}（{getTopicCurrentEvents(t, today).length}件）
          </Link>
        ))}
      </nav>

      <nav aria-label="作品・キャラクターで探す" className="chips chips--spots">
        <span className="chips__label">作品・キャラクターで探す</span>
        {getWorks().map((t) => (
          <Link key={t.id} href={topicPath(t)} className="chip">
            {t.name}
          </Link>
        ))}
        <Link href="/works/" className="chip">
          作品一覧
        </Link>
      </nav>

      {venues.length > 0 && (
        <nav aria-label="会場で探す" className="chips chips--spots">
          <span className="chips__label">会場で探す</span>
          {venues.map(({ spot, count }) => (
            <Link key={spot.id} href={`/spots/${spot.id}/`} className="chip">
              {spot.shortName}（{count}件）
            </Link>
          ))}
          <Link href="/spots/" className="chip">
            すべてのスポット
          </Link>
        </nav>
      )}

      {fairSpots.length > 0 && (
        <nav aria-label="百貨店の催事・物産展" className="chips chips--spots">
          <span className="chips__label">催事・物産展</span>
          {fairSpots.map((s) => (
            <Link key={s.id} href={`/spots/${s.id}/`} className="chip">
              {s.shortName}の{s.topic}
            </Link>
          ))}
          <Link href="/categories/gourmet/" className="chip">
            池袋のグルメイベント・物産展
          </Link>
        </nav>
      )}

      <Section
        id="ongoing"
        kicker="Now"
        title="開催中のイベント（終了が近い順）"
      >
        <EventTimeline
          events={ongoing}
          today={today}
          empty="開催中のイベント情報はありません。"
        />
      </Section>
      <Section
        id="upcoming"
        kicker="Upcoming"
        title="開催予定のイベント（開始が近い順）"
      >
        <EventTimeline
          events={upcoming}
          today={today}
          empty="開催予定のイベント情報はまだありません。"
        />
      </Section>
      {months.length > 0 && (
        <Section id="monthly" kicker="Monthly" title="月別の池袋イベント">
          <nav aria-label="月別のイベント一覧" className="chips">
            {months.map((m) => (
              <Link key={m} href={`/events/month/${m}/`} className="chip">
                {formatMonth(m)}
              </Link>
            ))}
          </nav>
        </Section>
      )}
    </>
  )
}

export default Page
