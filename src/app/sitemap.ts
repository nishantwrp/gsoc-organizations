import type { MetadataRoute } from "next"
import { getAllOrganizations, getProgramConfig } from "@/lib/data"
import { getAllSeoPaths } from "@/lib/seo-collections"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const config = getProgramConfig()
  const baseUrl = config.site.siteUrl.replace(/\/+$/, "")
  const organizations = getAllOrganizations()
  const seoPaths = ["/programs/", "/contribute/", ...getAllSeoPaths()]

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...seoPaths.map(path => ({
      url: `${baseUrl}${path}`,
      changeFrequency: "weekly" as const,
      priority:
        path === "/programs/" ||
        path === "/contribute/" ||
        path === "/stats/" ||
        path.startsWith("/year/")
          ? 0.9
          : 0.8,
    })),
    ...organizations.map(org => ({
      url: `${baseUrl}/organization/${org.slug}/`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
