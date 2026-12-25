import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { SpotChips } from "@/components/spot-chips"
import { AREAS, getAreaIds } from "@/lib/articles"
import { todayJst } from "@/lib/date"
import { pageMetadata } from "@/lib/seo"
import {
  getParentSpot,
  getSpotCurrentEvents,
  getSpotsByArea,
  isShopSpot,
} from "@/lib/spots"

export const metadata = pageMetadata({
  title: "スポットから探す 池袋の施設別イベント情報",
  description:
    "サンシャインシティ、噴水広場、ナンジャタウン、東武百貨店、池袋PARCO、アニメイト池袋本店、東京芸術劇場、池袋西口公園など、池袋の主要スポットごとに開催中・開催予定のイベントをまとめています。",
  path: "/spots/",
})

const Page = () => {
  const today = todayJst()
  const groups = getAreaIds()
    .map((area) => {
      const all = getSpotsByArea(area)
      return {
        area,
        spots: all.filter((s) => !isShopSpot(s)),
        shops: all.filter(isShopSpot),
      }
    })
    .filter((g) => g.spots.length + g.shops.length > 0)
  return (
    <>
      <Breadcrumb items={[{ name: "スポット", href: "/spots/" }]} />
      <PageHeader
        kicker="Spots"
        title="スポットから探す"
        lead="池袋の主要な施設・会場ごとに、開催中・開催予定のイベントをまとめています。飲食店はエリアごとの一覧から、住所や営業時間を確認できます。"
      />
      <nav className="chips chips--spots" aria-label="エリアへ移動">
        {groups.map(({ area }) => (
          <a key={area} href={`#area-${area}`} className="chip">
            {AREAS[area].name}
          </a>
        ))}
      </nav>
      <div className="spot-groups">
        {groups.map(({ area, spots, shops }) => (
          <section key={area} id={`area-${area}`}>
            <h2>
              <Link href={`/areas/${area}/`}>{AREAS[area].name}</Link>
              のスポット
            </h2>
            <ul className="area-cards">
              {spots.map((s) => {
                const parent = getParentSpot(s)
                return (
                  <li key={s.id}>
                    <Link href={`/spots/${s.id}/`}>
                      <h3>
                        {s.name}
                        <span className="area-list__count">
                          （開催中・予定 {getSpotCurrentEvents(s, today).length}
                          件）
                        </span>
                      </h3>
                      <p>
                        {parent && `${parent.shortName}内。`}
                        {s.description}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <SpotChips
              spots={shops}
              label={`${AREAS[area].name}の飲食店（${shops.length}店）`}
              suffix=""
            />
          </section>
        ))}
      </div>
    </>
  )
}

export default Page
