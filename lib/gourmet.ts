import {
  getAllArticles,
  getEventStatus,
  isEventArticle,
  type Article,
  type ArticleShop,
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
  /** Words matched (substring) against a shop's cuisine for the shop list. */
  cuisines?: string[]
  /**
   * Limits the shop list to shops from articles with this tag, for genres the
   * cuisine alone cannot tell apart (ガチ中華 and ordinary 中国料理).
   */
  shopTag?: string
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
    cuisines: [
      "ラーメン",
      "つけ麺",
      "中華そば",
      "油そば",
      "担々麺",
      "ちゃんぽん",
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
    cuisines: [
      "中国",
      "中華",
      "四川",
      "湖南",
      "雲南",
      "ウイグル",
      "モンゴル",
      "火鍋",
    ],
    shopTag: "ガチ中華",
  },
  {
    id: "yakiniku",
    name: "焼肉",
    topic: "新店・イベント",
    description:
      "池袋の焼肉・ジンギスカン・ホルモンの新店オープンや、肉のグルメイベントの情報をまとめています。",
    keywords: ["焼肉", "焼き肉", "ジンギスカン", "ホルモン", "肉フェス"],
    cuisines: ["焼肉", "ホルモン"],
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
    cuisines: [
      "スイーツ",
      "チョコレート",
      "ケーキ",
      "パフェ",
      "クレープ",
      "ドーナツ",
      "プリン",
      "かき氷",
      "ワッフル",
      "アイス",
      "洋菓子",
      "たい焼き",
      "いちご",
      "タルト",
      "ベーカリー",
    ],
  },
  {
    id: "bussan",
    name: "物産展・グルメフェス",
    topic: "開催",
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
  {
    id: "cafe",
    name: "カフェ・喫茶店",
    topic: "店舗一覧・新店",
    description:
      "池袋は、駅前の老舗喫茶店から、公園や水族館に併設されたカフェ、ブックカフェ、コンセプトカフェまでそろうエリア。店舗の住所・営業時間・定休日を一覧にまとめています。",
    keywords: ["喫茶店"],
    cuisines: ["カフェ", "喫茶"],
  },
  {
    id: "izakaya",
    name: "居酒屋・バー",
    topic: "店舗一覧・新店",
    description:
      "池袋駅東口の美久仁小路や西口の飲食店街など、池袋で飲める居酒屋・バー・ビアダイニングの住所と営業時間、新店の情報をまとめています。",
    keywords: ["居酒屋"],
    cuisines: [
      "居酒屋",
      "バー（",
      "ダイニングバー",
      "ビール",
      "オイスターバー",
      "ワイン",
      "串カツ",
      "焼きとん",
    ],
  },
  {
    id: "sushi",
    name: "寿司・海鮮",
    topic: "店舗一覧・新店",
    description:
      "回転寿司や立ち食い寿司から、ホテル・高層階の寿司店、海鮮料理の店まで。池袋で寿司・海鮮が食べられる店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["寿司", "回転寿司"],
    cuisines: ["寿司", "海鮮"],
  },
  {
    id: "udon-soba",
    name: "うどん・そば",
    topic: "店舗一覧・新店",
    description:
      "駅直結の立ち寄りやすい店から、手打ちや創作うどんの専門店まで。池袋のうどん・そばの店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["うどん"],
    cuisines: ["うどん", "そば・親子丼", "そば・丼", "蕎麦"],
  },
  {
    id: "tonkatsu-tempura",
    name: "とんかつ・天ぷら・串揚げ",
    topic: "店舗一覧・新店",
    description:
      "池袋のとんかつ、牛かつ、天ぷら、天丼、串揚げの店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["とんかつ", "天ぷら"],
    cuisines: ["とんかつ", "牛かつ", "天ぷら", "天丼", "串揚げ", "串カツ"],
  },
  {
    id: "yoshoku",
    name: "洋食・ハンバーグ・ステーキ",
    topic: "店舗一覧・新店",
    description:
      "池袋の洋食店、ハンバーグ、ステーキ、オムライス、ドリアの店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["洋食", "ハンバーグ", "ステーキ"],
    cuisines: ["洋食", "ハンバーグ", "ステーキ", "オムライス", "ドリア"],
  },
  {
    id: "burger",
    name: "ハンバーガー・サンドイッチ",
    topic: "店舗一覧・新店",
    description:
      "池袋のハンバーガーショップとサンドイッチ専門店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["ハンバーガー", "サンドイッチ"],
    cuisines: ["ハンバーガー", "サンドイッチ"],
  },
  {
    id: "italian",
    name: "イタリアン・パスタ・ピザ",
    topic: "店舗一覧・新店",
    description:
      "池袋のイタリアン、パスタ、ピザの店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["イタリアン", "パスタ"],
    cuisines: ["イタリア", "パスタ", "スパゲッティ", "ピザ"],
  },
  {
    id: "washoku",
    name: "定食・和食",
    topic: "店舗一覧・新店",
    description:
      "ひとりでも入りやすい定食屋、おにぎり・だし茶漬け・丼の専門店、ホテルや高層階の日本料理まで。池袋の和食の店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["定食", "おにぎり"],
    cuisines: [
      "定食",
      "日本料理",
      "おにぎり",
      "茶漬け",
      "豚丼",
      "親子丼",
      "牛たん",
      "うなぎ",
    ],
  },
  {
    id: "ethnic",
    name: "カレー・韓国料理・タイ料理",
    topic: "店舗一覧・新店",
    description:
      "池袋のカレー、韓国料理、タイ料理、ハワイアンの店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["カレー", "韓国料理", "タイ料理"],
    cuisines: ["カレー", "韓国", "タイ料理", "ハワイ"],
  },
  {
    id: "nabe",
    name: "鍋・しゃぶしゃぶ・火鍋",
    topic: "店舗一覧・新店",
    description:
      "池袋で鍋料理が食べられる店をまとめています。中国各地の火鍋、しゃぶしゃぶ・すき焼き、博多もつ鍋の店の住所と営業時間を掲載。",
    keywords: ["火鍋", "しゃぶしゃぶ"],
    cuisines: ["火鍋", "しゃぶ", "もつ鍋"],
  },
  {
    id: "gyoza",
    name: "餃子・点心・小籠包",
    topic: "店舗一覧・新店",
    description:
      "池袋の餃子、点心・飲茶、小籠包の店の住所と営業時間、新店の情報をまとめています。",
    keywords: ["餃子", "小籠包"],
    cuisines: ["餃子", "点心", "飲茶", "小籠包"],
  },
]

/** A genre gets a page with this many articles, or this many listed shops. */
export const MIN_GENRE_ARTICLES = 2
export const MIN_GENRE_SHOPS = 3

const includesAny = (text: string, words: string[] = []) =>
  words.some((w) => text.includes(w))

/** Whether the article itself is about the genre, by title and tags. */
const isAboutGenre = (genre: GourmetGenre, article: Article) =>
  genre.exactTags?.some((t) => article.tags.includes(t)) ||
  includesAny(
    [article.shop?.cuisine ?? "", article.title, ...article.tags].join("\n"),
    genre.keywords
  )

/** Also true for guides that list at least one shop of the genre. */
export const genreMatches = (genre: GourmetGenre, article: Article) =>
  isAboutGenre(genre, article) ||
  [article.shop, ...(article.shops ?? [])].some(
    (s) =>
      s != null &&
      includesAny(s.cuisine, [...genre.keywords, ...(genre.cuisines ?? [])])
  )

/** Tags of articles whose shop has closed or is closed for a long period. */
const CLOSED_TAGS = ["閉店", "休業"]

/**
 * Shops of the genre from every shop and guide article, each once. A shop's
 * own article comes first because it has fuller facts than a guide.
 */
export const getGenreShops = (genre: GourmetGenre): ArticleShop[] => {
  const articles = getAllArticles().filter(
    (a) => !genre.shopTag || a.tags.includes(genre.shopTag)
  )
  const closed = new Set(
    getAllArticles()
      .filter((a) => a.shop && a.tags.some((t) => CLOSED_TAGS.includes(t)))
      .map((a) => a.shop!.name)
  )
  const shops = new Map<string, ArticleShop>()
  for (const s of [
    ...articles.flatMap((a) => (a.shop ? [a.shop] : [])),
    ...articles.flatMap((a) => a.shops ?? []),
  ])
    if (
      !shops.has(s.name) &&
      !closed.has(s.name) &&
      includesAny(s.cuisine, genre.cuisines)
    )
      shops.set(s.name, s)
  return [...shops.values()]
}

export const getGenreArticles = (genre: GourmetGenre): Article[] =>
  getAllArticles().filter((a) => genreMatches(genre, a))

let published: GourmetGenre[] | undefined

/** Genres with enough articles or shops to publish a page. */
export const getGourmetGenres = (): GourmetGenre[] =>
  (published ??= GOURMET_GENRES.filter(
    (g) =>
      getGenreArticles(g).length >= MIN_GENRE_ARTICLES ||
      getGenreShops(g).length >= MIN_GENRE_SHOPS
  ))

export const getGourmetGenreById = (id: string): GourmetGenre | undefined =>
  getGourmetGenres().find((g) => g.id === id)

/**
 * Published genres the article is about. Genres that only match one of many
 * shops in a guide are left out; a food-court guide would match nearly all.
 */
export const getGenresForArticle = (article: Article): GourmetGenre[] =>
  getGourmetGenres().filter((g) => isAboutGenre(g, article))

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
