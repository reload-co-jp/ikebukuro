import articlesData from "../data/articles.json"
import redirectsData from "../data/redirects.json"
import {
  addDays,
  addMonths,
  monthOf,
  monthRange,
  newYearSeason,
  weekendRange,
} from "./date"

export const AREAS = {
  east: {
    name: "池袋東口",
    description:
      "サンシャイン60通りやグリーン大通り、乙女ロード周辺など、アニメショップと飲食店が集まる池袋東口エリア。",
  },
  west: {
    name: "池袋西口",
    description:
      "東武百貨店や池袋西口公園（グローバルリング）、東京芸術劇場がある池袋西口エリア。",
  },
  sunshine: {
    name: "サンシャインシティ",
    description:
      "展示ホールや噴水広場、サンシャイン水族館、展望台、プラネタリウムを擁する複合施設サンシャインシティ。",
  },
  station: {
    name: "池袋駅",
    description:
      "JR・東武・西武・東京メトロが乗り入れる池袋駅の構内や改札外イベントスペース。",
  },
  tokiwaso: {
    name: "南長崎・トキワ荘",
    description:
      "トキワ荘マンガミュージアムを中心に、マンガの聖地として親しまれる南長崎・椎名町エリア。",
  },
  mejiro: {
    name: "目白",
    description:
      "目白庭園や自由学園明日館など、落ち着いた雰囲気の文化スポットが点在する目白エリア。",
  },
  citywide: {
    name: "池袋エリア全域",
    description: "池袋駅周辺の複数会場や豊島区内各所で同時開催されるイベント。",
  },
} as const

export type AreaId = keyof typeof AREAS

export const CATEGORIES = {
  anime: {
    name: "アニメ・マンガ",
    color: "#22b8d4",
    seoTitle: "池袋のアニメ・マンガイベント",
    lead: "乙女ロードやサンシャインシティを中心に、池袋で開催されるアニメ・マンガの展示会、原画展、コラボ企画、POP UPをまとめています。",
  },
  collab: {
    name: "コラボカフェ・POPUP",
    color: "#ffb400",
    seoTitle: "池袋のコラボカフェ・POP UPストア",
    lead: "池袋のコラボカフェ、期間限定のPOP UPストア、キャラクターとのタイアップ企画を、会期・場所・予約の有無とあわせて掲載しています。",
  },
  gourmet: {
    name: "グルメ",
    color: "#ff5c8f",
    seoTitle: "池袋のグルメイベント・物産展・新店情報",
    lead: "百貨店の物産展や催事、パン祭、フードフェス、注目の新店オープンなど、池袋のグルメ情報をまとめています。",
  },
  art: {
    name: "展示・アート",
    color: "#8b6fe0",
    seoTitle: "池袋の展示会・美術展・アートイベント",
    lead: "池袋周辺の美術展、企画展、博物館の特別展、劇場の公演やアートイベントをまとめています。",
  },
  festival: {
    name: "フェス・祭り",
    color: "#e6432f",
    seoTitle: "池袋のお祭り・フェス",
    lead: "池袋西口公園やサンシャインシティなどで開かれるお祭り、音楽フェス、地域イベントをまとめています。",
  },
  music: {
    name: "音楽・ライブ",
    color: "#4f8ff7",
    seoTitle: "池袋の音楽イベント・フリーライブ",
    lead: "サンシャインシティ噴水広場のリリースイベントや池袋西口公園の野外ライブなど、池袋の音楽イベントをまとめています。",
  },
  family: {
    name: "親子・ファミリー",
    color: "#3cbf7a",
    seoTitle: "池袋で子どもと楽しめるイベント",
    lead: "水族館や展望台、体験型の展示、ワークショップなど、池袋で親子・家族で楽しめるイベントをまとめています。",
  },
  seasonal: {
    name: "季節・ライトアップ",
    color: "#f08a24",
    seoTitle: "池袋の季節イベント・イルミネーション",
    lead: "紅葉ライトアップ、クリスマスイルミネーション、初日の出、お正月イベントなど、池袋の季節の催しをまとめています。",
  },
} as const

export type CategoryId = keyof typeof CATEGORIES

