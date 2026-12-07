import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { CATEGORIES } from "@/lib/articles"
import { getGenreArticles, getGourmetGenres } from "@/lib/gourmet"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "池袋グルメをジャンルから探す ラーメン・焼肉・スイーツ・物産展",
  description:
    "池袋のラーメン、焼肉、スイーツ・パン、物産展・グルメフェス、デパ地下など、グルメの新店・イベント情報をジャンル別にまとめています。",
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
      lead="ラーメンや焼肉の新店、スイーツのフェア、物産展など、池袋のグルメ情報をジャンルごとにまとめています。"
    />
    <ul className="area-cards">
      {getGourmetGenres().map((g) => (
        <li key={g.id}>
          <Link href={`/gourmet/${g.id}/`}>
            <h2>
              池袋の{g.name}
              <span className="area-list__count">
                （{getGenreArticles(g).length}件）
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
