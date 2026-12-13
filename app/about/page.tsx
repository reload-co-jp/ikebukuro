import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { siteName } from "@/lib/site"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "このサイトについて",
  description: `${siteName}の編集方針と運営会社について。池袋のイベント情報は主催者の公式サイトやプレスリリースなど一次情報を確認して掲載し、一覧は毎日更新しています。`,
  path: "/about/",
})

const Page = () => (
  <>
    <Breadcrumb items={[{ name: "このサイトについて", href: "/about/" }]} />
    <article className="article">
      <PageHeader kicker="About" title="このサイトについて" />
      <div className="prose">
        <p>
          {siteName}
          は、池袋で開催されるイベントや最新情報を紹介するニュースメディアです。サンシャインシティ、池袋西口公園、東武・西武百貨店、乙女ロード周辺のアニメショップ、トキワ荘ゆかりの南長崎、目白まで、豊島区の「今日行ける」情報をお届けします。
        </p>
        <h2 id="editorial-policy">編集方針</h2>
        <ul>
          <li>
            主催者の公式サイト・プレスリリース・施設の公式ページなど、一次情報を確認して記事を作成しています。
          </li>
          <li>各記事の末尾に出典・公式情報へのリンクを掲載しています。</li>
          <li>
            日程・料金・内容は変更されることがあります。お出かけ前に必ず公式情報をご確認ください。
          </li>
          <li>
            記事は{siteName}
            編集部が執筆・確認しています。各記事に公開日と、内容を更新した場合は更新日を表示しています。
          </li>
          <li>
            主催者・施設から対価を受け取って記事の内容を変えることはありません。広告は記事本文と区別して表示しています。
          </li>
          <li>
            サイトは毎日再生成され、「今日」「今週末」などの一覧は自動で更新されます。
          </li>
        </ul>
        <h2 id="corrections">掲載情報の修正について</h2>
        <p>
          掲載内容に誤りがある場合や、イベント情報の掲載をご希望の場合は、運営会社までお問い合わせください。誤りを確認した場合は速やかに記事を修正し、記事の更新日を改めます。
        </p>
        <h2 id="publisher">運営</h2>
        <p>
          <a
            href="https://reload.co.jp"
            target="_blank"
            rel="noopener noreferrer"
          >
            株式会社リロード
          </a>
        </p>
      </div>
    </article>
  </>
)

export default Page
