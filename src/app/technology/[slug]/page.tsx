import React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildCollectionMetadata } from "@/lib/seo-metadata"
import { SeoCollectionPage } from "@/components/seo-collection-page"

export const dynamicParams = false

interface TechnologyPageParams {
  slug: string
}

export function generateStaticParams(): TechnologyPageParams[] {
  return Array.from(getSeoCollections().technologyCollections.keys()).map(
    slug => ({ slug })
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<TechnologyPageParams>
}): Promise<Metadata> {
  const { slug } = await params
  const collection = getSeoCollections().technologyCollections.get(slug)
  if (!collection) return { title: "Not Found" }
  return buildCollectionMetadata(collection)
}

export default async function TechnologyCollectionPage({
  params,
}: {
  params: Promise<TechnologyPageParams>
}) {
  const { slug } = await params
  const collection = getSeoCollections().technologyCollections.get(slug)
  if (!collection) notFound()
  return <SeoCollectionPage collection={collection} />
}
