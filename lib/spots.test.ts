import { describe, expect, it } from "vitest"
import { AREAS, getAllArticles, type Article } from "./articles"
import { GOURMET_SPOTS } from "./gourmet-spots"
import { SPOT_INFO } from "./spot-info"
import {
  getChildSpots,
  getSameSpotEvents,
  getSpotTrail,
  getSpotsForArticle,
  linkSpotMentions,
  getSpotArticles,
  getSpotFacts,
  getSpotInfo,
  getSpotCurrentEvents,
  getSpotForArticle,
  getNearbySpots,
  isShopSpot,
  getSpotForTag,
  getSpots,
  MIN_SPOT_ARTICLES,
  SPOTS,
  spotMatches,
} from "./spots"

const article = (venue: string, tags: string[] = []): Article => ({
  id: 0,
  slug: "x",
  title: "テスト",
  summary: "",
  content: "",
  publishedAt: "2026-11-01",
  area: "sunshine",
  categories: ["anime"],
  tags,
  sources: [{ label: "公式", url: "https://example.com" }],
  event: {
    name: "テスト",
    venue,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
    price: "無料",
    free: true,
    reservation: false,
  },
})

describe("spots", () => {
  it("have unique URL-safe ids, known areas and match strings", () => {
    expect(new Set(SPOTS.map((s) => s.id)).size).toBe(SPOTS.length)
    for (const s of SPOTS) {
      expect(s.id).toMatch(/^[a-z0-9-]+$/)
      expect(AREAS).toHaveProperty(s.area)
      expect(s.match.length).toBeGreaterThan(0)
    }
  })

  it("publishes only spots with enough articles", () => {
    expect(getSpots().length).toBeGreaterThan(0)
    for (const s of getSpots())
      expect(getSpotArticles(s).length).toBeGreaterThanOrEqual(
        MIN_SPOT_ARTICLES
      )
  })

  it("matches venue, tags and title", () => {
    const tobu = SPOTS.find((s) => s.id === "tobu-ikebukuro")!
    expect(spotMatches(tobu, article("東武百貨店 池袋店 8階催事場"))).toBe(true)
    expect(spotMatches(tobu, article("会場", ["東武百貨店"]))).toBe(true)
    expect(spotMatches(tobu, article("西武池袋本店"))).toBe(false)
    const alpa = SPOTS.find((s) => s.id === "sunshine-city-alpa")!
    expect(spotMatches(alpa, article("会場", ["アルパ"]))).toBe(true)
    expect(spotMatches(alpa, article("アルパカ牧場"))).toBe(false)
  })

  it("prefers the narrowest spot named in the venue", () => {
    expect(
      getSpotForArticle(article("サンシャインシティ 展示ホールD"))?.id
    ).toBe("sunshine-city-exhibition-hall")
    expect(getSpotForArticle(article("サンシャインシティ アルパ1階"))?.id).toBe(
      "sunshine-city-alpa"
    )
    expect(
      getSpotForArticle(
        article("サンシャインシティ ワールドインポートマートビル")
      )?.id
    ).toBe("sunshine-city")
    expect(
      getSpotForArticle(article("サンシャインシティ 噴水広場（アルパB1）"))?.id
    ).toBe("sunshine-city-fountain-plaza")
    expect(
      getSpotForArticle(
        article("サンシャインシティ 展示ホールA・B・C・D、噴水広場")
      )?.id
    ).toBe("sunshine-city-exhibition-hall")
    expect(
      getSpotForArticle(article("ナンジャタウン（サンシャインシティ）"))?.id
    ).toBe("namjatown")
  })

  it("maps exact tags to spot pages", () => {
    expect(getSpotForTag("サンシャイン水族館")?.id).toBe("sunshine-aquarium")
    expect(getSpotForTag("サンシャイン")).toBeUndefined()
  })

  it("lists only events that have not ended, by start date", () => {
    const today = "2026-11-15"
    for (const s of getSpots()) {
      const events = getSpotCurrentEvents(s, today)
      for (const a of events)
        expect((a.event.endDate ?? "9999-12-31") >= today).toBe(true)
      const starts = events.map((a) => a.event.startDate)
      expect(starts).toEqual([...starts].sort())
    }
  })

  it("every article links to at most one spot that is published", () => {
    const published = new Set(getSpots().map((s) => s.id))
    for (const a of getAllArticles()) {
      const spot = getSpotForArticle(a)
      if (spot) expect(published.has(spot.id)).toBe(true)
    }
  })
})