export type ArticleEvent = {
  name: string
  venue: string
  address?: string
  /** 会場の緯度経度。scripts/geocode-events.mjs で address から付与する。 */
  latitude?: number
  longitude?: number
  startDate: string
  /** 終了日未定（ロングラン）の場合は省略する。 */
  endDate?: string
  hours?: string
  price: string
  free: boolean
  /** 真偽値は「必要／不要」、文字列は予約条件としてそのまま表示する */
  reservation: boolean | string
}

/** Shop introduced by a shop article (新店・店舗紹介). */
export type ArticleShop = {
  name: string
  /** Cuisine for structured data, e.g. 「焼肉」「ラーメン」. */
  cuisine: string
  address: string
  latitude?: number
  longitude?: number
  /** As stated by the shop, e.g. 「池袋駅東口から徒歩5分」. */
  access?: string
  hours?: string
  /** 定休日。 */
  closed?: string
  /** Price range as stated, e.g. 「ランチ1,000円〜」. */
  budget?: string
  /** Official store page. */
  url?: string
  /** 開業日（YYYY-MM-DD）。分かる場合のみ。 */
  openedAt?: string
}

export type ArticleImage = {
  /** Site-relative path under /images/articles/. */
  src: string
  alt: string
  /** Where the image was taken from (shown as the credit). */
  sourceLabel: string
  sourceUrl: string
  width: number
  height: number
}

export type Article = {
  id: number
  slug: string
  title: string
  /**
   * Shorter title for the <title> element and search results, when the
   * headline is too long to show in full there. Put the event name, venue
   * and dates first. Used as-is, so include 「池袋」 yourself.
   */
  seoTitle?: string
  summary: string
  /** Markdown 本文。 */
  content: string
  publishedAt: string
  /** 公開後に内容を更新した日（JST, YYYY-MM-DD）。未更新なら省略する。 */
  updatedAt?: string
  area: AreaId
  categories: CategoryId[]
  tags: string[]
  sources: { label: string; url: string }[]
  /** Thumbnail saved under public/images/articles/. Optional: articles
   * without one get the typographic category-colour thumbnail. */
  image?: ArticleImage
  event?: ArticleEvent
  shop?: ArticleShop
  /** Shops listed by a guide article (エリア別まとめ など). */
  shops?: ArticleShop[]
}

export type EventArticle = Article & { event: ArticleEvent }

const FAR_FUTURE = "9999-12-31"

const byPublishedDesc = (a: Article, b: Article) =>
  b.publishedAt.localeCompare(a.publishedAt) || b.id - a.id

const byStartAsc = (a: EventArticle, b: EventArticle) =>
  a.event.startDate.localeCompare(b.event.startDate) || a.id - b.id

const byEndAsc = (a: EventArticle, b: EventArticle) =>
  (a.event.endDate ?? FAR_FUTURE).localeCompare(
    b.event.endDate ?? FAR_FUTURE
  ) || a.id - b.id

export const getAllArticles = (): Article[] =>
  [...(articlesData as Article[])].sort(byPublishedDesc)

export const getArticleBySlug = (slug: string): Article | undefined =>
  (articlesData as Article[]).find((a) => a.slug === slug)

export const isEventArticle = (a: Article): a is EventArticle => a.event != null

export const getEventArticles = (): EventArticle[] =>
  getAllArticles().filter(isEventArticle)

/** Whether the event overlaps the inclusive range [from, to]. */
export const overlaps = (event: ArticleEvent, from: string, to: string) =>
  event.startDate <= to && (event.endDate ?? FAR_FUTURE) >= from

export const getEventStatus = (
  event: ArticleEvent,
  today: string
): "upcoming" | "ongoing" | "ended" => {
  if (today < event.startDate) return "upcoming"
  if (today > (event.endDate ?? FAR_FUTURE)) return "ended"
  return "ongoing"
}

/** Events running on `today`, ending soonest first. */
export const getOngoingEvents = (today: string): EventArticle[] =>
  getEventArticles()
    .filter((a) => overlaps(a.event, today, today))
    .sort(byEndAsc)

/** Events starting after `today`, soonest first. */
export const getUpcomingEvents = (today: string): EventArticle[] =>
  getEventArticles()
    .filter((a) => a.event.startDate > today)
    .sort(byStartAsc)

/** Events running at any point in the next `days` days (today included). */
export const getEventsWithin = (today: string, days: number): EventArticle[] =>
  getEventArticles()
    .filter((a) => overlaps(a.event, today, addDays(today, days - 1)))
    .sort(byStartAsc)

