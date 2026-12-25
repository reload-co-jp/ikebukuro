import {
  getAllArticles,
  getEventStatus,
  isEventArticle,
  type Article,
  type EventArticle,
} from "./articles"

export type GourmetGenre = {
  /** URL segment under /gourmet/. */
  id: string
  /** Heading name, e.g. 「ラーメン」. */
  name: string
  /** What people search for, used in the page title. */
  topic: string
  description: string
  /** Words matched (substring) against an article's title and tags. */
  keywords: string[]
  /**
   * Tags that count only as an exact tag, for words too short to match as a
   * substring (「パン」 is also in 「パンケーキ」 and 「ジャパン」).
   */
  exactTags?: string[]
}

/**
 * Food genres that get a landing page, targeting searches such as
 * 「池袋 ラーメン 新店」 or 「池袋 焼肉 オープン」. A genre is a topic, not a
 * place, so these live beside the spot pages rather than in SPOTS.
 */
export const GOURMET_GENRES: GourmetGenre[] = [
  {
    id: "ramen",
    name: "ラーメン",
    topic: "新店・限定・イベント",
    description:
      "池袋は東口・西口に人気店が集まるラーメンの激戦区。新店オープンや期間限定メニュー、ラーメンイベントの情報をまとめています。",
    keywords: [
      "ラーメン",
      "らーめん",
      "拉麺",
      "つけ麺",
      "つけめん",
      "中華そば",
      "まぜそば",
      "油そば",
      "担々麺",
      "家系",
    ],
  },
  {
    id: "gachi-chuka",
    name: "ガチ中華",
    topic: "新店・食べ放題・フードコート",
    description:
      "池袋駅の西口・北口周辺は、中国各地の味をそのまま出す「ガチ中華」の店が集まるエリア。四川・東北・湖南料理などのランチ食べ放題、中華フードコート、火鍋、麻辣湯の新店の情報をまとめています。",
    keywords: [
      "ガチ中華",
      "中国グルメ",
      "中国料理",
      "四川料理",
      "ウイグル料理",
      "モンゴル料理",
      "火鍋",
      "麻辣湯",
      "麻辣燙",
      "マーラータン",
    ],
  },
  {
    id: "yakiniku",
    name: "焼肉",
    topic: "新店・イベント",
    description:
      "池袋の焼肉・ジンギスカン・ホルモンの新店オープンや、肉のグルメイベントの情報をまとめています。",
    keywords: ["焼肉", "焼き肉", "ジンギスカン", "ホルモン", "肉フェス"],
  },
  {
    id: "sweets",
    name: "スイーツ・パン",
    topic: "フェア・ビュッフェ・新店",
    description:
      "池袋のスイーツビュッフェ、チョコレートやパンの催事、カフェの新店など、甘いもの・パンの情報をまとめています。",
    keywords: [
      "スイーツ",
      "チョコレート",
      "ケーキ",
      "パフェ",
      "ブッフェ",
      "ビュッフェ",
      "パン祭",
      "クロワッサン",
    ],
    exactTags: ["パン"],
  },
  {
    id: "bussan",
    name: "物産展・グルメフェス",
    topic: "開催情報",
    description:
      "東武百貨店やサンシャインシティ 展示ホール、池袋西口公園で開かれる物産展・ご当地グルメの催事・グルメフェスの情報をまとめています。",
    keywords: ["物産展", "グルメフェス", "ご当地グルメ", "特産品", "食べ放題"],
  },
  {
    id: "depachika",
    name: "デパ地下・百貨店グルメ",
    topic: "新店・リニューアル",
    description:
      "東武百貨店・西武池袋本店のデパ地下や食品フロアの新店、リニューアル、限定品の情報をまとめています。",
    keywords: ["デパ地下"],
  },
]

/** Genres need at least this many articles to get a page. */
export const MIN_GENRE_ARTICLES = 2

export const genreMatches = (genre: GourmetGenre, article: Article) => {
  if (genre.exactTags?.some((t) => article.tags.includes(t))) return true
  const text = [
    article.shop?.cuisine ?? "",
    ...(article.shops ?? []).map((s) => s.cuisine),
    article.title,
    ...article.tags,
  ].join("\n")
  return genre.keywords.some((k) => text.includes(k))
}

export const getGenreArticles = (genre: GourmetGenre): Article[] =>
  getAllArticles().filter((a) => genreMatches(genre, a))

let published: GourmetGenre[] | undefined

/** Genres with enough articles to publish a page. */
export const getGourmetGenres = (): GourmetGenre[] =>
  (published ??= GOURMET_GENRES.filter(
    (g) => getGenreArticles(g).length >= MIN_GENRE_ARTICLES
  ))

export const getGourmetGenreById = (id: string): GourmetGenre | undefined =>
  getGourmetGenres().find((g) => g.id === id)

/** Published genres of an article. */
export const getGenresForArticle = (article: Article): GourmetGenre[] =>
  getGourmetGenres().filter((g) => genreMatches(g, article))

/** Published genre whose keyword or exact tag is this tag. */
export const getGenreForTag = (tag: string): GourmetGenre | undefined =>
  getGourmetGenres().find(
    (g) => g.keywords.includes(tag) || g.exactTags?.includes(tag)
  )

/** Ongoing and upcoming events of the genre, by start date. */
export const getGenreCurrentEvents = (
  genre: GourmetGenre,
  today: string
): EventArticle[] =>
  getGenreArticles(genre)
    .filter(isEventArticle)
    .filter((a) => getEventStatus(a.event, today) !== "ended")
    .sort(
      (a, b) =>
        a.event.startDate.localeCompare(b.event.startDate) || a.id - b.id
    )
