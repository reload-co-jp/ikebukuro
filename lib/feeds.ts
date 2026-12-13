import { marked } from "marked"
import {
  CATEGORIES,
  getAllArticles,
  getModifiedIso,
  getPublishedIso,
  type Article,
} from "./articles"
import { todayJst } from "./date"
import { defaultOgImage, logoPath } from "./seo"
import { absoluteUrl, siteDescription, siteName } from "./site"

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

/** Wrap HTML in CDATA, splitting any "]]>" so it cannot end the section. */
const cdata = (html: string) =>
  `<![CDATA[${html.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`

const imageOf = (a: Article) =>
  a.image
    ? {
        url: absoluteUrl(a.image.src),
        width: a.image.width,
        height: a.image.height,
      }
    : {
        url: absoluteUrl(defaultOgImage.url),
        width: defaultOgImage.width,
        height: defaultOgImage.height,
      }

const imageType = (url: string) =>
  /\.png$/i.test(url)
    ? "image/png"
    : /\.webp$/i.test(url)
      ? "image/webp"
      : "image/jpeg"

/** Article body as HTML for feed readers, with the lead image on top. */
const articleHtml = (a: Article) => {
  const img = imageOf(a)
  const body = marked.parse(a.content, { async: false })
  const alt = escapeXml(a.image?.alt ?? a.title)
  return `<p><img src="${img.url}" width="${img.width}" height="${img.height}" alt="${alt}" /></p>${body}`
}

/**
 * RSS 2.0 feed with full text and a large image per item, so Google News and
 * Discover's "follow" feature can show each story with its picture.
 */
export const buildRssFeedXml = (limit = 50): string => {
  const articles = getAllArticles().slice(0, limit)
  const items = articles
    .map((a) => {
      const url = absoluteUrl(`/articles/${a.slug}/`)
      const img = imageOf(a)
      const categories = a.categories
        .map(
          (c) => `      <category>${escapeXml(CATEGORIES[c].name)}</category>`
        )
        .join("\n")
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(a.summary)}</description>
      <content:encoded>${cdata(articleHtml(a))}</content:encoded>
      <dc:creator>${escapeXml(`${siteName}編集部`)}</dc:creator>
${categories}
      <pubDate>${new Date(getPublishedIso(a)).toUTCString()}</pubDate>
      <atom:updated>${getModifiedIso(a)}</atom:updated>
      <enclosure url="${img.url}" length="0" type="${imageType(img.url)}" />
      <media:content url="${img.url}" medium="image" type="${imageType(img.url)}" width="${img.width}" height="${img.height}" />
    </item>`
    })
    .join("\n")
  const lastBuild = articles[0]
    ? new Date(getPublishedIso(articles[0])).toUTCString()
    : new Date(0).toUTCString()
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${absoluteUrl("/")}</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>ja</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <image>
      <url>${absoluteUrl(logoPath)}</url>
      <title>${escapeXml(siteName)}</title>
      <link>${absoluteUrl("/")}</link>
    </image>
    <atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
}

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Articles for the Google News sitemap: only those published within the last
 * two days (Google ignores older entries), newest first, at most 1,000.
 */
export const getNewsSitemapArticles = (today = todayJst()): Article[] => {
  const cutoff = new Date(new Date(`${today}T00:00:00Z`).getTime() - 2 * DAY_MS)
    .toISOString()
    .slice(0, 10)
  return getAllArticles()
    .filter((a) => a.publishedAt >= cutoff && a.publishedAt <= today)
    .slice(0, 1000)
}

/** Google News sitemap (https://www.google.com/schemas/sitemap-news/0.9). */
export const buildNewsSitemapXml = (today = todayJst()): string => {
  const urls = getNewsSitemapArticles(today)
    .map(
      (a) => `  <url>
    <loc>${absoluteUrl(`/articles/${a.slug}/`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteName)}</news:name>
        <news:language>ja</news:language>
      </news:publication>
      <news:publication_date>${getPublishedIso(a)}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
    <image:image>
      <image:loc>${imageOf(a).url}</image:loc>
    </image:image>
  </url>`
    )
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`
}
