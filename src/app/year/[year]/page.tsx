import React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildCollectionMetadata } from "@/lib/seo-metadata"
import { SeoCollectionPage } from "@/components/seo-collection-page"

export const dynamicParams = false

interface YearPageParams {
  year: string
}

export function generateStaticParams(): YearPageParams[] {
  return Array.from(getSeoCollections().yearCollections.keys()).map(year => ({
    year,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<YearPageParams>
}): Promise<Metadata> {
  const { year } = await params
  const collection = getSeoCollections().yearCollections.get(year)
  if (!collection) return { title: "Not Found" }
  return buildCollectionMetadata(collection)
}

export default async function YearCollectionPage({
  params,
}: {
  params: Promise<YearPageParams>
}) {
  const { year } = await params
  const collection = getSeoCollections().yearCollections.get(year)
  if (!collection) notFound()
  return <SeoCollectionPage collection={collection} />
}
