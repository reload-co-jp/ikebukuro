import {
  getEventMonths,
  getEventStatus,
  getNewYearEvents,
  getOngoingEvents,
  getRelatedArticles,
  type Article,
  type AreaId,
} from "./articles"
import { formatMonth, monthOf } from "./date"
import {
  getGenreForTag,
  getGenreShops,
  getGenresForArticle,
  getGourmetGenres,
  type GourmetGenre,
} from "./gourmet"
import {
  getSameSpotEvents,
  getSpotArticles,
  getSpotFacts,
  getSpotForTag,
  getSpots,
  getSpotsByArea,
  isShopSpot,
  linkMentions,
  spotMentions,
  type Spot,
} from "./spots"
import {
  getTopicForTag,
  getTopicsForArticle,
  getWorks,
  topicPath,
  type Topic,
} from "./topics"

/** Internal links that tie spots, genres, topics and months together. */
export type PageLink = { href: string; label: string }

/** The landing page for a tag, or the article search when it has none. */
export const tagPath = (tag: string): string => {
  const spot = getSpotForTag(tag)
  if (spot) return `/spots/${spot.id}/`
  const genre = getGenreForTag(tag)
  if (genre) return `/gourmet/${genre.id}/`
  const topic = getTopicForTag(tag)
  if (topic) return topicPath(topic)
  return `/articles/?q=${encodeURIComponent(tag)}`
}

/** Distinct items, the most frequent first. */
const byFrequency = <T>(items: T[]): T[] => {
  const count = new Map<T, number>()
  for (const i of items) count.set(i, (count.get(i) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1]).map(([i]) => i)
}

let genresByShop: Map<string, GourmetGenre[]> | undefined

/** Genres whose shop list has this shop. */
const getGenresForShop = (name: string): GourmetGenre[] => {
  if (!genresByShop) {
    genresByShop = new Map()
    for (const g of getGourmetGenres())
      for (const s of getGenreShops(g))
        genresByShop.set(s.name, [...(genresByShop.get(s.name) ?? []), g])
  }
  return genresByShop.get(name) ?? []
}

/**
 * Genres to link from a spot: those listing the shop itself, or for a venue
 * those its articles are about.
 */
export const getGenresForSpot = (spot: Spot): GourmetGenre[] => {
  const { shop } = getSpotFacts(spot)
  if (shop) return getGenresForShop(shop.name)
  return byFrequency(getSpotArticles(spot).flatMap(getGenresForArticle))
}

/** Themes and works seen at a venue. A guide's topics say nothing of a shop. */
export const getTopicsForSpot = (spot: Spot): Topic[] =>
  isShopSpot(spot)
    ? []
    : byFrequency(getSpotArticles(spot).flatMap(getTopicsForArticle))

/** Genres of the restaurants in an area, the most common first. */
export const getGenresForArea = (area: AreaId): GourmetGenre[] =>
  byFrequency(getSpotsByArea(area).filter(isShopSpot).flatMap(getGenresForSpot))

export const genreLink = (g: GourmetGenre): PageLink => ({
  href: `/gourmet/${g.id}/`,
  label: `池袋の${g.name}`,
})

export const topicLink = (t: Topic): PageLink => ({
  href: topicPath(t),
  label: `池袋の${t.name}`,
})

/**
 * Calendar pages an event belongs to: its month (the current one while it is
 * running) and, for the holiday season's events, the 年末年始 page.
 */
export const getPeriodLinks = (article: Article, today: string): PageLink[] => {
  const e = article.event
  if (!e) return []
  const links: PageLink[] = []
  const running = e.startDate <= today && (e.endDate ?? "9999-12-31") >= today
  const month = monthOf(running ? today : e.startDate)
  if (getEventMonths(today).includes(month))
    links.push({
      href: `/events/month/${month}/`,
      label: `${formatMonth(month)}の池袋イベント`,
    })
  if (getNewYearEvents(today).all.some((a) => a.slug === article.slug))
    links.push({
      href: "/events/nenmatsu-nenshi/",
      label: "池袋の年末年始イベント",
    })
  return links
}

/** Links spots and works at their first mention in an article's body. */
export const linkArticleMentions = (html: string): string =>
  linkMentions(html, [
    ...getWorks().map((w) => ({
      href: topicPath(w),
      terms: [w.name],
      wholeWord: true,
    })),
    ...spotMentions(getSpots()),
  ])

export type NextReads = {
  /** For an ended event: events the reader can still go to instead. */
  alternatives: Article[]
  /** Shown right after the body. */
  next: Article[]
  /** The rest, for the cards at the bottom of the page. */
  sameSpot: Article[]
  related: Article[]
}

/**
 * Splits what to read after an article over the blocks of its page, so that
 * no article is suggested twice. Ended events are left to the last block.
 */
export const getNextReads = (article: Article, today: string): NextReads => {
  const ended = (a: Article) =>
    a.event != null && getEventStatus(a.event, today) === "ended"
  const used = new Set([article.slug])
  const take = (from: Article[], limit: number) => {
    const out = from.filter((a) => !used.has(a.slug)).slice(0, limit)
    for (const a of out) used.add(a.slug)
    return out
  }
  const sameSpot = getSameSpotEvents(article, today, 12)
  const related = getRelatedArticles(article, 40, today)
  const current = related.filter((a) => !ended(a))

  const alternatives = ended(article)
    ? take(
        [
          ...sameSpot.slice(0, 1),
          ...current.filter((a) => a.event),
          ...getOngoingEvents(today),
        ],
        3
      )
    : []
  // One event at the same place, then the closest matches by subject.
  const next = [...take(sameSpot, 1), ...take(current, 3)]
  return {
    alternatives,
    next,
    sameSpot: take(sameSpot, 6),
    related: take(related, 6),
  }
}
