import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { LinkTracker } from "./link-tracker"

afterEach(() => {
  delete window.gtag
})

describe("LinkTracker", () => {
  it("reports internal links with their block, and no external ones", () => {
    const gtag = vi.fn()
    window.gtag = gtag
    render(
      <div onClick={(e) => e.preventDefault()} role="presentation">
        <LinkTracker />
        <div data-track="next-read">
          <a href="/articles/x/">
            <span>内部</span>
          </a>
        </div>
        <a href="https://example.com">外部</a>
      </div>
    )
    fireEvent.click(screen.getByText("内部"))
    fireEvent.click(screen.getByText("外部"))
    expect(gtag.mock.calls).toEqual([
      [
        "event",
        "internal_link_click",
        { block: "next-read", link_url: "/articles/x/" },
      ],
    ])
  })
})
