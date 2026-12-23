import React from "react"
import type { Metadata } from "next"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildCollectionMetadata } from "@/lib/seo-metadata"
import { SeoCollectionPage } from "@/components/seo-collection-page"

export function generateMetadata(): Metadata {
  return buildCollectionMetadata(getSeoCollections().firstTimeCollection)
}

export default function FirstTimeOrganizationsPage() {
  return (
    <SeoCollectionPage collection={getSeoCollections().firstTimeCollection} />
  )
}
