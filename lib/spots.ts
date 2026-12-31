import {
  getAllArticles,
  getEventStatus,
  isEventArticle,
  type AreaId,
  type Article,
  type ArticleShop,
  type EventArticle,
} from "./articles"
import { GOURMET_SPOTS } from "./gourmet-spots"
import { SPOT_INFO, type SpotInfo } from "./spot-info"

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
  /** Words linked to the spot page in article bodies. Defaults to match. */
  linkTerms?: string[]
  /** The spot this one is inside, e.g. 噴水広場 → 専門店街アルパ. */
  parent?: string
  /** Marks a single restaurant or shop whose articles carry no shop record. */
  isShop?: boolean
}

/**
 * Major Ikebukuro venues that get a landing page. These target searches such
 * as 「サンシャインシティ イベント」 or 「東武百貨店 池袋 催事」, which the
 * area pages (east / west …) are too broad to rank for.
 */
export const SPOTS: Spot[] = [
  {
    id: "sunshine-city",
    linkTerms: ["サンシャインシティ"],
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
    linkTerms: ["専門店街アルパ"],
    parent: "sunshine-city",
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
    parent: "sunshine-city-alpa",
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
    linkTerms: ["展示ホール"],
    parent: "sunshine-city",
    name: "サンシャインシティ 展示ホール",
    shortName: "展示ホール",
    topic: "イベント・展示会",
    area: "sunshine",
    address:
      "東京都豊島区東池袋3-1 サンシャインシティ ワールドインポートマートビル・文化会館ビル",
    description:
      "サンシャインシティのワールドインポートマートビルと文化会館ビルにある展示ホールA〜D。全国の物産展、アニメ・マンガの展覧会、即売会や体験型イベントの会場になる。",
    match: ["展示ホール"],
  },
  {
    id: "sunshine-aquarium",
    parent: "sunshine-city",
    name: "サンシャイン水族館",
    shortName: "サンシャイン水族館",
    topic: "イベント・特別展",
    area: "sunshine",
    address:
      "東京都豊島区東池袋3-1 サンシャインシティ ワールドインポートマートビル屋上",
    description:
      "サンシャインシティ ワールドインポートマートビル屋上にある都市型水族館。季節の特別展やアニメ・ゲームとのコラボイベントを定期的に開催している。",
    match: ["サンシャイン水族館"],
  },
  {
    id: "tenbou-park",
    parent: "sunshine-city",
    name: "サンシャイン60展望台 てんぼうパーク",
    shortName: "てんぼうパーク",
    topic: "イベント",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1 サンシャインシティ サンシャイン60 60階",
    description:
      "サンシャイン60の60階、海抜251mにある展望台。芝生エリアのある「公園」がテーマで、季節イベントやコラボ企画、初日の出の特別営業などを行う。",
    match: ["てんぼうパーク", "サンシャイン60展望台"],
  },
  {
    id: "namjatown",
    parent: "sunshine-city",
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
    linkTerms: ["プラネタリウム満天", "プラネタリウム 満天"],
    parent: "sunshine-city",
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
    linkTerms: ["バンダイナムコ Cross Store 東京", "Cross Store"],
    parent: "sunshine-city",
    name: "バンダイナムコ Cross Store 東京",
    shortName: "Cross Store 東京",
    topic: "POP UP・イベント",
    area: "sunshine",
    address:
      "東京都豊島区東池袋3-1-3 サンシャインシティ ワールドインポートマートビル3F",
    description:
      "サンシャインシティ ワールドインポートマートビル3階にあるバンダイナムコの大型ショップ。アニメ・ゲーム作品の体験型イベントやPOP UPを入れ替わりで開催している。",
    match: ["Cross Store"],
  },
  {
    id: "sunshine-city-prince-hotel",
    parent: "sunshine-city",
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
    parent: "sunshine-city",
    name: "サンシャインシティアルタ",
    shortName: "サンシャインシティアルタ",
    topic: "POP UP・イベント",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1-1",
    description:
      "サンシャインシティ内の商業ゾーン。1階のイベントスペースでゲーム・キャラクターのPOP UPなどが開かれる。",
    match: ["サンシャインシティアルタ"],
  },
  {
    id: "chiikawa-park",
    parent: "sunshine-city",
    name: "ちいかわパーク",
    shortName: "ちいかわパーク",
    topic: "イベント",
    area: "sunshine",
    address: "東京都豊島区東池袋3-3-5 サンシャインシティ アネックスB1F・1F",
    description:
      "サンシャインシティ アネックスにある「ちいかわ」の常設施設。季節ごとの限定イベントやグッズを展開している。",
    match: ["ちいかわパーク"],
  },
  {
    id: "ancient-orient-museum",
    parent: "sunshine-city",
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
    id: "ichikakuya-sunshine-alta",
    parent: "sunshine-city-alta",
    name: "壱角家 サンシャインシティアルタ店",
    shortName: "壱角家 アルタ店",
    topic: "ラーメン",
    area: "sunshine",
    address: "東京都豊島区東池袋3-1-3 サンシャインシティアルタ B1F",
    description:
      "サンシャインシティアルタ地下1階の横浜家系ラーメン店。全40席で、「油そば総本店」「情熱のすためしどんどん」とのコラボ店舗。",
    match: ["壱角家 サンシャインシティアルタ店"],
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
      "池袋駅東口に直結する百貨店。催事やフロアリニューアルの話題が多い。別館でマンガ・アニメのPOP UPを開いてきた三省堂書店 池袋本店は、2026年12月31日で営業を終了。",
    match: ["西武池袋本店", "三省堂書店 池袋本店"],
  },
  {
    id: "ikebukuro-loft",
    name: "池袋ロフト",
    shortName: "池袋ロフト",
    topic: "POP UP・イベント",
    area: "east",
    address: "東京都豊島区南池袋1-28-1",
    description:
      "池袋駅東口にある生活雑貨店ロフトの池袋の店舗。11階の売場などで、アニメ作品の描き下ろしグッズを先行販売するPOP UP STOREが開かれる。",
    match: ["池袋ロフト"],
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
    address: "東京都豊島区東池袋1-30-3",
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
    address:
      "東京都豊島区東池袋1-22-10 ヒューマックスパビリオン 池袋サンシャイン60通り 6F・8F",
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
    address: "東京都豊島区南池袋2-22-1",
    description:
      "タワーレコードが運営するカフェの池袋店。アーティストやアニメとのコラボメニューを期間限定で提供している。",
    match: ["TOWER RECORDS CAFE 池袋"],
  },
  {
    id: "rokurinsha-ikebukuro",
    parent: "links-ikebukuro",
    name: "六厘舎 池袋店",
    shortName: "六厘舎",
    topic: "ラーメン",
    area: "east",
    address: "東京都豊島区南池袋1-28-1 ヨドバシHDビル8F",
    description:
      "つけめんで知られる六厘舎の池袋店。ヨドバシHD池袋ビル8階にあり、つけめんと中華そばを提供する。",
    match: ["六厘舎"],
  },
  {
    id: "bankara-ikebukuro-honten",
    name: "東京豚骨拉麺ばんから 池袋本店",
    shortName: "ばんから 池袋本店",
    topic: "ラーメン",
    area: "east",
    address: "東京都豊島区南池袋1-17-3 第2南池袋I-Nビル 1F",
    description:
      "西武線池袋駅南口から徒歩30秒の豚骨ラーメン店。看板の「ばんからラーメン」のほか、とんこつ、つけ麺、中華そば、旭川味噌、担々麺などを出す。年中無休。",
    match: ["ばんから 池袋本店"],
  },
  {
    id: "bankara-ikebukuro-higashiguchi",
    name: "東京豚骨拉麺ばんから 池袋東口店",
    shortName: "ばんから 池袋東口店",
    topic: "ラーメン",
    area: "east",
    address: "東京都豊島区東池袋1-13-4 第一坂田ビル",
    description:
      "池袋駅東口から徒歩3分の豚骨ラーメン店。朝5時まで営業し、年中無休。",
    match: ["ばんから 池袋東口店"],
  },
  {
    id: "ichikakuya-ikebukuro-higashiguchi",
    name: "壱角家 池袋東口店",
    shortName: "壱角家 池袋東口店",
    topic: "ラーメン",
    area: "east",
    address: "東京都豊島区東池袋1-13-12 大石ビル 1F・2F",
    description:
      "池袋駅東口の横浜家系ラーメン店。全10席で、翌3時まで営業する「油そば総本店」とのコラボ店舗。",
    match: ["壱角家 池袋東口店"],
  },
  {
    id: "ichikakuya-sunshine-dori",
    name: "壱角家 サンシャイン通り店",
    shortName: "壱角家 サンシャイン通り店",
    topic: "ラーメン",
    area: "east",
    address: "東京都豊島区東池袋1-22-14",
    description:
      "サンシャイン60通りにある横浜家系ラーメン店。1・2階で全41席の「油そば総本店」とのコラボ店舗。",
    match: ["壱角家 サンシャイン通り店"],
  },
  {
    id: "mikuni-koji",
    name: "美久仁小路",
    shortName: "美久仁小路",
    topic: "飲み屋横丁",
    area: "east",
    address: "東京都豊島区東池袋1-23",
    description:
      "池袋駅東口から徒歩6分ほど、サンシャイン60通りの裏手にある飲み屋横丁。駅前の闇市が区画整理で撤去された際に移ってきた店が形づくった路地で、居酒屋や小料理店、バー、スナックが軒を連ねる。",
    match: ["美久仁小路"],
  },
  {
    id: "zubora-mikuni-koji",
    parent: "mikuni-koji",
    name: "ずぼら",
    shortName: "ずぼら",
    topic: "居酒屋",
    area: "east",
    address: "東京都豊島区東池袋1-23-11 小野ビル1F",
    description:
      "美久仁小路の最古参とされる居酒屋・食堂。昼は定食、夜は海鮮などの酒肴で飲める。",
    match: ["ずぼら"],
  },
  {
    id: "fukuro-mikuni-koji",
    parent: "mikuni-koji",
    name: "大衆酒場 ふくろ 美久仁小路店",
    shortName: "ふくろ 美久仁小路店",
    topic: "大衆酒場",
    area: "east",
    address: "東京都豊島区東池袋1-23-12",
    description:
      "池袋の大衆酒場「ふくろ」の美久仁小路店。1階のコの字カウンターのほか座敷と2階席があり、鉄鍋で出す肉豆腐などで飲める。",
    match: ["ふくろ 美久仁小路店"],
  },
  {
    id: "ebi-to-baniku-to-nihonshu-mikuni-koji",
    parent: "mikuni-koji",
    name: "えびと馬肉と日本酒 池袋美久仁小路店",
    shortName: "えびと馬肉と日本酒",
    topic: "居酒屋",
    area: "east",
    address: "東京都豊島区東池袋1-23-11",
    description:
      "海老料理と馬肉、日本酒を看板にした居酒屋。深夜まで営業し、全席喫煙可。",
    match: ["えびと馬肉と日本酒"],
  },
  {
    id: "kanpo-wagyu-kaki-goya-mikuni-koji",
    parent: "mikuni-koji",
    name: "漢方和牛とかき小屋 池袋美久仁小路店",
    shortName: "漢方和牛とかき小屋",
    topic: "牡蠣・日本酒",
    area: "east",
    address: "東京都豊島区東池袋1-23-11",
    description:
      "牡蠣と仙台牛の漢方和牛、30種類近い日本酒をそろえる立ち飲みスタイルの牡蠣小屋。",
    match: ["漢方和牛とかき小屋 池袋美久仁小路店"],
  },
  {
    id: "kusano-mikuni-koji",
    parent: "mikuni-koji",
    name: "和酒蕎宴 くさの",
    shortName: "くさの",
    topic: "日本酒・蕎麦",
    area: "east",
    address: "東京都豊島区東池袋1-23-11",
    description:
      "カウンターの小さな酒場で、日本酒と手打ち蕎麦、セルフで取るおでんが名物。2階に座敷がある。",
    match: ["和酒蕎宴 くさの"],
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
    linkTerms: ["Hareza池袋", "中池袋公園", "としま区民センター"],
    name: "Hareza池袋・中池袋公園",
    shortName: "Hareza池袋",
    topic: "イベント",
    area: "east",
    address: "東京都豊島区東池袋1-19-1",
    description:
      "劇場・ホール・シネコンが集まるHareza池袋と、隣接する中池袋公園。アニメのコラボ企画や公園でのイベントがよく開かれる。",
    match: ["Hareza", "ハレザ", "中池袋公園", "としま区民センター"],
  },
  {
    id: "harevutai",
    parent: "hareza-ikebukuro",
    name: "harevutai",
    shortName: "harevutai",
    topic: "ライブ・イベント",
    area: "east",
    address: "東京都豊島区東池袋1-19-1 Hareza池袋1F",
    description:
      "Hareza池袋1階にある、ポニーキャニオン運営の約500人収容のライブ劇場。透過スクリーンと配信設備を常設し、バーチャルシンガーの3Dライブなどが開かれる。",
    match: ["harevutai"],
  },
  {
    id: "anime-tokyo-station",
    name: "アニメ東京ステーション",
    shortName: "アニメ東京ステーション",
    topic: "企画展・イベント",
    area: "east",
    address: "東京都豊島区南池袋2-25-5 藤久ビル東五号館 B1F〜2F",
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
    id: "ike-biz",
    linkTerms: ["としま産業振興プラザ"],
    name: "としま産業振興プラザ（IKE・Biz）",
    shortName: "IKE・Biz",
    topic: "イベント",
    area: "west",
    address: "東京都豊島区西池袋2-37-4",
    description:
      "池袋駅の南西、西池袋2丁目にある豊島区の施設。7階に区立郷土資料館があり、特産品販売やコンサートでにぎわう「イケビズフェスタ」などが開かれる。",
    match: ["としま産業振興プラザ", "IKE・Biz"],
  },
  {
    id: "ichikakuya-ikebukuro-nishiguchi",
    name: "壱角家 池袋西口店",
    shortName: "壱角家 池袋西口店",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋1-26-5 新光第2ビル 1F～4F",
    description:
      "池袋駅西口の横浜家系ラーメン店。24時間営業で、1〜3階に全69席の「油そば総本店」とのコラボ店舗。",
    match: ["壱角家 池袋西口店"],
  },
  {
    id: "kairikiya-ikebukuro-nishiguchi",
    name: "京都北白川ラーメン魁力屋 池袋西口店",
    shortName: "魁力屋 池袋西口店",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋1-34-4 共栄ビル1～3階",
    description:
      "京都北白川ラーメン魁力屋の池袋西口店。1〜3階の路面店で、深夜3時（27時）まで営業する。",
    match: ["魁力屋 池袋西口店"],
  },
  {
    id: "ganja-underground-ramen-ikebukuro",
    name: "UNDERGROUND RAMEN 頑者 池袋",
    shortName: "頑者 池袋",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋1-1-30 東武ホープセンター内",
    description:
      "川越の頑者グループが東京に初出店した店。池袋駅西口地下の東武ホープセンター内にあり、極太自家製麺のつけめんとラーメンを出す。",
    match: ["頑者"],
  },
  {
    id: "tonchin-ikebukuro-nishiguchi",
    name: "屯ちん 池袋西口店",
    shortName: "屯ちん 池袋西口店",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋1-27-1 1F",
    description:
      "東京豚骨ラーメンの屯ちんの池袋西口店。池袋駅西口の近くで深夜まで営業している。",
    match: ["屯ちん 池袋西口店"],
  },
  {
    id: "kannana-tosakko-ramen",
    name: "環七土佐っ子ラーメン",
    shortName: "土佐っ子ラーメン",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋1-39-4 佐久間ビル 1F",
    description:
      "1980年代に流行した背脂チャッチャ系のラーメンで知られる、池袋駅西口近くの店。",
    match: ["土佐っ子ラーメン"],
  },
  {
    id: "menya-hulu-lu",
    name: "麺屋 Hulu-lu",
    shortName: "麺屋 Hulu-lu",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区池袋2-60-7",
    description:
      "池袋西口の北側にあるハワイアンなラーメン店。鶏ベースのスープと自家製麺で、曜日ごとの限定メニューがある。",
    match: ["Hulu-lu"],
  },
  {
    id: "kissui-ikebukuro-honten",
    name: "秋刀魚中華そば 生粋 池袋本店",
    shortName: "生粋 池袋本店",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区池袋2-12-1 大晃第二ビル 1F",
    description:
      "秋刀魚のだしを使ったスープのラーメン店。池袋駅西口の北側、池袋2丁目にある。",
    match: ["生粋 池袋本店"],
  },
  {
    id: "mendokoro-growth",
    name: "麺処グロース",
    shortName: "麺処グロース",
    topic: "ラーメン",
    area: "west",
    address: "東京都豊島区西池袋3-4-2",
    description: "西池袋3丁目の住宅街にある隠れ家的なラーメン店。",
    match: ["麺処グロース"],
  },
  {
    id: "tokiwaso",
    name: "トキワ荘マンガミュージアム・トキワ荘通り",
    shortName: "トキワ荘",
    topic: "企画展・イベント",
    area: "tokiwaso",
    address: "東京都豊島区南長崎3-9-22",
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
  {
    id: "zoshigaya-missionary-museum",
    name: "雑司が谷旧宣教師館",
    shortName: "雑司が谷旧宣教師館",
    topic: "イベント・公開",
    area: "citywide",
    address: "東京都豊島区雑司が谷1-25-5",
    description:
      "アメリカ人宣教師マッケーレブの住まいだった洋館を公開する、豊島区の施設。クリスマスの飾りつけや、夜間開館とギャラリートークの「ナイトミュージアム」なども行う。",
    match: ["雑司が谷旧宣教師館"],
  },
  {
    id: "yugi-shokufu",
    name: "友誼食府",
    shortName: "友誼食府",
    topic: "中華フードコート",
    area: "west",
    address: "東京都豊島区西池袋1-28-6 大和産業ビル4階",
    description:
      "2019年11月に開業した中華フードコート。中国食材スーパー「友誼商店」と同じフロアにあり、四川、上海、台湾などの料理が集まる。",
    match: ["友誼食府"],
  },
  {
    id: "shokufu-shoen",
    name: "食府書苑",
    shortName: "食府書苑",
    topic: "中華フードコート",
    area: "west",
    address: "東京都豊島区西池袋1-28-6 大和産業ビル2階",
    description:
      "中国語書籍の書店の一角にある中華フードコート。西安のビャンビャン麺や雲南料理などを出す。",
    match: ["食府書苑"],
  },
  {
    id: "futto-shaochichen",
    name: "沸騰小吃城",
    shortName: "沸騰小吃城",
    topic: "中華フードコート",
    area: "west",
    address: "東京都豊島区西池袋1-43-7 3階",
    description:
      "福建、東北、四川、湖南など中国各地の屋台料理が集まる全70席の中華フードコート。テーブルのQRコードから注文する。",
    match: ["沸騰小吃城"],
  },
  {
    id: "tokujungen-ikebukuro",
    name: "徳順源モンゴル料理",
    shortName: "徳順源モンゴル料理",
    topic: "モンゴル料理",
    area: "east",
    address: "東京都豊島区東池袋1-5-7 ヤマダデンキ LABI池袋本店7階",
    description:
      "1931年創業の内モンゴルの老舗の日本1号店。看板の花焼売や羊料理を出し、夜は馬頭琴などの生演奏がある。",
    match: ["徳順源"],
  },
  {
    id: "haidilao-ikebukuro",
    name: "海底撈火鍋 池袋店",
    shortName: "海底撈火鍋",
    topic: "火鍋",
    area: "east",
    address: "東京都豊島区南池袋1-21-2 ヒューマックスパビリオン南池袋5F・6F",
    description:
      "変面ショーやカンフー麺の実演で知られる火鍋チェーンの池袋店。翌朝6時まで営業する。",
    match: ["海底撈"],
  },
  {
    id: "toraijun-ikebukuro",
    name: "東来順 池袋西口店",
    shortName: "東来順",
    topic: "火鍋",
    area: "west",
    address: "東京都豊島区西池袋1-23-1 エルクルーセ6F",
    description: "北京の伝統工芸品「景泰藍」の鍋で羊肉のしゃぶしゃぶを出す店。",
    match: ["東来順"],
  },
  {
    id: "rojo-jukei-hinabe-ikebukuro",
    name: "樓上 重慶火鍋 池袋店",
    shortName: "樓上 重慶火鍋",
    topic: "火鍋",
    area: "west",
    address: "東京都豊島区西池袋1-28-1 第二西池ビル4F",
    description: "鍋が9つに仕切られた「九宮格」などで重慶式の火鍋を出す店。",
    match: ["樓上 重慶火鍋"],
  },
  {
    id: "tetsubo-yakiniku-ikebukuro",
    name: "モンゴル料理 鉄帽焼肉 池袋西口本店",
    shortName: "モンゴル料理 鉄帽焼肉 池袋西口本店",
    topic: "モンゴル料理",
    area: "west",
    address: "東京都豊島区西池袋1-38-3 D:vort池袋8F",
    description:
      "内モンゴル発のブランドの日本1号店。兜形の専用プレートで羊肉や和牛を焼く。",
    match: ["鉄帽焼肉"],
  },
  {
    id: "rokien-ikebukuro",
    name: "モンゴル料理 老綏元",
    shortName: "モンゴル料理 老綏元",
    topic: "モンゴル料理",
    area: "east",
    address: "東京都豊島区南池袋1-26-2 近代ビル3号館8F",
    description:
      "東口五差路の角のビル8階にあるモンゴル料理店。定食のランチや塩味のミルクティーも出す。",
    match: ["老綏元"],
  },
  {
    id: "daihoshu-ikebukuro",
    name: "大豊収鉄鍋炖 池袋西口店",
    shortName: "大豊収鉄鍋炖",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-23-1 エルクルーゼビル5階",
    description:
      "満州料理を掲げる中国東北料理店。ランチタイムに18種類以上のビュッフェを実施する。",
    match: ["大豊収"],
  },
  {
    id: "hayusaikan-ikebukuro",
    name: "巴渝菜館",
    shortName: "巴渝菜館",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-29-7 池袋大野ビル4F",
    description: "約20種類のランチバイキングを実施する四川料理店。",
    match: ["巴渝菜館"],
  },
  {
    id: "seikojun-ikebukuro",
    name: "盛興順鉄鍋炖 池袋店",
    shortName: "盛興順鉄鍋炖",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-41-8 K’sⅡビル3階",
    description:
      "骨付きの肉料理や内臓料理など25種類が並ぶランチビュッフェを実施する中国東北料理店。",
    match: ["盛興順鉄鍋炖"],
  },
  {
    id: "taiyojo-ikebukuro",
    name: "太陽城",
    shortName: "太陽城",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区池袋2-49-10",
    description:
      "へいわ通りの奥にある中国東北料理店。翌朝5時まで営業し、平日はランチ食べ放題を実施する。",
    match: ["太陽城"],
  },
  {
    id: "shokahan-sensai-ikebukuro",
    name: "小河帮川菜",
    shortName: "小河帮川菜",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-28-6 大和産業ビル3階",
    description:
      "池袋駅北口近くの四川料理店。20種類以上のランチバイキングを土日祝日も実施する。",
    match: ["小河帮川菜"],
  },
  {
    id: "ichinen100-ikebukuro",
    name: "一念100",
    shortName: "一念100",
    topic: "中国料理",
    area: "east",
    address: "東京都豊島区南池袋1-26-2 近代ビル3号館7F",
    description:
      "東口五差路のビル7階で、約30種類のランチビュッフェを実施する中国料理店。",
    match: ["一念100"],
  },
  {
    id: "pinpinshan-ikebukuro",
    name: "品品香",
    shortName: "品品香",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-34-3 矢島ビルニューウェーブ2F",
    description: "平日のランチに副菜の食べ放題が付く四川料理店。",
    match: ["品品香"],
  },
  {
    id: "komisho-ikebukuro",
    name: "小米椒 池袋店",
    shortName: "小米椒",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-39-1 ウエストコアー5F",
    description: "平日のランチに副菜の食べ放題が付く中国料理店。",
    match: ["小米椒"],
  },
  {
    id: "shotohoku-ikebukuro",
    name: "小東北",
    shortName: "小東北",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-39-1 ウエストコアー4階",
    description: "平日のランチに大皿のおかずの食べ放題が付く中国東北料理店。",
    match: ["小東北"],
  },
  {
    id: "shiki-kaigan-ikebukuro",
    name: "逸品火鍋 四季海岸",
    shortName: "逸品火鍋 四季海岸",
    topic: "火鍋",
    area: "west",
    address: "東京都豊島区西池袋1-36-8 ロマンスビル4F",
    description:
      "24時間営業の火鍋・中国料理店。ランチには副菜の食べ放題が付く。",
    match: ["四季海岸"],
  },
  {
    id: "za-mabotofu-ikebukuro",
    name: "座・麻婆唐府 池袋店",
    shortName: "座・麻婆唐府",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-38-3 D:vort池袋3F",
    description:
      "麻婆豆腐などのランチに、餃子を含む副菜の食べ放題が付く四川料理店。",
    match: ["座・麻婆唐府"],
  },
  {
    id: "shoshu-konan-ikebukuro",
    name: "湘聚・湖南菜館",
    shortName: "湘聚・湖南菜館",
    topic: "湖南料理",
    area: "west",
    address: "東京都豊島区西池袋1-38-5 池袋西口セイコービル2F",
    description:
      "劇場通り沿いのビル2階にある湖南料理店。ランチには副菜の食べ放題が付く。",
    match: ["湘聚・湖南菜館"],
  },
  {
    id: "shinrado-ikebukuro",
    name: "魚火鍋 唇辣道 池袋店",
    shortName: "魚火鍋 唇辣道",
    topic: "火鍋",
    area: "west",
    address: "東京都豊島区西池袋1-38-3 D:vort池袋B1F",
    description:
      "魚の火鍋を看板にする店。平日のランチには12種類の副菜ビュッフェが付く。",
    match: ["唇辣道"],
  },
  {
    id: "sansho-shoshukan-ikebukuro",
    name: "撒椒小酒館 池袋店",
    shortName: "撒椒小酒館",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-43-3 日精ビル4F",
    description: "日精ビル4階の中国料理店。ランチには副菜の食べ放題が付く。",
    match: ["撒椒小酒館"],
  },
  {
    id: "kukushaochao-ikebukuro",
    name: "玖玖小炒",
    shortName: "玖玖小炒",
    topic: "中国料理",
    area: "west",
    address: "東京都豊島区西池袋1-35-2 明徳ビル2F",
    description: "平日のランチに副菜の食べ放題が付く中国料理店。",
    match: ["玖玖小炒"],
  },
  {
    id: "ariya-ikebukuro",
    name: "アリヤ清真美食 池袋店",
    shortName: "アリヤ清真美食",
    topic: "ハラール中華",
    area: "west",
    address: "東京都豊島区西池袋1-43-3 日精ビル2F",
    description:
      "豚肉を使わないハラール中華、回族料理の店。平日のランチには副菜の食べ放題が付く。",
    match: ["アリヤ清真美食"],
  },
  ...GOURMET_SPOTS,
]

/**
 * Spots need at least this many articles to get a page. One is enough: the
 * spot page fills out a thin page with the shop facts, map and nearby events
 * (see getSpotFacts and the spot page).
 */
export const MIN_SPOT_ARTICLES = 1

/** Where the article happens: the event venue, or the shop and its address. */
const placeOf = (a: Article) =>
  a.event?.venue ?? (a.shop ? `${a.shop.name}\n${a.shop.address}` : "")

const haystack = (a: Article) =>
  [placeOf(a), ...(a.shops ?? []).map((s) => s.name), a.title, ...a.tags].join(
    "\n"
  )

/** Guides list many shops: no single spot is "the" place of the article. */
const isGuide = (a: Article) =>
  !a.event && !a.shop && (a.shops?.length ?? 0) > 0

export const spotMatches = (spot: Spot, article: Article) => {
  if (article.tags.includes(spot.shortName)) return true
  const text = haystack(article)
  return spot.match.some((m) => text.includes(m))
}

export const getSpotArticles = (spot: Spot): Article[] =>
  getAllArticles().filter((a) => spotMatches(spot, a))

/** Spots with enough articles to publish a page. */
let publishedSpots: Spot[] | undefined

export const getSpots = (): Spot[] =>
  (publishedSpots ??= SPOTS.filter(
    (s) => getSpotArticles(s).length >= MIN_SPOT_ARTICLES
  ))

export const getSpotById = (id: string): Spot | undefined =>
  getSpots().find((s) => s.id === id)

/**
 * The most specific published spot for an article: the one whose match
 * strings appear in the event venue first, preferring later (narrower)
 * entries such as 展示ホール over サンシャインシティ.
 */
export const getSpotForArticle = (article: Article): Spot | undefined => {
  const spots = getSpots()
  const venue = placeOf(article)
  const byVenue = spots.filter((s) => s.match.some((m) => venue.includes(m)))
  if (byVenue.length > 0) return byVenue[byVenue.length - 1]
  if (isGuide(article)) return undefined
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

/**
 * Every published spot the article belongs to, narrowest first: the venue's
 * spot, then the rest of the matches (later SPOTS entries are narrower).
 */
export const getSpotsForArticle = (article: Article): Spot[] => {
  const primary = getSpotForArticle(article)
  if (!primary)
    return isGuide(article)
      ? getSpots().filter((s) => spotMatches(s, article))
      : []
  const rest = getSpots()
    .filter((s) => s.id !== primary.id && spotMatches(s, article))
    .reverse()
  return [primary, ...rest]
}

/**
 * Published ancestors of the spot, outermost first, ending with the spot.
 * Unpublished ancestors are skipped, not treated as the end of the chain.
 */
export const getSpotTrail = (spot: Spot): Spot[] => {
  const published = new Set(getSpots().map((s) => s.id))
  const trail = [spot]
  const seen = new Set([spot.id])
  let parent = SPOTS.find((s) => s.id === spot.parent)
  while (parent && !seen.has(parent.id)) {
    seen.add(parent.id)
    if (published.has(parent.id)) trail.unshift(parent)
    const next: string | undefined = parent.parent
    parent = SPOTS.find((s) => s.id === next)
  }
  return trail
}

/** Nearest published ancestor of the spot. */
export const getParentSpot = (spot: Spot): Spot | undefined =>
  getSpotTrail(spot).at(-2)

/** Published spots whose nearest published ancestor is this spot. */
export const getChildSpots = (spot: Spot): Spot[] =>
  getSpots().filter((s) => s.id !== spot.id && getParentSpot(s)?.id === spot.id)

const locations = new Map<string, SpotFacts>()

/** Relative distance for sorting; spots without coordinates come last. */
const distanceBetween = (a: Spot, b: Spot): number => {
  const [p, q] = [a, b].map((s) => {
    if (!locations.has(s.id)) locations.set(s.id, getSpotFacts(s))
    return locations.get(s.id)!
  })
  if (p.latitude == null || p.longitude == null) return 0
  if (q.latitude == null || q.longitude == null) return Number.MAX_VALUE
  // A degree of longitude is about 0.81 of a degree of latitude in Tokyo.
  return Math.hypot(p.latitude - q.latitude, (p.longitude - q.longitude) * 0.81)
}

let shopSpotIds: Set<string> | undefined

/** Whether the spot is a single restaurant or shop rather than a venue. */
export const isShopSpot = (spot: Spot): boolean =>
  (shopSpotIds ??= new Set(
    getSpots()
      .filter((s) => s.isShop || getSpotFacts(s).shop)
      .map((s) => s.id)
  )).has(spot.id)

/**
 * Published spots in the same area, outside the spot's own family: those in
 * the same building first, then those of the same type (shop or venue), the
 * closest first. The last few places go to the spots that follow this one in
 * the area's list, whatever their distance, so that every spot is linked from
 * some other: outlying shops are nobody's closest.
 */
export const getNearbySpots = (spot: Spot, limit = 24): Spot[] => {
  const parent = getParentSpot(spot)
  const family = new Set([
    spot.id,
    parent?.id,
    ...getChildSpots(spot).map((s) => s.id),
  ])
  const rank = (s: Spot) =>
    parent && s.parent === parent.id
      ? 0
      : isShopSpot(s) === isShopSpot(spot)
        ? 1
        : 2
  const all = getSpotsByArea(spot.area)
  const position = all.findIndex((s) => s.id === spot.id)
  // Steps from this spot around the list. Breaks ties between shops in one
  // building, which share coordinates, differently for each of them.
  const candidates = all
    .map((s, i) => ({
      s,
      steps: (i - position + all.length) % all.length,
      rank: rank(s),
      distance: distanceBetween(spot, s),
    }))
    .filter(({ s }) => !family.has(s.id))
  const next = candidates
    .filter(({ s }) => isShopSpot(s) === isShopSpot(spot))
    .sort((a, b) => a.steps - b.steps)
    .slice(0, Math.floor(limit / 6))
  const closest = candidates
    .filter((c) => !next.includes(c))
    .sort(
      (a, b) => a.rank - b.rank || a.distance - b.distance || a.steps - b.steps
    )
    .slice(0, limit - next.length)
  return [...closest, ...next].map(({ s }) => s)
}

/** Published spots in an area. */
export const getSpotsByArea = (area: AreaId): Spot[] =>
  getSpots().filter((s) => s.area === area)

/**
 * Other ongoing and upcoming events at the article's spots, the narrowest
 * spot's first.
 */
export const getSameSpotEvents = (
  article: Article,
  today: string,
  limit = 6
): EventArticle[] => {
  const seen = new Set([article.slug])
  const out: EventArticle[] = []
  for (const spot of getSpotsForArticle(article))
    for (const e of getSpotCurrentEvents(spot, today))
      if (!seen.has(e.slug)) {
        seen.add(e.slug)
        out.push(e)
      }
  return out.slice(0, limit)
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

export type Mention = {
  href: string
  terms: string[]
  /**
   * Skip the term inside a longer name (ポケモン in ポケモンセンター), for
   * words that are common parts of other names.
   */
  wholeWord?: boolean
}

const WORD_BEFORE = /[ァ-ヶー一-龠a-z0-9]$/i
// After the name, only a particle or a non-word character may follow.
const WORD_AFTER = /^(?:[のとやがをはにもで]|(?![ぁ-んァ-ヶー一-龠a-z0-9]))/i

const findTerm = (text: string, term: string, wholeWord?: boolean) => {
  let index = text.indexOf(term)
  while (
    wholeWord &&
    index >= 0 &&
    (WORD_BEFORE.test(text.slice(0, index)) ||
      !WORD_AFTER.test(text.slice(index + term.length)))
  )
    index = text.indexOf(term, index + 1)
  return index
}

/**
 * Links the first mention of each target in rendered article HTML. Text
 * inside links and headings is left alone, and at a given position the
 * longest name wins, and on a tie the later target
 * (サンシャインシティプリンスホテル goes to the hotel, not to
 * サンシャインシティ).
 */
export const linkMentions = (html: string, mentions: Mention[]): string => {
  // A word shared by several targets (てんぼうパーク is also a
  // サンシャインシティ match) belongs to the last, i.e. narrowest, only.
  const owner = new Map<string, string>()
  for (const m of mentions) for (const t of m.terms) owner.set(t, m.href)
  const pending = new Map(
    mentions.map((m) => [
      m.href,
      {
        wholeWord: m.wholeWord,
        terms: m.terms
          .filter((t) => owner.get(t) === m.href)
          .map(escapeHtml)
          .sort((a, b) => b.length - a.length),
      },
    ])
  )
  let skipDepth = 0
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<(a|h[1-6])[\s>]/i.test(part)) skipDepth++
        else if (/^<\/(a|h[1-6])>/i.test(part)) skipDepth--
        return part
      }
      if (skipDepth > 0 || !part) return part
      let rest = part
      let out = ""
      for (;;) {
        let best: { href: string; term: string; index: number } | undefined
        for (const [href, { terms, wholeWord }] of pending)
          for (const term of terms) {
            const index = findTerm(rest, term, wholeWord)
            if (
              index >= 0 &&
              (!best ||
                index < best.index ||
                (index === best.index && term.length >= best.term.length))
            )
              best = { href, term, index }
          }
        if (!best) return out + rest
        pending.delete(best.href)
        out +=
          rest.slice(0, best.index) + `<a href="${best.href}">${best.term}</a>`
        rest = rest.slice(best.index + best.term.length)
      }
    })
    .join("")
}

