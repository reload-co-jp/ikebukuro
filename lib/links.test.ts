import { describe, expect, it } from "vitest"
import { getAllArticles, getEventArticles, getEventStatus } from "./articles"
import {
  getGenresForSpot,
  getNextReads,
  getPeriodLinks,
  getTopicsForSpot,
  linkArticleMentions,
  tagPath,
} from "./links"
import { getNearbySpots, getSpots, isShopSpot, linkMentions } from "./spots"

const spot = (id: string) => getSpots().find((s) => s.id === id)!

describe("internal links", () => {
  it("send a tag to its landing page, else to the search", () => {
    expect(tagPath("サンシャイン水族館")).toBe("/spots/sunshine-aquarium/")
    expect(tagPath("ちいかわ")).toBe("/works/chiikawa/")
    expect(tagPath("存在しないタグ")).toMatch(/^\/articles\/\?q=/)
  })

  it("link a restaurant to its genre and a venue to its topics", () => {
    expect(
      getGenresForSpot(spot("bankara-ikebukuro-honten")).map((g) => g.id)
    ).toContain("ramen")
    expect(getTopicsForSpot(spot("bankara-ikebukuro-honten"))).toEqual([])
    expect(
      getTopicsForSpot(spot("ikebukuro-parco")).map((t) => t.id)
    ).toContain("popup")
  })

  it("link an event to its month, the current one while it runs", () => {
    const today = "2026-12-31"
    const running = getEventArticles().find(
      (a) =>
        a.event.startDate < "2026-12-01" &&
        (a.event.endDate ?? "9999-12-31") > "2027-01-01"
    )!
    const hrefs = getPeriodLinks(running, today).map((l) => l.href)
    expect(hrefs).toContain("/events/month/2026-12/")
    expect(hrefs).toContain("/events/nenmatsu-nenshi/")
  })

  it("link a work's name, but not inside a longer name", () => {
    expect(linkArticleMentions("<p>「ちいかわ」の限定グッズ</p>")).toContain(
      '<a href="/works/chiikawa/">ちいかわ</a>'
    )
    expect(
      linkMentions("<p>ポケモンセンター、ポケモンの新作</p>", [
        { href: "/w/", terms: ["ポケモン"], wholeWord: true },
      ])
    ).toBe('<p>ポケモンセンター、<a href="/w/">ポケモン</a>の新作</p>')
  })

  it("leave no restaurant out of its neighbours' nearby links", () => {
    const linked = new Set(
      getSpots().flatMap((s) => getNearbySpots(s).map((n) => n.id))
    )
    const alone = getSpots().filter((s) => isShopSpot(s) && !linked.has(s.id))
    expect(alone.map((s) => s.id)).toEqual([])
  })
})

describe("next reads", () => {
  const today = "2026-12-31"

  it("suggest no article twice, nor the article itself", () => {
    for (const a of getAllArticles().slice(0, 80)) {
      const r = getNextReads(a, today)
      const slugs = [
        ...r.alternatives,
        ...r.next,
        ...r.sameSpot,
        ...r.related,
      ].map((x) => x.slug)
      expect(slugs).not.toContain(a.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      expect(r.next.length).toBeGreaterThan(0)
    }
  })

  it("offer events still on in place of an ended one only", () => {
    for (const a of getEventArticles()) {
      const { alternatives } = getNextReads(a, today)
      const ended = getEventStatus(a.event, today) === "ended"
      expect(alternatives.length).toBe(ended ? 3 : 0)
      for (const x of alternatives)
        expect(getEventStatus(x.event!, today)).not.toBe("ended")
    }
  })
})
