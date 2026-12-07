import {
  getAllArticles,
  getEventStatus,
  isEventArticle,
  type AreaId,
  type Article,
  type EventArticle,
} from "./articles"

export type Spot = {
  /** URL segment under /spots/. */
  id: string
  name: string
  /** Short name used in headings, e.g. 「東武百貨店」. */
  shortName: string
  /** What people search for, used in the page title, e.g. 「催事・イベント」. */
  topic: string
  area: AreaId
  address?: string
  description: string
  /**
   * Strings that identify the spot in an article's event venue, tags or
   * title. Matching is a plain substring test, so keep them specific.
   */
  match: string[]
}

/**
 * Major Ikebukuro venues that get a landing page. These target searches such
 * as 「サンシャインシティ イベント」 or 「東武百貨店 池袋 催事」, which the
 * area pages (east / west …) are too broad to rank for.
 */
export const SPOTS: Spot[] = [
  {
    id: "sunshine-city",
    name: "サンシャインシティ",
    shortName: "サンシャインシティ",
    topic: "イベント",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1",
    description:
      "展示ホール、噴水広場、サンシャイン水族館、サンシャイン60展望台 てんぼうパーク、プラネタリウム満天、ナンジャタウンなどが集まる池袋東口の複合施設。物産展やアニメ・ゲームの展示、リリースイベントが毎週のように開かれる。",
    match: [
      "サンシャインシティ",
      "サンシャイン60",
      "サンシャイン水族館",
      "てんぼうパーク",
      "ナンジャタウン",
      "プラネタリウム満天",
      "サンシャインシティプリンスホテル",
    ],
  },
  {
    id: "sunshine-city-alpa",
    name: "サンシャインシティ 専門店街アルパ",
    shortName: "アルパ",
    topic: "イベント・POP UP",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1",
    description:
      "サンシャインシティの専門店街。地下1階の噴水広場をはじめ、館内の広場や通路でキャラクターイベント、POP UP、物産フェア、季節の催しが開かれる。",
    match: [
      "専門店街アルパ",
      "アルパ1",
      "アルパ2",
      "アルパ3",
      "アルパB",
      "アルパ地下",
      "アルパ、",
      "アルパ（",
    ],
  },
  {
    id: "sunshine-city-fountain-plaza",
    name: "サンシャインシティ 噴水広場",
    shortName: "噴水広場",
    topic: "イベント・リリースイベント",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1 専門店街アルパ地下1階",
    description:
      "サンシャインシティ専門店街アルパ地下1階の吹き抜けステージ。アーティストのリリースイベントやサイン会、キャラクターのグリーティング、セレモニーなどが連日のように開かれる。",
    match: ["噴水広場"],
  },
  {
    id: "sunshine-city-exhibition-hall",
    name: "サンシャインシティ 展示ホール",
    shortName: "展示ホール",
    topic: "イベント・展示会",
    area: "sunshine",
    description:
      "サンシャインシティのワールドインポートマートビルと文化会館ビルにある展示ホールA〜D。全国の物産展、アニメ・マンガの展覧会、即売会や体験型イベントの会場になる。",
    match: ["展示ホール"],
  },
  {
    id: "sunshine-aquarium",
    name: "サンシャイン水族館",
    shortName: "サンシャイン水族館",
    topic: "イベント・特別展",
    area: "sunshine",
    description:
      "サンシャインシティ ワールドインポートマートビル屋上にある都市型水族館。季節の特別展やアニメ・ゲームとのコラボイベントを定期的に開催している。",
    match: ["サンシャイン水族館"],
  },
  {
    id: "tenbou-park",
    name: "サンシャイン60展望台 てんぼうパーク",
    shortName: "てんぼうパーク",
    topic: "イベント",
    area: "sunshine",
    description:
      "サンシャイン60の60階、海抜251mにある展望台。芝生エリアのある「公園」がテーマで、季節イベントやコラボ企画、初日の出の特別営業などを行う。",
    match: ["てんぼうパーク", "サンシャイン60展望台"],
  },
  {
    id: "namjatown",
    name: "ナンジャタウン",
    shortName: "ナンジャタウン",
    topic: "コラボ・イベント",
    area: "sunshine",
    address:
      "東京都豊島区東池袋3-1-3 サンシャインシティ ワールドインポートマートビル2F",
    description:
      "サンシャインシティにあるバンダイナムコの屋内型テーマパーク。アニメ・ゲームとのコラボイベントやアトラクション、季節の企画を次々に開催している。",
    match: ["ナンジャタウン"],
  },
  {
    id: "planetarium-manten",
    name: "コニカミノルタプラネタリウム満天",
    shortName: "プラネタリウム満天",
    topic: "上映・イベント",
    area: "sunshine",
    address:
      "東京都豊島区東池袋3-1-3 サンシャインシティ ワールドインポートマートビル屋上",
    description:
      "サンシャインシティ ワールドインポートマートビル屋上のプラネタリウム。季節の新作プログラムやヒーリング作品、アーティストやアニメとのコラボ上映を行う。",
    match: ["満天"],
  },
  {
    id: "bandai-namco-cross-store-tokyo",
    name: "バンダイナムコ Cross Store 東京",
    shortName: "Cross Store 東京",
    topic: "POP UP・イベント",
    area: "sunshine",
    description:
      "サンシャインシティ ワールドインポートマートビル3階にあるバンダイナムコの大型ショップ。アニメ・ゲーム作品の体験型イベントやPOP UPを入れ替わりで開催している。",
    match: ["Cross Store"],
  },
  {
    id: "sunshine-city-prince-hotel",
    name: "サンシャインシティプリンスホテル",
    shortName: "プリンスホテル",
    topic: "コラボ・スイーツビュッフェ",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1-5",
    description:
      "サンシャインシティ内のホテル。レストランでのスイーツビュッフェや、アニメ・ゲームとのコラボルーム・コラボメニューを定期的に展開している。",
    match: ["サンシャインシティプリンスホテル", "IKEPRI"],
  },
  {
    id: "sunshine-city-alta",
    name: "サンシャインシティアルタ",
    shortName: "サンシャインシティアルタ",
    topic: "POP UP・イベント",
    area: "sunshine",
    description:
      "サンシャインシティ内の商業ゾーン。1階のイベントスペースでゲーム・キャラクターのPOP UPなどが開かれる。",
    match: ["サンシャインシティアルタ"],
  },
  {
    id: "chiikawa-park",
    name: "ちいかわパーク",
    shortName: "ちいかわパーク",
    topic: "イベント",
    area: "sunshine",
    description:
      "サンシャインシティ アネックスにある「ちいかわ」の常設施設。季節ごとの限定イベントやグッズを展開している。",
    match: ["ちいかわパーク"],
  },
  {
    id: "ancient-orient-museum",
    name: "古代オリエント博物館",
    shortName: "古代オリエント博物館",
    topic: "企画展",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1-4 サンシャインシティ文化会館ビル7階",
    description:
      "サンシャインシティ文化会館ビル7階の博物館。西アジア・エジプトなど古代オリエントの考古資料を収蔵し、テーマを変えて企画展を開催している。",
    match: ["古代オリエント博物館"],
  },
  {
    id: "tobu-ikebukuro",
    name: "東武百貨店 池袋本店",
    shortName: "東武百貨店",
    topic: "催事・物産展",
    area: "west",
    address: "東京都豊島区西池袋1-1-25",
    description:
      "池袋駅西口に直結する百貨店。8階催事場ではパン祭や各地の物産展、ポップアップストアなどの催事が週替わりで開かれる。",
    match: ["東武百貨店", "池袋東武"],
  },
  {
    id: "seibu-ikebukuro",
    name: "西武池袋本店",
    shortName: "西武池袋本店",
    topic: "催事・イベント",
    area: "east",
    address: "東京都豊島区南池袋1-28-1",
    description:
      "池袋駅東口に直結する百貨店。催事やフロアリニューアルのほか、別館の三省堂書店 池袋本店ではマンガ・アニメのPOP UPも開かれる。",
    match: ["西武池袋本店", "三省堂書店 池袋本店"],
  },
  {
    id: "ikebukuro-parco",
    name: "池袋PARCO・P'PARCO",
    shortName: "池袋PARCO",
    topic: "POP UP・イベント",
    area: "east",
    address: "東京都豊島区南池袋1-28-2",
    description:
      "池袋駅東口の池袋PARCO本館と別館P'PARCO。アニメ・キャラクターのPOP UP STOREやタイアップ企画が数多く開かれる。",
    match: ["池袋PARCO", "池袋パルコ", "P'PARCO"],
  },
  {
    id: "animate-ikebukuro",
    name: "アニメイト池袋本店",
    shortName: "アニメイト池袋本店",
    topic: "POP UP・フェア",
    area: "east",
    address: "東京都豊島区東池袋1-20-7",
    description:
      "乙女ロード近くにある世界最大級のアニメショップ。上階のイベントスペースでは作品ごとのPOP UPやフェア、描き下ろしグッズの販売が続く。",
    match: ["アニメイト池袋本店"],
  },
  {
    id: "junkudo-ikebukuro",
    name: "ジュンク堂書店 池袋本店",
    shortName: "ジュンク堂書店",
    topic: "POP UP・フェア",
    area: "east",
    address: "東京都豊島区南池袋2-15-5",
    description:
      "池袋駅東口の大型書店。マンガ・アニメ・ゲーム作品のPOP UPやフェア、サイン会などを開催している。",
    match: ["ジュンク堂書店 池袋本店", "ジュンク堂書店池袋本店"],
  },
  {
    id: "pop-culture-style-ikebukuro",
    name: "POP Culture Style IKEBUKURO",
    shortName: "POP Culture Style",
    topic: "POP UP",
    area: "east",
    address: "東京都豊島区東池袋1-14-1 池袋スクエア",
    description:
      "池袋駅東口の池袋スクエアにあるPOP UPスペース。アニメや展覧会と連動したPOP UP STOREが短期間で入れ替わる。",
    match: ["POP Culture Style IKEBUKURO"],
  },
  {
    id: "grandscape-ikebukuro",
    name: "グランドスケープ池袋",
    shortName: "グランドスケープ池袋",
    topic: "コラボカフェ",
    area: "east",
    description:
      "池袋駅東口の複合ビル。THEキャラCAFEやカプコンカフェが入り、アニメ・ゲームのコラボカフェが入れ替わりで開かれる。",
    match: ["グランドスケープ池袋"],
  },
  {
    id: "humax-cinemas-ikebukuro",
    name: "池袋HUMAXシネマズ",
    shortName: "HUMAXシネマズ",
    topic: "上映・イベント",
    area: "east",
    description:
      "池袋駅東口のシネマコンプレックス。新作のほか、特集上映や映画祭、舞台挨拶つきの上映を行う。",
    match: ["HUMAXシネマズ"],
  },
  {
    id: "gigo-ikebukuro",
    name: "GiGO池袋",
    shortName: "GiGO池袋",
    topic: "コラボカフェ・イベント",
    area: "east",
    description:
      "池袋駅東口のGiGO各店。GiGOコラボカフェではアニメ・ゲームのコラボメニューや描き下ろしグッズの企画が入れ替わりで開かれる。",
    match: ["GiGO"],
  },
  {
    id: "tower-records-cafe-ikebukuro",
    name: "TOWER RECORDS CAFE 池袋店",
    shortName: "タワレコカフェ池袋",
    topic: "コラボカフェ",
    area: "east",
    description:
      "タワーレコードが運営するカフェの池袋店。アーティストやアニメとのコラボメニューを期間限定で提供している。",
    match: ["TOWER RECORDS CAFE 池袋"],
  },
  {
    id: "tokyo-geigeki",
    name: "東京芸術劇場",
    shortName: "東京芸術劇場",
    topic: "公演・イベント",
    area: "west",
    address: "東京都豊島区西池袋1-8-1",
    description:
      "池袋西口公園に面した劇場・コンサートホール。演劇やコンサートのほか、劇場ツアーやワークショップなど一般参加できる企画もある。",
    match: ["東京芸術劇場"],
  },
  {
    id: "ikebukuro-west-gate-park",
    name: "池袋西口公園（グローバルリング）",
    shortName: "池袋西口公園",
    topic: "イベント",
    area: "west",
    address: "東京都豊島区西池袋1-8-26",
    description:
      "野外劇場「グローバルリングシアター」がある池袋西口の公園。音楽フェスやマルシェ、地域のお祭りの会場になる。",
    match: ["池袋西口公園", "グローバルリング"],
  },
  {
    id: "hareza-ikebukuro",
    name: "Hareza池袋・中池袋公園",
    shortName: "Hareza池袋",
    topic: "イベント",
    area: "east",
    description:
      "劇場・ホール・シネコンが集まるHareza池袋と、隣接する中池袋公園。アニメのコラボ企画や公園でのイベントがよく開かれる。",
    match: ["Hareza", "ハレザ", "中池袋公園", "としま区民センター"],
  },
  {
    id: "anime-tokyo-station",
    name: "アニメ東京ステーション",
    shortName: "アニメ東京ステーション",
    topic: "企画展・イベント",
    area: "east",
    description:
      "日本のアニメの歴史と最新作を紹介する池袋の施設。人気作品の企画展や上映会、ワークショップを開催している。",
    match: ["アニメ東京ステーション"],
  },
  {
    id: "lumine-ikebukuro",
    name: "ルミネ池袋",
    shortName: "ルミネ池袋",
    topic: "イベント・POP UP",
    area: "west",
    address: "東京都豊島区西池袋1-11-1",
    description:
      "池袋駅西口に直結する駅ビル。キャラクターとのタイアップ企画やスタンプラリー、POP UPを季節ごとに展開する。",
    match: ["ルミネ池袋"],
  },
  {
    id: "hotel-metropolitan-tokyo-ikebukuro",
    name: "ホテルメトロポリタン 池袋",
    shortName: "ホテルメトロポリタン",
    topic: "コラボルーム・ブッフェ",
    area: "west",
    address: "東京都豊島区西池袋1-6-1",
    description:
      "池袋駅西口のホテル。キャラクターとのコンセプトルームや、季節のスイーツ・ブッフェ企画を行う。",
    match: ["ホテルメトロポリタン"],
  },
  {
    id: "rikkyo-university",
    name: "立教大学 池袋キャンパス",
    shortName: "立教大学",
    topic: "イベント・公開講座",
    area: "west",
    address: "東京都豊島区西池袋3-34-1",
    description:
      "池袋駅西口から徒歩約7分のキャンパス。赤レンガの校舎とクリスマスのイルミネーションで知られ、一般向けのオープンデーやコンサートを開く。",
    match: ["立教大学"],
  },
  {
    id: "tokiwaso",
    name: "トキワ荘マンガミュージアム・トキワ荘通り",
    shortName: "トキワ荘",
    topic: "企画展・イベント",
    area: "tokiwaso",
    description:
      "手塚治虫らが暮らしたアパートを再現した豊島区立トキワ荘マンガミュージアムと、南長崎のトキワ荘通り周辺。マンガ家の企画展や昭和レトロのイベントが開かれる。",
    match: ["トキワ荘"],
  },
  {
    id: "mejiro-garden",
    name: "豊島区立目白庭園",
    shortName: "目白庭園",
    topic: "イベント・ライトアップ",
    area: "mejiro",
    address: "東京都豊島区目白3-20-18",
    description:
      "JR目白駅から徒歩5分の池泉回遊式の日本庭園。数寄屋造りの「赤鳥庵」での催しや、秋の紅葉ライトアップが人気。",
    match: ["目白庭園"],
  },
  {
    id: "jiyu-gakuen-myonichikan",
    name: "自由学園明日館",
    shortName: "自由学園明日館",
    topic: "イベント・公開",
    area: "mejiro",
    address: "東京都豊島区西池袋2-31-3",
    description:
      "フランク・ロイド・ライトが設計した重要文化財の校舎。見学のほか、コンサートや結婚式、季節の特別公開が行われる。",
    match: ["明日館"],
  },
  {
    id: "kitte-museum",
    name: "切手の博物館",
    shortName: "切手の博物館",
    topic: "企画展",
    area: "mejiro",
    address: "東京都豊島区目白1-4-23",
    description:
      "JR目白駅から徒歩3分の切手専門の博物館。動物や乗り物などテーマ別の企画展を数か月ごとに入れ替え、ミュージアムショップでは切手グッズも扱う。",
    match: ["切手の博物館"],
  },
]

