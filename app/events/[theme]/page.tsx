import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { topicMetadata, TopicPage } from "@/components/topic-page"
import { getEventThemes } from "@/lib/topics"

type Props = { params: Promise<{ theme: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getEventThemes().map((t) => ({ theme: t.id }))

const find = async ({ params }: Props) => {
  const { theme } = await params
  return getEventThemes().find((t) => t.id === theme)
}

export const generateMetadata = async (props: Props): Promise<Metadata> => {
  const topic = await find(props)
  return topic ? topicMetadata(topic) : {}
}

const Page = async (props: Props) => {
  const topic = await find(props)
  if (!topic) notFound()
  return <TopicPage topic={topic} />
}

export default Page
