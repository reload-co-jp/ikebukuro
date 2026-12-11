import { describe, expect, it } from "vitest"
import { splitBeforeHeading } from "./markdown"

describe("splitBeforeHeading", () => {
  const html =
    "<p>a</p><h2>1</h2><p>b</p><h2 id=x>2</h2><p>c</p><h2>3</h2><p>d</p>"

  it("splits just before the nth h2", () => {
    expect(splitBeforeHeading(html, 3)).toEqual([
      "<p>a</p><h2>1</h2><p>b</p><h2 id=x>2</h2><p>c</p>",
      "<h2>3</h2><p>d</p>",
    ])
    expect(splitBeforeHeading(html, 2)[1]).toBe(
      "<h2 id=x>2</h2><p>c</p><h2>3</h2><p>d</p>"
    )
  })

  it("returns the whole HTML when there are too few headings", () => {
    expect(splitBeforeHeading(html, 4)).toEqual([html])
  })

  it("ignores h3 and other tags starting with h2-like names", () => {
    expect(splitBeforeHeading("<h3>x</h3><hr><p>y</p>", 1)).toHaveLength(1)
  })
})
