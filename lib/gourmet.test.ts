import { describe, expect, it } from "vitest"
import type { Article } from "./articles"
import {
  genreMatches,
  getGenreArticles,
  getGenreForTag,
  getGenresForArticle,
  getGenreShops,
  getGourmetGenres,
  GOURMET_GENRES,
  MIN_GENRE_ARTICLES,
  MIN_GENRE_SHOPS,
} from "./gourmet"

const article = (title: string, tags: string[] = []): Article => ({
  id: 0,
  slug: "x",
  title,
  summary: "",
  content: "",
  publishedAt: "2026-12-01",
  area: "east",
  categories: ["gourmet"],
  tags,
  sources: [{ label: "公式", url: "https://example.com" }],
})

const genre = (id: string) => GOURMET_GENRES.find((g) => g.id === id)!

describe("gourmet genres", () => {
  it("have unique URL-safe ids and keywords", () => {
    expect(new Set(GOURMET_GENRES.map((g) => g.id)).size).toBe(
      GOURMET_GENRES.length
    )
    for (const g of GOURMET_GENRES) {
      expect(g.id).toMatch(/^[a-z0-9-]+$/)
      expect(g.keywords.length).toBeGreaterThan(0)
    }
  })

  it("publishes only genres with enough articles or shops", () => {
    for (const g of getGourmetGenres())
      expect(
        getGenreArticles(g).length >= MIN_GENRE_ARTICLES ||
          getGenreShops(g).length >= MIN_GENRE_SHOPS
      ).toBe(true)
  })

  it("lists each shop once and leaves out closed shops", () => {
    for (const g of GOURMET_GENRES) {
      const names = getGenreShops(g).map((s) => s.name)
      expect(new Set(names).size).toBe(names.length)
      expect(names).not.toContain("四文屋 椎名町店")
    }
    expect(getGenreShops(genre("cafe")).length).toBeGreaterThan(20)
  })

  it("does not label a guide with the genre of one listed shop", () => {
    const guide = {
      ...article("池袋のレストランガイド"),
      shops: [{ name: "A", cuisine: "うどん", address: "東京都豊島区" }],
    }
    expect(genreMatches(genre("udon-soba"), guide)).toBe(true)
    expect(getGenresForArticle(guide)).toEqual([])
  })

  it("matches title and tags, and short words only as exact tags", () => {
    expect(
      genreMatches(genre("ramen"), article("池袋に家系ラーメン新店"))
    ).toBe(true)
    expect(
      genreMatches(genre("yakiniku"), article("新店", ["ジンギスカン"]))
    ).toBe(true)
    expect(genreMatches(genre("sweets"), article("新店", ["パン"]))).toBe(true)
    expect(
      genreMatches(genre("sweets"), article("ジャパンフェア", ["ジャパン"]))
    ).toBe(false)
  })

  it("collects Chinese regional food under ガチ中華, but not 中華そば", () => {
    const g = genre("gachi-chuka")
    expect(genreMatches(g, article("新店", ["マーラータン"]))).toBe(true)
    expect(genreMatches(g, article("池袋の火鍋ガイド"))).toBe(true)
    expect(genreMatches(g, article("新店", ["中華そば"]))).toBe(false)
    expect(getGourmetGenres().map((x) => x.id)).toContain("gachi-chuka")
  })

  it("maps tags to published genres only", () => {
    const published = new Set(getGourmetGenres().map((g) => g.id))
    for (const tag of ["ラーメン", "焼肉", "物産展", "デパ地下"]) {
      const g = getGenreForTag(tag)
      if (g) expect(published.has(g.id)).toBe(true)
    }
  })
})
