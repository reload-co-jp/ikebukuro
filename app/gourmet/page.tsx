import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { CATEGORIES } from "@/lib/articles"
import {
  getGenreArticles,
  getGenreShops,
  getGourmetGenres,
} from "@/lib/gourmet"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "池袋グルメをジャンルから探す ラーメン・カフェ・居酒屋・寿司・焼肉",
  description:
    "池袋のラーメン、カフェ・喫茶店、居酒屋、寿司、焼肉、ガチ中華、スイーツなど、飲食店の住所・営業時間と新店・イベント情報をジャンル別にまとめています。",
  path: "/gourmet/",
})

const Page = () => (
  <>
    <Breadcrumb
      items={[
        { name: CATEGORIES.gourmet.name, href: "/categories/gourmet/" },
        { name: "ジャンル別", href: "/gourmet/" },
      ]}
    />
    <PageHeader
      kicker="Gourmet"
      title="池袋グルメをジャンルから探す"
      lead="ラーメン、カフェ、居酒屋、寿司などの店舗一覧と、新店、スイーツのフェア、物産展の情報をジャンルごとにまとめています。"
    />
    <ul className="area-cards">
      {getGourmetGenres().map((g) => (
        <li key={g.id}>
          <Link href={`/gourmet/${g.id}/`}>
            <h2>
              池袋の{g.name}
              <span className="area-list__count">
                （
                {getGenreShops(g).length > 0
                  ? `${getGenreShops(g).length}店`
                  : `${getGenreArticles(g).length}件`}
                ）
              </span>
            </h2>
            <p>{g.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  </>
)

export default Page
