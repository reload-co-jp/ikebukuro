import { marked } from "marked"

/**
 * Renders Markdown from data/articles.json. The content is authored in this
 * repository (not user input), so the generated HTML is trusted. `transform`
 * post-processes the HTML, e.g. to link spot names.
 */
export const Markdown = ({
  source,
  transform = (html) => html,
}: {
  source: string
  transform?: (html: string) => string
}) => (
  <div
    className="prose"
    dangerouslySetInnerHTML={{
      __html: transform(marked.parse(source, { async: false })),
    }}
  />
)
