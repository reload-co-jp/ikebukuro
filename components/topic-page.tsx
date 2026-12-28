import type { Metadata } from "next"
import Link from "next/link"
import { formatLongDate, formatMonth, monthOf, todayJst } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd, pageMetadata } from "@/lib/seo"
import { getSpots, isShopSpot, spotMatches } from "@/lib/spots"
import {
  getEventThemes,
  getTopicArticles,
  getTopicCurrentEvents,
  getWorks,
  topicPath,
  type Topic,
} from "@/lib/topics"
import { ArticleGrid } from "./article-card"
import { Breadcrumb } from "./breadcrumb"
import { PageHeader, Section } from "./page-header"
import { SpotChips } from "./spot-chips"

const titleOf = (topic: Topic, today: string) =>
  `${topic.heading}【${formatMonth(monthOf(today))}最新】`

export const topicMetadata = (topic: Topic): Metadata => {
  const today = todayJst()
  const current = getTopicCurrentEvents(topic, today)
  const names = current
    .slice(0, 3)
    .map((a) => a.event.name)
    .join("、")
  return pageMetadata({
    title: titleOf(topic, today),
    description: `${topic.description}${current.length > 0 ? `開催中・開催予定は${names}など${current.length}件。` : ""}`,
    path: topicPath(topic),
  })
}

/** Shared body of /events/[theme]/ and /works/[work]/. */
export const TopicPage = ({ topic }: { topic: Topic }) => {
  const today = todayJst()
  const path = topicPath(topic)
  const articles = getTopicArticles(topic)
  const current = getTopicCurrentEvents(topic, today)
  const currentSlugs = new Set(current.map((a) => a.slug))
  const ongoing = current.filter((a) => a.event.startDate <= today)
  const upcoming = current.filter((a) => a.event.startDate > today)
  const past = articles.filter((a) => !currentSlugs.has(a.slug))
  const spots = getSpots().filter(
    (s) => !isShopSpot(s) && articles.some((a) => spotMatches(s, a))
  )
  const isTheme = topic.kind === "theme"
  const noun = isTheme ? topic.name : `${topic.name}イベント`
  const siblings = (isTheme ? getEventThemes() : getWorks()).filter(
    (t) => t.id !== topic.id
  )
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            eventItemListJsonLd({
              name: topic.heading,
              path,
              events: [...current, ...past],
            })
          ),
        }}
      />
      <Breadcrumb
        items={[
          isTheme
            ? { name: "イベント", href: "/events/" }
            : { name: "作品・キャラクター", href: "/works/" },
          { name: topic.name, href: path },
        ]}
      />
      <PageHeader
        kicker={isTheme ? "Theme" : "Works"}
        title={titleOf(topic, today)}
        lead={`${topic.description}${formatLongDate(today)}時点で開催中${ongoing.length}件、開催予定${upcoming.length}件です。`}
      />
      <SpotChips spots={spots} label="会場から探す" />
      {ongoing.length > 0 && (
        <Section id="topic-ongoing" kicker="Now" title={`開催中の${noun}`}>
          <ArticleGrid articles={ongoing} today={today} headingLevel={3} />
        </Section>
      )}
      {upcoming.length > 0 && (
        <Section
          id="topic-upcoming"
          kicker="Upcoming"
          title={`開催予定の${noun}（開始が近い順）`}
        >
          <ArticleGrid articles={upcoming} today={today} headingLevel={3} />
        </Section>
      )}
      {current.length === 0 && (
        <p className="notice">
          現在、開催中・開催予定のイベント情報はありません。新しい情報が入り次第、このページに掲載します。
        </p>
      )}
      {past.length > 0 && (
        <Section
          id="topic-past"
          kicker="Archive"
          title={isTheme ? "終了したイベント" : "ニュース・終了したイベント"}
        >
          <ArticleGrid articles={past} today={today} headingLevel={3} />
        </Section>
      )}
      <nav
        className="chips"
        aria-label={isTheme ? "ほかのテーマ" : "ほかの作品・キャラクター"}
      >
        {siblings.map((t) => (
          <Link key={t.id} href={topicPath(t)} className="chip">
            池袋の{t.name}
          </Link>
        ))}
        <Link href="/events/" className="chip">
          池袋のイベント一覧
        </Link>
      </nav>
    </>
  )
}
