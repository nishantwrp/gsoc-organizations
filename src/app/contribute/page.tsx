import React from "react"
import type { Metadata } from "next"
import { getAllOrganizations, getProgramConfig } from "@/lib/data"
import { buildPageMetadata } from "@/lib/seo-metadata"
import {
  getOrgExtra,
  getUnclaimedGfiUrl,
  getGitHubOrgUrl,
} from "@/data/org-extras"
import { AppShell } from "@/components/app-shell"
import { ErrorBoundary } from "@/components/error-boundary"
import {
  ContributeHub,
  type StarterOrgEntry,
} from "@/components/contribute-hub"

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title:
      "Make Your First Open Source Contribution — Playbook & Good First Issues",
    description:
      "Step-by-step playbook to land your first merged open-source pull request: interactive 6-step checklist, stack-matched GSoC/LFX/Outreachy organizations with live unclaimed good first issues, etiquette guide, and PR template.",
    pagePath: "/contribute/",
    keywords: [
      "first open source contribution",
      "good first issue",
      "how to contribute to open source",
      "gsoc first pull request",
      "beginner open source organizations",
    ],
  })
}

const CHECKLIST_STEPS = [
  {
    id: "pick-org",
    title: "Shortlist 2–3 organizations matching your tech stack",
    detail:
      "Filter by a language you already write comfortably (e.g., Python, TypeScript, Go, C++, Rust) and look for repos with active commits in the last 30 days.",
  },
  {
    id: "build-local",
    title: "Fork, clone, build, and run tests locally first",
    detail:
      "Follow CONTRIBUTING.md and README.md before asking questions. Being able to run the test suite locally solves 80% of onboarding blockers.",
  },
  {
    id: "find-unclaimed",
    title: "Find an unclaimed issue with no open PR",
    detail:
      "Use our live 'no:assignee -linked:pr' GitHub search links below so you don't duplicate someone else's work — or report a genuine bug/docs gap you discovered while setting up.",
  },
  {
    id: "reproduce-scope",
    title: "Reproduce the bug or share a concise approach",
    detail:
      "Before coding, verify you can reproduce the issue locally. If an issue is ambiguous, post a short comment describing your proposed fix and wait briefly for confirmation.",
  },
  {
    id: "clean-pr",
    title: "Open a focused, well-tested pull request",
    detail:
      "Keep the diff minimal, include a unit test or screenshot, link the issue with 'Fixes #123', and never submit unverified AI-generated dumps.",
  },
  {
    id: "iterate-review",
    title: "Respond thoughtfully to maintainer code review",
    detail:
      "Treat review comments as free mentorship. Address feedback promptly, re-run tests, and keep the conversation polite and concise.",
  },
]

export default function ContributePage() {
  const config = getProgramConfig()
  const siteUrl = config.site.siteUrl
  const organizations = getAllOrganizations()

  const starterOrgs: StarterOrgEntry[] = organizations
    .map(org => {
      const extra = getOrgExtra(org.name)
      if (!extra) return null
      const years = Object.keys(org.years).sort()
      const totalProjects = Object.values(org.years).reduce(
        (sum, y) => sum + (y?.num_projects || 0),
        0
      )
      return {
        name: org.name,
        slug: org.slug,
        category: org.category,
        description: org.description,
        technologies: org.technologies,
        yearsCount: years.length,
        latestYear: years[years.length - 1] ?? "",
        totalProjects,
        guideUrl: org.guide_url || null,
        githubUrl: getGitHubOrgUrl(extra.github)!,
        gfiUrl: getUnclaimedGfiUrl(extra.github, extra.gfiLabel)!,
        gfiLabel: extra.gfiLabel || "good first issue",
        programs: extra.programs,
        beginnerNote: extra.beginnerNote,
      }
    })
    .filter((item): item is StarterOrgEntry => item !== null)
    .sort(
      (a, b) =>
        Number(b.latestYear) - Number(a.latestYear) ||
        b.programs.length - a.programs.length ||
        b.totalProjects - a.totalProjects
    )

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: "How to Make Your First Open Source Contribution",
        description:
          "A 6-step guide to choosing a beginner-friendly open-source repository, finding an unclaimed good first issue, and getting your first pull request merged.",
        step: CHECKLIST_STEPS.map((step, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: step.title,
          text: step.detail,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "First Contributions",
            item: `${siteUrl}/contribute/`,
          },
        ],
      },
    ],
  }

  return (
    <ErrorBoundary>
      <AppShell>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ContributeHub steps={CHECKLIST_STEPS} starterOrgs={starterOrgs} />
      </AppShell>
    </ErrorBoundary>
  )
}
