import Link from "next/link"
import type { ArticleShop } from "@/lib/articles"
import { getSpotForShop } from "@/lib/spots"
import { googleMapsUrl } from "./place-map"

export const restaurantJsonLd = (shop: ArticleShop, image?: string) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: shop.name,
  servesCuisine: shop.cuisine,
  address: {
    "@type": "PostalAddress",
    streetAddress: shop.address,
    addressLocality: "豊島区",
    addressRegion: "東京都",
    addressCountry: "JP",
  },
  ...(shop.latitude != null && shop.longitude != null
    ? {
        geo: {
          "@type": "GeoCoordinates",
          latitude: shop.latitude,
          longitude: shop.longitude,
        },
        hasMap: googleMapsUrl(shop.latitude, shop.longitude),
      }
    : {}),
  ...(shop.url ? { url: shop.url } : {}),
  ...(shop.budget ? { priceRange: shop.budget } : {}),
  ...(image ? { image } : {}),
})

/** Compact facts for each shop, linked to its spot page when there is one. */
export const ShopList = ({
  shops,
  title = "掲載店舗一覧",
}: {
  shops: ArticleShop[]
  title?: string
}) => (
  <aside className="shop-list" aria-labelledby="shop-list-title">
    <h2 id="shop-list-title" className="event-box__title">
      {title}（{shops.length}店）
    </h2>
    <ol>
      {shops.map((shop) => {
        const shopSpot = getSpotForShop(shop)
        return (
          <li key={shop.name}>
            <p className="shop-list__name">
              {shopSpot ? (
                <Link href={`/spots/${shopSpot.id}/`}>{shop.name}</Link>
              ) : (
                shop.name
              )}
              <span className="shop-list__cuisine">{shop.cuisine}</span>
            </p>
            <dl>
              <dt>住所</dt>
              <dd>{shop.address}</dd>
              {shop.access && (
                <>
                  <dt>アクセス</dt>
                  <dd>{shop.access}</dd>
                </>
              )}
              {shop.hours && (
                <>
                  <dt>営業時間</dt>
                  <dd>{shop.hours}</dd>
                </>
              )}
              {shop.closed && (
                <>
                  <dt>定休日</dt>
                  <dd>{shop.closed}</dd>
                </>
              )}
              {shop.url && (
                <>
                  <dt>公式</dt>
                  <dd>
                    <a
                      href={shop.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      店舗公式ページ
                    </a>
                  </dd>
                </>
              )}
            </dl>
          </li>
        )
      })}
    </ol>
    <p className="notice">
      ※営業時間・定休日・料金は変更になる場合があります。来店前に公式情報をご確認ください。
    </p>
  </aside>
)
