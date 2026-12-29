import type { Metadata } from "next"
import { getProgramConfig } from "./data"
import type { SeoCollectionData } from "./seo-collections"

export function buildCollectionMetadata(
  collection: SeoCollectionData
): Metadata {
  const config = getProgramConfig()
  const canonicalUrl = `${config.site.siteUrl}${collection.pagePath}`
  const fullTitle = `${collection.metaTitle} | ${config.site.title}`

  return {
    title: collection.metaTitle,
    description: collection.metaDescription,
    keywords: collection.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      title: fullTitle,
      description: collection.metaDescription,
      url: canonicalUrl,
      siteName: config.site.title,
      images: [
        {
          url: `${config.site.siteUrl}/images/screenshot.png`,
          alt: collection.heading,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: collection.metaDescription,
      images: [`${config.site.siteUrl}/images/screenshot.png`],
    },
  }
}

export function buildPageMetadata({
  title,
  description,
  pagePath,
  keywords,
}: {
  title: string
  description: string
  pagePath: string
  keywords?: string[]
}): Metadata {
  const config = getProgramConfig()
  const canonicalUrl = `${config.site.siteUrl}${pagePath}`
  const fullTitle = `${title} | ${config.site.title}`

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: config.site.title,
      images: [
        {
          url: `${config.site.siteUrl}/images/screenshot.png`,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [`${config.site.siteUrl}/images/screenshot.png`],
    },
  }
}
