import slugify from "slugify"

export function getOrgSlug(name: string): string {
  return slugify(name, { lower: true })
}