describe("spot hierarchy and links", () => {
  const spot = (id: string) => SPOTS.find((s) => s.id === id)!

  it("parents point at existing spots without cycles", () => {
    const ids = new Set(SPOTS.map((s) => s.id))
    for (const s of SPOTS) {
      if (s.parent) expect(ids.has(s.parent)).toBe(true)
      const seen = new Set<string>()
      let p: string | undefined = s.id
      while (p) {
        expect(seen.has(p)).toBe(false)
        seen.add(p)
        p = SPOTS.find((x) => x.id === p)?.parent
      }
    }
  })

  it("builds breadcrumbs through published ancestors", () => {
    expect(
      getSpotTrail(spot("sunshine-city-fountain-plaza")).map((s) => s.id)
    ).toEqual([
      "sunshine-city",
      "sunshine-city-alpa",
      "sunshine-city-fountain-plaza",
    ])
    expect(getChildSpots(spot("sunshine-city")).map((s) => s.id)).toContain(
      "namjatown"
    )
    expect(getChildSpots(spot("sunshine-city")).map((s) => s.id)).not.toContain(
      "sunshine-city-fountain-plaza"
    )
  })

  it("lists every spot of an article, narrowest first", () => {
    const ids = getSpotsForArticle(
      article("サンシャインシティ 噴水広場（アルパB1）")
    ).map((s) => s.id)
    expect(ids[0]).toBe("sunshine-city-fountain-plaza")
    expect(ids).toContain("sunshine-city")
  })

  it("same-spot events exclude the article itself and ended events", () => {
    const today = "2026-12-07"
    for (const a of getAllArticles()) {
      const events = getSameSpotEvents(a, today)
      expect(events.map((e) => e.slug)).not.toContain(a.slug)
      for (const e of events)
        expect((e.event.endDate ?? "9999-12-31") >= today).toBe(true)
    }
  })

  it("links a word shared by several spots to the narrowest only", () => {
    const html = linkSpotMentions(
      "<p>サンシャイン60展望台（てんぼうパーク）</p>",
      [spot("sunshine-city"), spot("tenbou-park")]
    )
    expect(html).not.toContain("/spots/sunshine-city/")
  })

  it("links the first mention of each spot, outside links and headings", () => {
    const html = linkSpotMentions(
      '<h2>サンシャインシティ</h2><p>サンシャインシティプリンスホテルとサンシャインシティ、またサンシャインシティ。</p><p><a href="/x">東武百貨店</a>と東武百貨店</p>',
      [
        spot("sunshine-city"),
        spot("sunshine-city-prince-hotel"),
        spot("tobu-ikebukuro"),
      ]
    )
    expect(html).toContain("<h2>サンシャインシティ</h2>")
    expect(html).toContain(
      '<a href="/spots/sunshine-city-prince-hotel/">サンシャインシティプリンスホテル</a>と<a href="/spots/sunshine-city/">サンシャインシティ</a>、またサンシャインシティ。'
    )
    expect(html).toContain(
      '<a href="/x">東武百貨店</a>と<a href="/spots/tobu-ikebukuro/">東武百貨店</a>'
    )
  })
})

