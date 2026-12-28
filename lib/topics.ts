import {
  getAllArticles,
  getEventStatus,
  isEventArticle,
  type Article,
  type CategoryId,
  type EventArticle,
} from "./articles"

/**
 * Landing pages for searches the category pages are too broad for:
 * event themes (「池袋 コラボカフェ」「池袋 原画展」) under /events/ and works
 * or characters (「池袋 ちいかわ」) under /works/. Articles are matched
 * automatically, so a page fills up as articles are added.
 */
export type Topic = {
  /** URL segment under /events/ (themes) or /works/ (works). */
  id: string
  kind: "theme" | "work"
  name: string
  /** Page heading, e.g. 「池袋のコラボカフェ」. */
  heading: string
  description: string
  /** Category pages that link here. */
  categories: CategoryId[]
  /** Tested against the title, event name, venue and tags. */
  pattern: RegExp
  /** Article must also be in this category. */
  category?: CategoryId
  /** Articles whose title, event name, venue or tags match are left out. */
  exclude?: RegExp
}

export const EVENT_THEMES: Topic[] = [
  {
    id: "collab-cafe",
    kind: "theme",
    name: "コラボカフェ",
    heading: "池袋のコラボカフェ",
    description:
      "アニメイトカフェ、カプコンカフェ、BOX cafe&space、THEキャラCAFE、GiGOコラボカフェなど、池袋で開催されるアニメ・ゲーム・マンガのコラボカフェをまとめています。会期、店舗、予約の有無は各記事で確認できます。",
    categories: ["collab", "anime"],
    pattern: /カフェ|cafe|茶屋|コラボメニュー/i,
    category: "collab",
  },
  {
    id: "popup",
    kind: "theme",
    name: "POP UPストア",
    heading: "池袋のPOP UPストア・期間限定ショップ",
    description:
      "池袋PARCO・P'PARCO、アニメイト池袋本店、池袋ロフト、サンシャインシティなどで開かれるPOP UPストア、オンリーショップ、期間限定ショップをまとめています。",
    categories: ["collab", "anime"],
    pattern:
      /pop[-\s]?up (store|shop|in)|ポップアップ|popup|オンリーショップ|pop[-\s]?upストア|pop-up/i,
    exclude: /カフェ|cafe/i,
  },
  {
    id: "gengaten",
    kind: "theme",
    name: "原画展・アニメ展示会",
    heading: "池袋の原画展・アニメ展示会",
    description:
      "サンシャインシティ 展示ホール、アニメイト池袋本店のSpace Galleria、アニメ東京ステーション、トキワ荘マンガミュージアムなどで開かれる、アニメ・マンガの原画展、周年記念展、企画展をまとめています。",
    categories: ["anime", "art"],
    pattern:
      /原画|原作展|記念展|企画展|展覧会|展」|anniversary展|museum|ミュージアム/i,
    category: "anime",
    exclude: /pop[-\s]?up/i,
  },
  {
    id: "stage-live",
    kind: "theme",
    name: "舞台・ライブ・映画祭",
    heading: "池袋の舞台・ライブ・映画祭",
    description:
      "サンシャイン劇場、東京芸術劇場、東京建物 Brillia HALL、harevutai、池袋HUMAXシネマズなど、池袋の劇場・ホールで開かれるミュージカル、コンサート、ライブ、映画祭をまとめています。",
    categories: ["music", "art"],
    pattern:
      /ミュージカル|コンサート|3D LIVE|映画祭|劇場ツアー|フリーライブ|リリースイベント/i,
    // Community festivals that only have a concert among other programmes.
    exclude: /フェスタ|ひろばフェス|オープンデー/,
  },
  {
    id: "observatory-planetarium",
    kind: "theme",
    name: "展望台・プラネタリウム",
    heading: "池袋の展望台・プラネタリウムのイベント",
    description:
      "サンシャイン60展望台 てんぼうパークの観賞会や季節のイベント、コニカミノルタプラネタリウム満天の上映作品をまとめています。デートや雨の日のお出かけ先を探すときにも使えます。",
    categories: ["seasonal", "family", "art"],
    pattern: /展望台|プラネタリウム|てんぼうパーク/,
  },
  {
    id: "valentine",
    kind: "theme",
    name: "バレンタイン",
    heading: "池袋のバレンタイン・チョコレートイベント",
    description:
      "池袋で開かれるバレンタイン限定イベント、チョコレートの催事やスイーツブッフェ、バレンタインがテーマのコラボカフェやグッズをまとめています。",
    categories: ["seasonal", "gourmet"],
    pattern: /バレンタイン|チョコレート|ショコラ/,
  },
]

const work = (
  id: string,
  name: string,
  description: string,
  pattern: RegExp
): Topic => ({
  id,
  kind: "work",
  name,
  heading: `池袋の「${name}」イベント・グッズ情報`,
  description,
  categories: ["anime"],
  pattern,
})