export const spotMentions = (spots: Spot[]): Mention[] =>
  spots.map((s) => ({
    href: `/spots/${s.id}/`,
    terms: s.linkTerms ?? s.match,
  }))

/** Links the first mention of each spot to its page. */
export const linkSpotMentions = (
  html: string,
  spots: Spot[] = getSpots()
): string => linkMentions(html, spotMentions(spots))

/** Published spot whose match strings appear in the shop's name. */
export const getSpotForShop = (shop: { name: string }): Spot | undefined =>
  getSpots()
    .filter((s) => s.match.some((m) => shop.name.includes(m)))
    .at(-1)

export type SpotFacts = {
  shop?: ArticleShop
  latitude?: number
  longitude?: number
}

const shopsOf = (a: Article): ArticleShop[] => [
  ...(a.shop ? [a.shop] : []),
  ...(a.shops ?? []),
]

/**
 * Facts about the spot gathered from its articles, newest article first:
 * the shop record whose name names the spot (hours, access, official URL)
 * and coordinates from that shop or from an event held at the spot.
 */
export const getSpotFacts = (spot: Spot): SpotFacts => {
  const named = (name: string) => spot.match.some((m) => name.includes(m))
  const articles = getSpotArticles(spot)
  const shops = articles.flatMap(shopsOf).filter((s) => named(s.name))
  // A shop that a narrower spot names (「ふくろ 美久仁小路店」 under
  // 美久仁小路) is that spot's shop, not this one's: its hours are not the
  // spot's. Its coordinates still place the spot on the map.
  const shop = shops.find((s) => (getSpotForShop(s)?.id ?? spot.id) === spot.id)
  if (shop?.latitude != null && shop.longitude != null)
    return { shop, latitude: shop.latitude, longitude: shop.longitude }
  const located = shops.find((s) => s.latitude != null && s.longitude != null)
  if (located && !shop)
    return { latitude: located.latitude, longitude: located.longitude }
  const event = articles
    .map((a) => a.event)
    .find((e) => e?.latitude != null && named(e.venue))
  return {
    shop,
    ...(event ? { latitude: event.latitude, longitude: event.longitude } : {}),
  }
}

/**
 * What a visitor needs to know: the venue's own entry in SPOT_INFO, then the
 * shop record from its articles. A spot inside a building falls back to the
 * building's access, but not to its hours, which rarely are the same.
 */
export const getSpotInfo = (spot: Spot): SpotInfo => {
  const own = SPOT_INFO[spot.id]
  const { shop } = getSpotFacts(spot)
  const inherited = getSpotTrail(spot)
    .slice(0, -1)
    .reverse()
    .map((s) => SPOT_INFO[s.id]?.access)
    .find(Boolean)
  return {
    access: own?.access ?? shop?.access ?? inherited,
    hours: own?.hours ?? shop?.hours,
    closed: own?.closed ?? shop?.closed,
    price: own?.price,
    url: own?.url ?? shop?.url,
    notice: own?.notice,
  }
}
