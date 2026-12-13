import { buildNewsSitemapXml } from "@/lib/feeds"

export const dynamic = "force-static"

export const GET = () =>
  new Response(buildNewsSitemapXml(), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  })
