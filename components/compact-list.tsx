import Link from "next/link"
import type { Article } from "@/lib/articles"
import { formatDotDate, formatPeriod } from "@/lib/date"
import { StatusBadge } from "./article-card"
import { Thumb } from "./thumb"

/**
 * Articles as short rows with a small thumbnail. Used in the middle of an
 * article page, where full cards would push everything else off the screen.
 */
export const CompactList = ({
  articles,
  today,
}: {
  articles: Article[]
  today: string
}) => (
  <ul className="compact-list">
    {articles.map((a) => (
      <li key={a.id}>
        <Link href={`/articles/${a.slug}/`} className="compact-list__link">
          <Thumb article={a} />
          <span className="compact-list__main">
            <span className="compact-list__title">{a.title}</span>
            <span className="compact-list__meta">
              <StatusBadge article={a} today={today} />
              {a.event
                ? formatPeriod(a.event.startDate, a.event.endDate)
                : formatDotDate(a.publishedAt)}
            </span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
)
