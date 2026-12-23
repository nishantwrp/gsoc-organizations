import React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildCollectionMetadata } from "@/lib/seo-metadata"
import { SeoCollectionPage } from "@/components/seo-collection-page"

export const dynamicParams = false

interface CategoryPageParams {
  slug: string
}

export function generateStaticParams(): CategoryPageParams[] {
  return Array.from(getSeoCollections().categoryCollections.keys()).map(
    slug => ({ slug })
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<CategoryPageParams>
}): Promise<Metadata> {
  const { slug } = await params
  const collection = getSeoCollections().categoryCollections.get(slug)
  if (!collection) return { title: "Not Found" }
  return buildCollectionMetadata(collection)
}

export default async function CategoryCollectionPage({
  params,
}: {
  params: Promise<CategoryPageParams>
}) {
  const { slug } = await params
  const collection = getSeoCollections().categoryCollections.get(slug)
  if (!collection) notFound()
  return <SeoCollectionPage collection={collection} />
}