export const WORKS: Topic[] = [
  work(
    "chiikawa",
    "ちいかわ",
    "サンシャインシティの「ちいかわパーク」のグリーティングや季節の企画、池袋PARCOの「ちいかわレストラン」、期間限定のPOP UPストアなど、池袋のちいかわ情報をまとめています。",
    /ちいかわ/
  ),
  work(
    "sanrio",
    "サンリオ",
    "サンリオアニメストアのコラボグッズ、期間限定ショップ、サイン会など、池袋で楽しめるサンリオキャラクターの情報をまとめています。",
    /サンリオ|ハローキティ|Hello Kitty|ポムポムプリン|シナモロール/
  ),
  work(
    "pokemon",
    "ポケモン",
    "ポケモンセンターメガトウキョーのあるサンシャインシティやルミネ池袋など、池袋で開かれるポケモンのイベント・スタンプラリーの情報をまとめています。",
    /ポケモン|Pokémon|ポケピース/
  ),
  work(
    "jujutsu-kaisen",
    "呪術廻戦",
    "アニメイト池袋本店のオンリーショップ、ホテルのコラボルーム、豊島区のデザインマンホールなど、池袋の『呪術廻戦』の情報をまとめています。",
    /呪術廻戦/
  ),
  work(
    "blue-archive",
    "ブルーアーカイブ",
    "サンシャイン水族館とのコラボやPOP UP STOREなど、池袋で開かれる『ブルーアーカイブ』（ブルアカ）のイベントをまとめています。",
    /ブルーアーカイブ/
  ),
  work(
    "blue-lock",
    "ブルーロック",
    "コラボカフェや描き下ろしグッズの販売など、池袋で開かれる『ブルーロック』のイベントをまとめています。",
    /ブルーロック/
  ),
  work(
    "kusuriya-no-hitorigoto",
    "薬屋のひとりごと",
    "コラボカフェや展望台でのコラボ企画など、池袋で開かれる『薬屋のひとりごと』のイベントをまとめています。",
    /薬屋のひとりごと/
  ),
  work(
    "bang-dream",
    "BanG Dream!",
    "サンシャイン水族館とのコラボやアニメイト池袋本店のフェアなど、池袋で開かれる『BanG Dream!』（バンドリ！）シリーズのイベントをまとめています。",
    /BanG Dream/
  ),
  work(
    "kamen-rider",
    "仮面ライダー",
    "サンシャインシティの展示会やサンシャイン劇場のミュージカルなど、池袋で開かれる仮面ライダーシリーズのイベントをまとめています。",
    /仮面ライダー/
  ),
  work(
    "reborn",
    "家庭教師ヒットマンREBORN!",
    "池袋ロフトや東武百貨店のPOP UP SHOPなど、池袋で開かれる『家庭教師ヒットマンREBORN!』のイベントをまとめています。",
    /REBORN!/
  ),
  work(
    "tomica",
    "トミカ・プラレール",
    "東武百貨店やサンシャインシティなど、池袋で開かれるトミカ・プラレールのイベントをまとめています。",
    /トミカ|TOMICA|プラレール/
  ),
  work(
    "hazbin-helluva",
    "ハズビン・ホテル／ヘルヴァ・ボス",
    "アニメイトカフェとのコラボや池袋PARCOのPOP UP SHOPなど、池袋で開かれる『ハズビン・ホテルへようこそ』『ヘルヴァ・ボス』のイベントをまとめています。",
    /ハズビン|ヘルヴァ|HELLUVA|HAZBIN/i
  ),
]

/**
 * Topics need this many articles to get a page. Ended events count, so a
 * published URL does not disappear when its events finish.
 */
export const MIN_TOPIC_ARTICLES = 2

export const topicMatches = (topic: Topic, article: Article): boolean => {
  const text = [
    article.title,
    article.event?.name ?? "",
    article.event?.venue ?? "",
    ...article.tags,
  ].join("\n")
  return (
    (!topic.category || article.categories.includes(topic.category)) &&
    // Themes list events; a work page also covers news such as 改装休業.
    (topic.kind === "work" || article.event != null) &&
    topic.pattern.test(text) &&
    !topic.exclude?.test(text)
  )
}

export const getTopicArticles = (topic: Topic): Article[] =>
  getAllArticles().filter((a) => topicMatches(topic, a))

let published: Topic[] | undefined

const getTopics = (): Topic[] =>
  (published ??= [...EVENT_THEMES, ...WORKS].filter(
    (t) => getTopicArticles(t).length >= MIN_TOPIC_ARTICLES
  ))

export const getEventThemes = (): Topic[] =>
  getTopics().filter((t) => t.kind === "theme")

export const getWorks = (): Topic[] =>
  getTopics().filter((t) => t.kind === "work")

export const topicPath = (topic: Topic): string =>
  topic.kind === "theme" ? `/events/${topic.id}/` : `/works/${topic.id}/`

export const getTopicsForArticle = (article: Article): Topic[] =>
  getTopics().filter((t) => topicMatches(t, article))

/** Published topic named exactly by this tag, e.g. 「ちいかわ」. */
export const getTopicForTag = (tag: string): Topic | undefined =>
  getTopics().find((t) => t.name === tag)

export const getTopicsForCategory = (category: CategoryId): Topic[] =>
  getTopics().filter((t) => t.categories.includes(category))

/** Ongoing and upcoming events of the topic, by start date. */
export const getTopicCurrentEvents = (
  topic: Topic,
  today: string
): EventArticle[] =>
  getTopicArticles(topic)
    .filter(isEventArticle)
    .filter((a) => getEventStatus(a.event, today) !== "ended")
    .sort(
      (a, b) =>
        a.event.startDate.localeCompare(b.event.startDate) || a.id - b.id
    )
