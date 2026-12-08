import Link from "next/link"
import { EventListing } from "@/components/event-listing"
import { EventTimeline } from "@/components/event-timeline"
import { Section } from "@/components/page-header"
import { getOngoingEvents, getUpcomingEvents } from "@/lib/articles"
import { addDays, formatLongDate, todayJst } from "@/lib/date"
import { pageMetadata } from "@/lib/seo"

// The page is rebuilt daily, but search results can show a cached title for
// days, so the title and description carry no date or count.
export const metadata = pageMetadata({
  title: "今日の池袋イベント｜開催中のイベント・催事・コラボカフェ一覧",
  description:
    "今日、池袋で開催中のイベントを毎日更新。サンシャインシティ、東武・西武の催事、池袋PARCOのPOP UP、アニメのコラボカフェや展示など、今日行けるイベントを終了が近い順に掲載。本日スタート・本日最終日のイベントもわかります。",
  path: "/events/today/",
})

const Page = () => {
  const today = todayJst()
  const events = getOngoingEvents(today)
  const startingToday = events.filter((a) => a.event.startDate === today)
  const endingToday = events.filter((a) => a.event.endDate === today)
  const tomorrow = addDays(today, 1)
  const startingTomorrow = getUpcomingEvents(today).filter(
    (a) => a.event.startDate === tomorrow
  )
  return (
    <EventListing
      href="/events/today/"
      kicker="Today"
      title="今日の池袋イベント"
      lead={`${formatLongDate(today)}に池袋エリアで開催中のイベント${events.length}件を、終了が近い順に掲載しています（毎日更新）。複数日にわたるイベントは会期中であれば表示しています。`}
      events={events}
      today={today}
      empty="本日開催中のイベント情報はありません。"
      listTitle={`今日開催中のイベント（${events.length}件）`}
    >
      {endingToday.length > 0 && (
        <Section id="ending-today" kicker="Last Day" title="今日が最終日">
          <EventTimeline events={endingToday} today={today} />
        </Section>
      )}
      {startingToday.length > 0 && (
        <Section id="starting-today" kicker="Start" title="今日から始まる">
          <EventTimeline events={startingToday} today={today} />
        </Section>
      )}
      {startingTomorrow.length > 0 && (
        <Section
          id="starting-tomorrow"
          kicker="Tomorrow"
          title="明日から始まる"
          action={
            <Link href="/events/this-week/" className="more">
              1週間以内のイベント →
            </Link>
          }
        >
          <EventTimeline events={startingTomorrow} today={today} />
        </Section>
      )}
    </EventListing>
  )
}

export default Page