export const getWeekendEvents = (today: string): EventArticle[] => {
  const { start, end } = weekendRange(today)
  const events = getEventArticles().filter(
    (a) =>
      overlaps(a.event, start, end) && (a.event.endDate ?? FAR_FUTURE) >= today
  )
  // Events that begin this weekend are the news; long runs follow, ending soonest first.
  const starting = events
    .filter((a) => a.event.startDate >= start)
    .sort(byStartAsc)
  const running = events.filter((a) => a.event.startDate < start).sort(byEndAsc)
  return [...starting, ...running]
}

/** Ongoing events whose last day is within `days` days. */
export const getEndingSoonEvents = (today: string, days = 7): EventArticle[] =>
  getOngoingEvents(today).filter(
    (a) => a.event.endDate != null && a.event.endDate <= addDays(today, days)
  )

export const getFreeEvents = (today: string): EventArticle[] =>
  getEventArticles()
    .filter((a) => a.event.free && (a.event.endDate ?? FAR_FUTURE) >= today)
    .sort(byStartAsc)

/** Events running at any point during a "YYYY-MM" month, soonest start first. */
export const getEventsInMonth = (month: string): EventArticle[] => {
  const { start, end } = monthRange(month)
  return getEventArticles()
    .filter((a) => overlaps(a.event, start, end))
    .sort(byStartAsc)
}

/**
 * Months that get a /events/month/[month]/ page: from the first month with a
 * listed event through `horizon` months after `today` (open-ended events
 * would otherwise make the list infinite), skipping months with no events.
 */
export const getEventMonths = (today: string, horizon = 3): string[] => {
  const events = getEventArticles()
  if (events.length === 0) return []
  const first = events
    .map((a) => monthOf(a.event.startDate))
    .reduce((a, b) => (a < b ? a : b))
  const last = addMonths(monthOf(today), horizon)
  const months: string[] = []
  for (let m = first; m <= last; m = addMonths(m, 1))
    if (getEventsInMonth(m).length > 0) months.push(m)
  return months
}

/** Words that mark an event as a 年末年始 special (初売り, 正月イベント …). */
const NEW_YEAR_WORDS =
  /正月|新春|年末|年始|初売|福袋|カウントダウン|初日の出|大晦日|新年|お年玉|三が日|書き初め|獅子舞|初詣|初夢|七福神|門松|冬休み/

export const isNewYearSpecial = (a: EventArticle): boolean =>
  NEW_YEAR_WORDS.test([a.title, a.event.name, ...a.tags].join(" "))

/**
 * Events for the 年末年始 page, split so each event appears once:
 * `specials` are 年末年始-themed events; the rest are grouped into events
 * ending before New Year's Day, events open during 三が日 (1/1〜1/3), and
 * events starting after it. Events that have already ended are left out.
 */
export const getNewYearEvents = (today: string) => {
  const season = newYearSeason(today)
  const newYearsDay = `${season.newYear}-01-01`
  const sanganichiEnd = `${season.newYear}-01-03`
  const events = getEventArticles()
    .filter(
      (a) =>
        overlaps(a.event, season.start, season.end) &&
        (a.event.endDate ?? FAR_FUTURE) >= today
    )
    .sort(byStartAsc)
  // Specials that start during the season are the news; long runs follow.
  const specials = [
    ...events.filter(
      (a) => isNewYearSpecial(a) && a.event.startDate >= season.start
    ),
    ...events
      .filter((a) => isNewYearSpecial(a) && a.event.startDate < season.start)
      .sort(byEndAsc),
  ]
  const rest = events.filter((a) => !isNewYearSpecial(a))
  return {
    season,
    specials,
    yearEnd: rest
      .filter((a) => (a.event.endDate ?? FAR_FUTURE) < newYearsDay)
      .sort(byEndAsc),
    sanganichi: rest.filter((a) =>
      overlaps(a.event, newYearsDay, sanganichiEnd)
    ),
    january: rest.filter((a) => a.event.startDate > sanganichiEnd),
    all: events,
  }
}

export const getArticlesByArea = (area: AreaId): Article[] =>
  getAllArticles().filter((a) => a.area === area)

export const getArticlesByCategory = (category: CategoryId): Article[] =>
  getAllArticles().filter((a) => a.categories.includes(category))

