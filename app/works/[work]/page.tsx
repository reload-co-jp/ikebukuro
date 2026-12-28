import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { topicMetadata, TopicPage } from "@/components/topic-page"
import { getWorks } from "@/lib/topics"

type Props = { params: Promise<{ work: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getWorks().map((t) => ({ work: t.id }))

const find = async ({ params }: Props) => {
  const { work } = await params
  return getWorks().find((t) => t.id === work)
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
