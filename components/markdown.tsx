import type { ReactNode } from "react"
import { marked } from "marked"

/**
 * Splits rendered HTML just before its `n`th `<h2>` (1-based). Returns a
 * single part when the HTML has fewer headings than that.
 */
export const splitBeforeHeading = (html: string, n: number): string[] => {
  const re = /<h2[\s>]/g
  let match: RegExpExecArray | null
  let count = 0
  while ((match = re.exec(html))) {
    if (++count === n)
      return [html.slice(0, match.index), html.slice(match.index)]
  }
  return [html]
}

/**
 * Renders Markdown from data/articles.json. The content is authored in this
 * repository (not user input), so the generated HTML is trusted. `transform`
 * post-processes the HTML, e.g. to link spot names. When `insert` is given it
 * is placed just before the `insertBeforeHeading`th `<h2>` (e.g. an in-article
 * ad between sections); the split happens after `transform`, so it sees the
 * whole document.
 */
export const Markdown = ({
  source,
  transform = (html) => html,
  insert,
  insertBeforeHeading = 3,
}: {
  source: string
  transform?: (html: string) => string
  insert?: ReactNode
  insertBeforeHeading?: number
}) => {
  const html = transform(marked.parse(source, { async: false }))
  const parts = insert ? splitBeforeHeading(html, insertBeforeHeading) : [html]
  if (parts.length === 1)
    return (
      <div
        className="prose"
        data-track="article-body"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  return (
    <>
      <div
        className="prose"
        data-track="article-body"
        dangerouslySetInnerHTML={{ __html: parts[0] }}
      />
      {insert}
      <div
        className="prose"
        data-track="article-body"
        dangerouslySetInnerHTML={{ __html: parts[1] }}
      />
    </>
  )
}
