"use client"

import { useEffect, useState } from "react"
import { trackEvent } from "@/lib/analytics"

type CopyState = "idle" | "copied" | "failed"

const COPY_LABELS: Record<CopyState, string> = {
  idle: "リンクをコピー",
  copied: "コピーしました",
  failed: "コピーできませんでした",
}

const getShareLinks = (url: string, title: string) => {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    {
      method: "x",
      label: "X",
      href: `https://x.com/intent/tweet?url=${u}&text=${t}`,
    },
    {
      method: "line",
      label: "LINE",
      href: `https://social-plugins.line.me/lineit/share?url=${u}`,
    },
    {
      method: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
  ]
}

/** Share links for an article. Each click sends GA4's `share` event. */
export const ShareButtons = ({
  url,
  title,
  slug,
}: {
  url: string
  title: string
  slug: string
}) => {
  const [copyState, setCopyState] = useState<CopyState>("idle")

  useEffect(() => {
    if (copyState === "idle") return
    const timer = setTimeout(() => setCopyState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  const track = (method: string) =>
    trackEvent("share", { method, content_type: "article", item_id: slug })

  const copy = async () => {
    track("copy")
    try {
      await navigator.clipboard.writeText(url)
      setCopyState("copied")
    } catch {
      setCopyState("failed")
    }
  }

  return (
    <section className="share" aria-labelledby="share-title">
      <h2 id="share-title" className="share__title">
        この記事をシェア
      </h2>
      <ul className="share__list">
        {getShareLinks(url, title).map(({ method, label, href }) => (
          <li key={method}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`share__button share__button--${method}`}
              aria-label={`${label}でシェア`}
              onClick={() => track(method)}
            >
              {label}
            </a>
          </li>
        ))}
        <li>
          <button type="button" className="share__button" onClick={copy}>
            <span aria-live="polite">{COPY_LABELS[copyState]}</span>
          </button>
        </li>
      </ul>
    </section>
  )
}