/**
 * Tags used by only a few articles mostly name a work or a brand
 * (「銀魂」「ブルーアーカイブ」), so sharing one is a strong sign two articles
 * belong together. Common tags (「POP UP」「入場無料」) say little, and venue
 * tags (「アニメイト池袋本店」) are left out: the article page lists events at
 * the same venue separately.
 */
const RARE_TAG_MAX = 6

const getWorkTags = (): Set<string> => {
  const all = articlesData as Article[]
  const counts = new Map<string, number>()
  for (const a of all)
    for (const t of a.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  const venues = all.flatMap((a) => (a.event ? [a.event.venue] : []))
  return new Set(
    [...counts]
      .filter(
        ([t, n]) => n <= RARE_TAG_MAX && !venues.some((v) => v.includes(t))
      )
      .map(([t]) => t)
  )
}

/**
 * Articles related to `article`, best match first: a shared work tag counts
 * most, then shared categories, then the same area.
 * With `today`, events that have already ended rank below current ones so
 * readers of an ended event are led to something they can still attend.
 */
export const getRelatedArticles = (
  article: Article,
  limit = 4,
  today?: string
): Article[] => {
  const workTags = getWorkTags()
  const rareTags = article.tags.filter((t) => workTags.has(t))
  return getAllArticles()
    .filter((c) => c.slug !== article.slug)
    .map((c) => {
      const base =
        c.tags.filter((t) => rareTags.includes(t)).length * 5 +
        c.categories.filter((id) => article.categories.includes(id)).length *
          2 +
        (c.area === article.area ? 1 : 0)
      const ended =
        today != null &&
        c.event != null &&
        getEventStatus(c.event, today) === "ended"
      return { article: c, base, score: base - (ended ? 3 : 0) }
    })
    .filter((c) => c.base > 0)
    .sort((a, b) => b.score - a.score || byPublishedDesc(a.article, b.article))
    .slice(0, limit)
    .map((c) => c.article)
}

/**
 * Reorders a list so it leads with what readers can still go to: events
 * running or upcoming on `today`, then articles without an event (shops,
 * guides), then ended events. Order within each group is kept.
 */
export const currentFirst = <T extends Article>(
  articles: T[],
  today: string
): T[] => {
  const rank = (a: Article) =>
    !a.event ? 1 : getEventStatus(a.event, today) === "ended" ? 2 : 0
  return articles
    .map((a, i) => ({ a, i }))
    .sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i)
    .map((x) => x.a)
}

/** Ongoing and upcoming events per category (an event counts in each of its categories). */
export const getCurrentEventCountsByCategory = (
  today: string
): { id: CategoryId; count: number }[] => {
  const current = getEventArticles().filter(
    (a) => getEventStatus(a.event, today) !== "ended"
  )
  return (Object.keys(CATEGORIES) as CategoryId[]).map((id) => ({
    id,
    count: current.filter((a) => a.categories.includes(id)).length,
  }))
}

export const getAreaIds = (): AreaId[] => Object.keys(AREAS) as AreaId[]

export const getCategoryIds = (): CategoryId[] =>
  Object.keys(CATEGORIES) as CategoryId[]

export const isAreaId = (id: string): id is AreaId => id in AREAS

export const isCategoryId = (id: string): id is CategoryId => id in CATEGORIES

export const getPublishedIso = (article: Article) =>
  `${article.publishedAt}T09:00:00+09:00`

/** Last content change: updatedAt when the article was revised, else publishedAt. */
export const getModifiedAt = (article: Article): string =>
  article.updatedAt && article.updatedAt > article.publishedAt
    ? article.updatedAt
    : article.publishedAt

export const getModifiedIso = (article: Article) =>
  `${getModifiedAt(article)}T09:00:00+09:00`

export const getLatestPublishedAt = (): string =>
  getAllArticles()[0]?.publishedAt ?? "1970-01-01"

/**
 * Slugs of articles that were merged into another article, mapped to the
 * slug that replaced them. The old URLs stay as redirect stubs so links and
 * search results pointing at them keep working.
 */
export const ARTICLE_REDIRECTS: Record<string, string> = redirectsData

export const getRedirectTarget = (slug: string): Article | undefined => {
  const target = ARTICLE_REDIRECTS[slug]
  return target ? getArticleBySlug(target) : undefined
}
