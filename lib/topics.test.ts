import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { getAllArticles } from "./articles"
import {
  EVENT_THEMES,
  getEventThemes,
  getTopicArticles,
  getTopicCurrentEvents,
  getTopicsForArticle,
  getWorks,
  MIN_TOPIC_ARTICLES,
  topicPath,
  WORKS,
} from "./topics"

describe("topics", () => {
  const all = [...EVENT_THEMES, ...WORKS]

  it("have unique URL-safe paths that no static page takes", () => {
    expect(new Set(all.map(topicPath)).size).toBe(all.length)
    for (const t of all) {
      expect(t.id).toMatch(/^[a-z0-9-]+$/)
      expect(existsSync(join("app", topicPath(t), "page.tsx"))).toBe(false)
    }
    expect(all.map((t) => t.id)).not.toContain("month")
  })

  it("publishes only topics with enough articles", () => {
    for (const t of [...getEventThemes(), ...getWorks()])
      expect(getTopicArticles(t).length).toBeGreaterThanOrEqual(
        MIN_TOPIC_ARTICLES
      )
  })

  it("lists only events that have not ended as current", () => {
    const today = "2026-12-28"
    for (const t of getEventThemes())
      for (const a of getTopicCurrentEvents(t, today))
        expect((a.event.endDate ?? "9999") >= today).toBe(true)
  })

  it("does not list a collab cafe as a POP UP store", () => {
    for (const a of getAllArticles()) {
      const ids = getTopicsForArticle(a).map((t) => t.id)
      expect(ids.includes("popup") && ids.includes("collab-cafe")).toBe(false)
    }
  })
})
