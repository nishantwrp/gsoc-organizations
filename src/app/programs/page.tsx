import React from "react"
import type { Metadata } from "next"
import { getAllOrganizations, getProgramConfig } from "@/lib/data"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { PROGRAMS } from "@/data/programs"
import { AppShell } from "@/components/app-shell"
import { ErrorBoundary } from "@/components/error-boundary"
import { ProgramsExplorer } from "@/components/programs-explorer"

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title:
      "Open Source Mentorship Programs (LFX, Outreachy, GSoC, C4GT & More)",
    description: `Compare ${PROGRAMS.length} paid & community open-source mentorship programs for students and early-career developers — GSoC, LFX Mentorship, Outreachy, C4GT, MLH Fellowship, Summer of Bitcoin, OSPP, Season of KDE, and more with live deadlines and .ics reminders.`,
    pagePath: "/programs/",
    keywords: [
      "lfx mentorship",
      "outreachy",
      "open source mentorship programs",
      "gsoc alternatives",
      "paid open source internships",
      "c4gt",
      "summer of bitcoin",
      "mlh fellowship",
      "ospp",
    ],
  })
}

export default function ProgramsPage() {
  const config = getProgramConfig()
  const siteUrl = config.site.siteUrl
  const orgNameToSlug: Record<string, string> = {}
  for (const org of getAllOrganizations()) {
    orgNameToSlug[org.name] = org.slug
  }

  const faqs = [
    {
      question:
        "Which open-source mentorship programs are open to non-students or working professionals?",
      answer:
        "Google Summer of Code (18+ new contributors), LFX Mentorship, Outreachy, Code for GovTech (C4GT), MLH Fellowship, Linux Kernel Mentorship, Igalia Coding Experience, Season of KDE, and Djangonaut Space all welcome non-students or early-career developers.",
    },
    {
      question: "How does LFX Mentorship compare to Google Summer of Code?",
      answer:
        "LFX Mentorship runs 3 terms per year (Spring, Summer, Fall) with paid 12-week stipends ($3,000–$6,600 USD PPP-adjusted) focused heavily on Cloud Native (CNCF), Kubernetes, Linux Kernel, and Security, whereas GSoC runs once a year across ~185 diverse open-source organizations.",
    },
    {
      question:
        "How can I prepare before applications open for GSoC, LFX, or Outreachy?",
      answer:
        "Shortlist 2–3 active organizations matching your tech stack, set up their repository locally, read CONTRIBUTING.md, and land 1–3 well-tested pull requests on unclaimed issues before applications open. Check our First Contributions hub for a step-by-step playbook.",
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Open Source Mentorship & Early-Career Programs",
        description: `Curated comparison of ${PROGRAMS.length} paid and community open-source mentorship programs including GSoC, LFX Mentorship, Outreachy, C4GT, and MLH Fellowship.`,
        url: `${siteUrl}/programs/`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: PROGRAMS.length,
          itemListElement: PROGRAMS.map((prog, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: prog.name,
            url: prog.url,
          })),
        },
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
            name: "Open Source Programs",
            item: `${siteUrl}/programs/`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(faq => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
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
        <ProgramsExplorer
          programs={PROGRAMS}
          orgNameToSlug={orgNameToSlug}
          faqs={faqs}
        />
      </AppShell>
    </ErrorBoundary>
  )
}
