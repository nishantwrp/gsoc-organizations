export type ProgramStage =
  | "programAnnounced"
  | "orgsAnnounced"
  | "projectsAnnounced"
  | "programFinished"

export interface NotificationSegment {
  text: string
  href?: string
}

export interface ProgramNotification {
  enabled: boolean
  segments: NotificationSegment[]
}

export interface ProgramConfig {
  currentYear: number
  programStage: ProgramStage
  freshnessWindowYears: number
  site: {
    title: string
    siteUrl: string
    description: string
  }
  notification: ProgramNotification
  analytics: {
    gtagId: string
    adClientId: string
    homeAdSlot: string
    orgAdSlot: string
  }
}

export interface Project {
  title: string
  short_description: string
  description?: string
  student_name: string
  code_url: string
  project_url: string
}

export interface OrganizationYear {
  projects_url: string
  num_projects: number
  projects: Project[]
}

export interface Organization {
  name: string
  slug: string
  url: string
  image_url: string
  image_background_color: string
  description: string
  category: string
  topics: string[]
  technologies: string[]
  years: Record<string, OrganizationYear>
  irc_channel: string
  contact_email: string
  mailing_list: string
  twitter_url: string
  blog_url: string
  ideas_url: string
  guide_url: string
}

export interface OrganizationSummary {
  name: string
  slug: string
  image_url: string
  image_background_color: string
  description: string
  category: string
  topics: string[]
  technologies: string[]
  years: string[]
  totalProjects: number
}

export interface FilterOption {
  name: string
  frequency: number
}

export type FilterKey =
  | "years"
  | "categories"
  | "technologies"
  | "topics"
  | "shortcuts"

export type FilterState = Record<FilterKey, string[]>

export interface FilterCatalog {
  years: FilterOption[]
  categories: FilterOption[]
  technologies: FilterOption[]
  topics: FilterOption[]
  shortcuts: FilterOption[]
}

export type SortOption =
  | "default"
  | "name-asc"
  | "projects-desc"
  | "years-desc"
  | "recent"