/** Spots need at least this many articles to get a page (avoid thin pages). */
export const MIN_SPOT_ARTICLES = 2

const haystack = (a: Article) =>
  [a.event?.venue ?? "", a.title, ...a.tags].join("\n")

export const spotMatches = (spot: Spot, article: Article) => {
  if (article.tags.includes(spot.shortName)) return true
  const text = haystack(article)
  return spot.match.some((m) => text.includes(m))
}

export const getSpotArticles = (spot: Spot): Article[] =>
  getAllArticles().filter((a) => spotMatches(spot, a))

/** Spots with enough articles to publish a page. */
export const getSpots = (): Spot[] =>
  SPOTS.filter((s) => getSpotArticles(s).length >= MIN_SPOT_ARTICLES)

export const getSpotById = (id: string): Spot | undefined =>
  getSpots().find((s) => s.id === id)

/**
 * The most specific published spot for an article: the one whose match
 * strings appear in the event venue first, preferring later (narrower)
 * entries such as 展示ホール over サンシャインシティ.
 */
export const getSpotForArticle = (article: Article): Spot | undefined => {
  const spots = getSpots()
  const venue = article.event?.venue ?? ""
  const byVenue = spots.filter((s) => s.match.some((m) => venue.includes(m)))
  if (byVenue.length > 0) return byVenue[byVenue.length - 1]
  return spots.filter((s) => spotMatches(s, article)).at(-1)
}

/** Narrowest published spot whose match strings include this exact tag. */
export const getSpotForTag = (tag: string): Spot | undefined =>
  getSpots()
    .filter((s) => s.match.includes(tag) || s.shortName === tag)
    .at(-1)

/** Ongoing and upcoming events at the spot, ongoing first, by start date. */
export const getSpotCurrentEvents = (
  spot: Spot,
  today: string
): EventArticle[] =>
  getSpotArticles(spot)
    .filter(isEventArticle)
    .filter((a) => getEventStatus(a.event, today) !== "ended")
    .sort(
      (a, b) =>
        a.event.startDate.localeCompare(b.event.startDate) || a.id - b.id
    )
