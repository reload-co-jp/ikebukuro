/**
 * Visitor information for venues. Restaurants take theirs from the shop
 * record in their articles (see getSpotFacts); venues have no such record,
 * so it is kept here, keyed by spot id.
 *
 * Copy only what the venue's own site (or 豊島区・GO TOKYO) says, leave out
 * anything that could not be confirmed there, and update SPOT_INFO_CHECKED_AT
 * when the entries are checked again.
 */
export type SpotInfo = {
  access?: string
  hours?: string
  closed?: string
  price?: string
  /** Official page. */
  url?: string
  /** Closures and other news a visitor must know, with the date it held. */
  notice?: string
}

export const SPOT_INFO_CHECKED_AT = "2026-12-31"

export const SPOT_INFO: Record<string, SpotInfo> = {
  "sunshine-city": {
    access:
      "池袋駅35番出口から徒歩約8分、東池袋駅6・7番出口から地下通路で徒歩約3分（サンシャインシティ入口まで）",
    hours: "施設・店舗により異なる（専門店街アルパのショップは10:00〜20:00）",
    url: "https://sunshinecity.jp/",
  },
  "sunshine-city-alpa": {
    hours: "ショップ10:00〜20:00、レストラン11:00〜22:00（一部店舗を除く）",
    url: "https://sunshinecity.jp/shop/",
  },
  "sunshine-city-alta": {
    hours: "ショップ11:00〜20:00、レストランは店舗により異なる",
  },
  "sunshine-aquarium": {
    hours:
      "春夏 平日10:00〜19:00・休日9:30〜20:00、秋冬 平日10:00〜18:00・休日9:30〜18:00（最終入場は終了30分前）",
    price:
      "大人（高校生以上）2,600〜3,200円、小・中学生1,300円、4歳以上の幼児800円（入場日により変動）",
    url: "https://sunshinecity.jp/aquarium/",
  },
  "tenbou-park": {
    hours: "11:00〜21:00（最終入場は終了30分前。日により変更あり）",
    price:
      "大人（高校生以上）平日700円・土日祝900円、小・中学生 平日500円・土日祝600円、未就学児無料（最繁忙期は大人1,200円、小・中学生800円）",
    url: "https://sunshinecity.jp/observatory/",
  },
  namjatown: {
    url: "https://bandainamco-am.co.jp/tp/namja/",
    notice:
      "ナンジャタウンは2026年12月2日から臨時休園中です（2026年12月31日時点）。再開日は決まり次第、公式サイトで発表されます。",
  },
  "planetarium-manten": {
    hours: "平日10:00〜21:00、土日祝10:00〜22:00",
    url: "https://planetarium.konicaminolta.jp/manten/",
  },
  "bandai-namco-cross-store-tokyo": {
    hours: "10:00〜21:00",
  },
  "sunshine-city-prince-hotel": {
    access: "池袋駅から徒歩約8分、東池袋駅から徒歩約3分（地下通路経由は約4分）",
    url: "https://www.princehotels.co.jp/sunshine/",
  },
  "chiikawa-park": {
    hours:
      "2026年12月は10:00〜20:00（最終入場18:20）、2027年1月は10:00〜19:00（最終入場17:40）",
    price:
      "大人（12歳以上）3,500円、学生（中学生以上）2,800円、子ども（4〜11歳）1,800円",
    url: "https://chiikawapark-tokyo.jp/",
  },
  "ancient-orient-museum": {
    hours: "10:00〜17:00（入館は16:30まで）",
    closed: "展示期間中は無休（年末年始・展示替え期間は休館）",
    url: "https://aom-tokyo.com/",
  },
  "tobu-ikebukuro": {
    access: "池袋駅西口に直結",
    url: "https://www.tobu-dept.jp/ikebukuro/",
  },
  "seibu-ikebukuro": {
    access: "池袋駅東口に直結",
    hours: "10:00〜20:00（地下1・2階のデパ地下は月〜土曜21:00まで）",
    url: "https://www.sogo-seibu.jp/ikebukuro/",
  },
  "ikebukuro-parco": {
    url: "https://ikebukuro.parco.jp/",
  },
  "animate-ikebukuro": {
    access: "池袋駅東口から徒歩5分",
    hours: "10:00〜21:00",
    url: "https://www.animate.co.jp/shop/ikebukuro/",
  },
  "pop-culture-style-ikebukuro": {
    access: "池袋駅から徒歩4分",
    hours: "10:00〜20:00",
    url: "https://popculturestyle.com/",
  },
  "humax-cinemas-ikebukuro": {
    access: "池袋駅東口から徒歩5分、東池袋駅2番出口から徒歩5分",
    hours: "初回上映開始の15分前から",
    url: "https://humax-cinema.co.jp/ikebukuro/",
  },
  "tokyo-geigeki": {
    access: "池袋駅西口から徒歩2分（地下通路2b出口に直結）",
    url: "https://www.geigeki.jp/",
  },
  "ikebukuro-west-gate-park": {
    url: "https://www.city.toshima.lg.jp/340/shisetsu/koen/029.html",
  },
  "hareza-ikebukuro": {
    access: "池袋駅東口（北）32番出口から徒歩4分（東京建物 Brillia HALLまで）",
    url: "https://hareza-ikebukuro.com/",
  },
  harevutai: {
    access: "池袋駅東口（北）から徒歩5分",
    hours: "公演により異なる",
    url: "https://harevutai.com/",
  },
  "anime-tokyo-station": {
    access: "池袋駅東口から徒歩4分",
    hours: "11:00〜19:00（最終入場18:45、企画展示は18:30まで）",
    closed: "月曜（祝日の場合は翌平日）、年末年始",
    price: "無料",
    url: "https://animetokyo.jp/",
  },
  "lumine-ikebukuro": {
    access: "池袋駅西口に直結",
    hours: "ショップ11:00〜21:00、レストラン11:00〜22:00（一部店舗を除く）",
    url: "https://www.lumine.ne.jp/ikebukuro/",
  },
  "hotel-metropolitan-tokyo-ikebukuro": {
    access:
      "池袋駅西口（南）から徒歩3分、JR池袋駅メトロポリタン改札から徒歩1分（7:00〜23:00）",
    url: "https://ikebukuro.metropolitan.jp/",
  },
  "rikkyo-university": {
    access: "池袋駅西口から徒歩約7分",
    url: "https://www.rikkyo.ac.jp/access/ikebukuro/",
  },
  "ike-biz": {
    url: "https://www.toshima-plaza.jp/",
  },
  tokiwaso: {
    access:
      "落合南長崎駅A2出口から徒歩5分、東長崎駅南口から徒歩10分、椎名町駅南口から徒歩15分（トキワ荘マンガミュージアム）",
    hours: "10:00〜18:00（入館は17:30まで。トキワ荘マンガミュージアム）",
    closed: "月曜（祝日の場合は翌平日）、年末年始、展示替え期間",
    price: "特別企画展の期間中は有料",
    url: "https://www.tokiwasomm.jp/",
  },
  "mejiro-garden": {
    access: "JR目白駅から徒歩5分",
    hours: "9:00〜17:00（7・8月は19:00まで）",
    closed: "第2・4月曜（祝日の場合は翌日）、年末年始",
    price: "無料（ライトアップなど夜間の催しは有料の場合あり）",
  },
  "kitte-museum": {
    access: "JR目白駅から徒歩3分",
    hours: "10:30〜17:00",
    closed: "月曜（祝日の場合も休館）、展示替え時、年末年始",
    price:
      "大人200円、小中学生100円（毎月23日は無料。23日が月曜の場合は翌24日）",
    url: "https://kitte-museum.jp/",
  },
  "zoshigaya-missionary-museum": {
    access:
      "雑司が谷駅・東池袋駅・護国寺駅から徒歩10分、都電荒川線 都電雑司ヶ谷停留場から徒歩7分",
    hours: "9:00〜16:30",
    closed: "月曜（祝日の場合は翌平日）、年末年始",
    price: "無料",
    url: "https://www.city.toshima.lg.jp/129/bunka/bunka/shiryokan/kyusenkyoshikan/005988.html",
  },
  "esola-ikebukuro": {
    access: "池袋駅西口側に直結",
    hours: "ショップ10:30〜21:30、レストラン11:00〜23:00（一部店舗を除く）",
    url: "https://www.metropro-sc.jp/esola-ikebukuro/",
  },
  "echika-ikebukuro": {
    access: "東京メトロ池袋駅の構内",
    hours: "店舗により異なる",
    url: "https://www.metropro-sc.jp/echika-ikebukuro/",
  },
  "capcom-cafe-ikebukuro": {
    url: "https://www.capcom.co.jp/amusement/brands/capcomcafe-ikebukuro/",
  },
  "charadri-blanc-ikebukuro": {
    url: "https://charadri.com/",
  },
  "animate-cafe-ikebukuro-2": {
    url: "https://www.animatecafe.jp/",
  },
  "gigo-collabo-cafe-2": {
    access: "池袋駅東口から徒歩10分",
    hours: "10:30〜20:10（ラストオーダー19:40）",
    url: "https://www.gigo.co.jp/shops/cafe-ikebukuro2",
  },
  "amocafe-ikebukuro": {
    access: "池袋駅39番出口から徒歩1分、43番出口から徒歩2分",
    hours: "11:00〜20:30",
    closed: "なし",
    url: "https://amocafe.shopinfo.jp/",
  },
  "raku-cafe-ikebukuro-1": {
    hours: "10:00〜20:00（75分の入れ替え制）",
    url: "https://rakuspa.com/rakucafe/",
  },
}