describe("guide articles", () => {
  it("list every shop spot but have no single primary spot", () => {
    const guide: Article = {
      ...article(""),
      event: undefined,
      title: "池袋東口のラーメン",
      shops: [
        {
          name: "東武百貨店 テスト",
          cuisine: "ラーメン",
          address: "東京都豊島区",
        },
        {
          name: "池袋PARCO テスト",
          cuisine: "ラーメン",
          address: "東京都豊島区",
        },
      ],
    }
    expect(getSpotForArticle(guide)).toBeUndefined()
    const ids = getSpotsForArticle(guide).map((s) => s.id)
    expect(ids).toContain("tobu-ikebukuro")
    expect(ids).toContain("ikebukuro-parco")
  })
})

describe("spot facts", () => {
  it("take shop hours and coordinates from articles naming the spot", () => {
    const spot = getSpots().find(
      (s) => s.id === "ichikakuya-ikebukuro-nishiguchi"
    )
    expect(spot).toBeDefined()
    const facts = getSpotFacts(spot!)
    expect(facts.shop?.name).toBe("壱角家 池袋西口店")
    expect(facts.shop?.hours).toBeTruthy()
    expect(facts.latitude).toBeGreaterThan(35.7)
  })

  it("leave a narrower spot's shop to that spot, keeping its location", () => {
    const alley = getSpots().find((s) => s.id === "mikuni-koji")
    expect(alley).toBeDefined()
    const facts = getSpotFacts(alley!)
    expect(facts.shop).toBeUndefined()
    expect(facts.latitude).toBeGreaterThan(35.7)
    const shop = getSpots().find((s) => s.id === "fukuro-mikuni-koji")
    expect(getSpotFacts(shop!).shop?.name).toBe("大衆酒場 ふくろ 美久仁小路店")
  })

  it("every published spot has at least one article", () => {
    for (const s of getSpots())
      expect(getSpotArticles(s).length).toBeGreaterThan(0)
  })
})

describe("restaurant spots", () => {
  const byId = new Map(getSpots().map((s) => [s.id, s]))

  it("are all published with unique ids", () => {
    const ids = SPOTS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(GOURMET_SPOTS.filter((s) => !byId.has(s.id))).toEqual([])
  })

  it("take their hours from the shop of the same name in a guide", () => {
    const spot = byId.get("takase-ikebukuro")
    expect(spot).toBeDefined()
    const { shop } = getSpotFacts(spot!)
    expect(shop?.name).toBe("タカセ 池袋本店")
    expect(shop?.hours).toBeTruthy()
  })

  it("are told apart from venues", () => {
    expect(isShopSpot(byId.get("takase-ikebukuro")!)).toBe(true)
    expect(isShopSpot(byId.get("le-logis-beau")!)).toBe(true)
    expect(isShopSpot(byId.get("sunshine-city")!)).toBe(false)
  })

  it("list nearby spots with a cap, leaving out their own family", () => {
    const alpa = byId.get("sunshine-city-alpa")!
    const children = new Set(getChildSpots(alpa).map((s) => s.id))
    const nearby = getNearbySpots(alpa)
    expect(nearby.length).toBeLessThanOrEqual(24)
    for (const s of nearby) {
      expect(s.area).toBe(alpa.area)
      expect(children.has(s.id)).toBe(false)
    }
  })
})

describe("spot info", () => {
  const byId = new Map(getSpots().map((s) => [s.id, s]))

  it("belongs to published spots and has https official pages", () => {
    for (const [id, info] of Object.entries(SPOT_INFO)) {
      expect(byId.has(id), id).toBe(true)
      if (info.url) expect(info.url).toMatch(/^https:\/\//)
    }
  })

  it("prefers the venue's own entry and falls back to the shop record", () => {
    expect(getSpotInfo(byId.get("kitte-museum")!).hours).toBe("10:30〜17:00")
    const shop = byId.get("takase-ikebukuro")!
    expect(getSpotInfo(shop).hours).toBe(getSpotFacts(shop).shop?.hours)
  })

  it("inherits access, but not hours, from the building", () => {
    const plaza = getSpotInfo(byId.get("sunshine-city-fountain-plaza")!)
    expect(plaza.access).toBe(SPOT_INFO["sunshine-city"].access)
    expect(plaza.hours).toBeUndefined()
  })
})
