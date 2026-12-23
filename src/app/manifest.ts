import type { MetadataRoute } from "next"
import { getProgramConfig } from "@/lib/data"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  const config = getProgramConfig()

  return {
    name: config.site.title,
    short_name: config.site.title,
    description: config.site.description,
    start_url: "/",
    background_color: "#ffffff",
    theme_color: "#db6400",
    display: "minimal-ui",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  }
}
