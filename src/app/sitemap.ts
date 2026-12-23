import type { MetadataRoute } from "next"
import { getAllOrganizations, getProgramConfig } from "@/lib/data"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const config = getProgramConfig()
  const baseUrl = config.site.siteUrl.replace(/\/+$/, "")
  const organizations = getAllOrganizations()

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...organizations.map(org => ({
      url: `${baseUrl}/organization/${org.slug}/`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
