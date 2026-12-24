import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ShareButtons } from "./share-buttons"

const url = "https://example.com/articles/test-slug/"
const title = "池袋 & イベント"
const gtag = vi.fn()

const renderButtons = () =>
  render(<ShareButtons url={url} title={title} slug="test-slug" />)

const stubClipboard = (writeText: () => Promise<void>) =>
  vi.stubGlobal("navigator", { clipboard: { writeText } })

beforeEach(() => {
  window.gtag = gtag
})

afterEach(() => {
  delete window.gtag
  gtag.mockClear()
  vi.unstubAllGlobals()
})

describe("ShareButtons", () => {
  it("passes the encoded url and title to X", () => {
    renderButtons()
    const href = screen
      .getByRole("link", { name: "Xでシェア" })
      .getAttribute("href")
    const params = new URL(href ?? "").searchParams
    expect(params.get("url")).toBe(url)
    expect(params.get("text")).toBe(title)
  })

  it.each([
    ["Xでシェア", "x"],
    ["LINEでシェア", "line"],
    ["Facebookでシェア", "facebook"],
  ])("sends a share event when %s is clicked", (name, method) => {
    renderButtons()
    fireEvent.click(screen.getByRole("link", { name }))
    expect(gtag).toHaveBeenCalledExactlyOnceWith("event", "share", {
      method,
      content_type: "article",
      item_id: "test-slug",
    })
  })

  it("copies the url and sends a share event", async () => {
    const writeText = vi.fn(() => Promise.resolve())
    stubClipboard(writeText)
    renderButtons()
    fireEvent.click(screen.getByRole("button", { name: "リンクをコピー" }))
    expect(await screen.findByText("コピーしました")).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(url)
    expect(gtag).toHaveBeenCalledExactlyOnceWith("event", "share", {
      method: "copy",
      content_type: "article",
      item_id: "test-slug",
    })
  })

  it("reports a failed copy, even without gtag", async () => {
    delete window.gtag
    stubClipboard(() => Promise.reject(new Error("denied")))
    renderButtons()
    fireEvent.click(screen.getByRole("button", { name: "リンクをコピー" }))
    expect(
      await screen.findByText("コピーできませんでした")
    ).toBeInTheDocument()
  })
})
