import Link from "next/link"
import type { ReactNode } from "react"
import type { EventArticle } from "@/lib/articles"
import { jsonLdScript } from "@/lib/json-ld"
import { eventItemListJsonLd } from "@/lib/seo"
import { getSpots, spotMatches } from "@/lib/spots"
import { ArticleGrid } from "./article-card"
import { Breadcrumb } from "./breadcrumb"
import { EVENT_NAV } from "./nav"
import { PageHeader } from "./page-header"
import { SpotChips } from "./spot-chips"

/** Shared body for the date-based event list pages under /events/. */
export const EventListing = ({
  href,
  kicker,
  title,
  lead,
  events,
  today,
  empty,
  children,
  listTitle,
}: {
  href: string
  kicker: string
  title: string
  lead: string
  events: EventArticle[]
  today: string
  empty: string
  /** Shown between the filters and the full list, e.g. highlights. */
  children?: ReactNode
  /** Heading above the full list; card titles then drop to h3. */
  listTitle?: string
}) => (
  <>
    {events.length > 0 && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            eventItemListJsonLd({ name: title, path: href, events })
          ),
        }}
      />
    )}
    <Breadcrumb
      items={[
        { name: "イベント", href: "/events/" },
        ...(href === "/events/" ? [] : [{ name: title, href }]),
      ]}
    />
    <PageHeader kicker={kicker} title={title} lead={lead} />
    <nav
      aria-label="期間で絞り込む"
      className="chips"
      style={{ marginBottom: "1.5rem" }}
    >
      {EVENT_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="chip"
          aria-current={item.href === href ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
    <SpotChips
      spots={getSpots().filter((s) => events.some((e) => spotMatches(s, e)))}
      label="会場から探す"
    />
    {children}
    {listTitle && (
      <h2 className="section__title" style={{ margin: "1.5rem 0 1rem" }}>
        {listTitle}
      </h2>
    )}
    <ArticleGrid
      articles={events}
      today={today}
      empty={empty}
      headingLevel={listTitle ? 3 : 2}
    />
  </>
)
