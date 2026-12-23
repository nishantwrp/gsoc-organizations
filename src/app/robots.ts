import type { MetadataRoute } from "next"
import { getProgramConfig } from "@/lib/data"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  const config = getProgramConfig()
  const baseUrl = config.site.siteUrl.replace(/\/+$/, "")

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
