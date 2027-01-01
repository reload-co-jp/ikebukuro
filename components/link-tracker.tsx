"use client"

import { useEffect } from "react"
import { trackEvent } from "@/lib/analytics"

/**
 * Sends GA4's `internal_link_click` for clicks on internal links, with the
 * block the link is in (the nearest `data-track`, else the nearest id), so
 * that the blocks can be compared by how often they lead to another page.
 */
export const LinkTracker = () => {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return
      const link = e.target.closest<HTMLAnchorElement>('a[href^="/"]')
      if (!link) return
      const block =
        link.closest<HTMLElement>("[data-track]")?.dataset.track ??
        link.closest("[id]")?.id ??
        "other"
      trackEvent("internal_link_click", {
        block,
        link_url: link.getAttribute("href") ?? "",
      })
    }
    // Capture: next/link handles the click itself and may change the page.
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}
