import { describe, expect, it } from "vitest"
import { getAllArticles } from "./articles"
import {
  buildNewsSitemapXml,
  buildRssFeedXml,
  getNewsSitemapArticles,
} from "./feeds"

describe("news sitemap", () => {
  it("includes only articles published within the last two days", () => {
    const latest = getAllArticles()[0]
    const list = getNewsSitemapArticles(latest.publishedAt)
    expect(list.length).toBeGreaterThan(0)
    const cutoff = new Date(`${latest.publishedAt}T00:00:00Z`)
    cutoff.setUTCDate(cutoff.getUTCDate() - 2)
    for (const a of list)
      expect(a.publishedAt >= cutoff.toISOString().slice(0, 10)).toBe(true)
  })

  it("is empty but valid when nothing is recent", () => {
    const xml = buildNewsSitemapXml("1999-01-01")
    expect(xml).toContain("<urlset")
    expect(xml).not.toContain("<url>")
  })

  it("emits news:news entries", () => {
    const xml = buildNewsSitemapXml(getAllArticles()[0].publishedAt)
    expect(xml).toContain("<news:name>イケブクロLive</news:name>")
    expect(xml).toContain("<news:language>ja</news:language>")
  })
})

describe("rss feed", () => {
  it("carries full text and a large image per item", () => {
    const xml = buildRssFeedXml(3)
    expect(xml).toContain("<content:encoded><![CDATA[")
    expect(xml).toContain("<media:content ")
    expect(xml.match(/<item>/g)).toHaveLength(3)
  })
})
