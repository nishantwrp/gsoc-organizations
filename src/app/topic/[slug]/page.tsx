import React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildCollectionMetadata } from "@/lib/seo-metadata"
import { SeoCollectionPage } from "@/components/seo-collection-page"

export const dynamicParams = false

interface TopicPageParams {
  slug: string
}

export function generateStaticParams(): TopicPageParams[] {
  return Array.from(getSeoCollections().topicCollections.keys()).map(slug => ({
    slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<TopicPageParams>
}): Promise<Metadata> {
  const { slug } = await params
  const collection = getSeoCollections().topicCollections.get(slug)
  if (!collection) return { title: "Not Found" }
  return buildCollectionMetadata(collection)
}

export default async function TopicCollectionPage({
  params,
}: {
  params: Promise<TopicPageParams>
}) {
  const { slug } = await params
  const collection = getSeoCollections().topicCollections.get(slug)
  if (!collection) notFound()
  return <SeoCollectionPage collection={collection} />
}
