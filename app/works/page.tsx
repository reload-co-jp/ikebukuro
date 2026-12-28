import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { pageMetadata } from "@/lib/seo"
import { getTopicArticles, getWorks, topicPath } from "@/lib/topics"

export const generateMetadata = () =>
  pageMetadata({
    title: "池袋のアニメ・キャラクターイベントを作品から探す",
    description: `${getWorks()
      .slice(0, 6)
      .map((w) => w.name)
      .join(
        "、"
      )}など、池袋で開かれるコラボカフェ・POP UPストア・展示会を作品・キャラクター別にまとめています。`,
    path: "/works/",
  })

const Page = () => (
  <>
    <Breadcrumb items={[{ name: "作品・キャラクター", href: "/works/" }]} />
    <PageHeader
      kicker="Works"
      title="池袋のイベントを作品・キャラクターから探す"
      lead="池袋で開かれるコラボカフェ、POP UPストア、展示会、グッズ販売の情報を、作品・キャラクターごとにまとめています。"
    />
    <ul className="area-cards">
      {getWorks().map((w) => (
        <li key={w.id}>
          <Link href={topicPath(w)}>
            <h2>
              {w.name}
              <span className="area-list__count">
                （{getTopicArticles(w).length}件）
              </span>
            </h2>
            <p>{w.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  </>
)

export default Page
