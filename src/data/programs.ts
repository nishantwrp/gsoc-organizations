/**
 * Curated directory of open-source mentorship, internship, and early-career
 * developer programs beyond (and including) Google Summer of Code.
 *
 * Dates represent verified/typical recurring windows. Users should always
 * confirm final deadlines on each program's official website.
 */

export interface ProgramApplicationWindow {
  label: string
  openDate?: string
  closeDate?: string
  eventTitle?: string
  rolling?: boolean
}

export interface OpenSourceProgram {
  id: string
  name: string
  shortName: string
  organizer: string
  tagline: string
  url: string
  timelineUrl: string
  paid: boolean
  stipend: string
  cadence: string
  eligibility: string[]
  studentOnly: boolean
  beginnerFriendly: boolean
  region: string
  tracks: string[]
  applicationWindow: ProgramApplicationWindow
  featuredOrgs: string[]
}

export interface ProgramLiveStatus {
  key: "open" | "soon" | "rolling" | "upcoming"
  label: string
  tone: "success" | "warning" | "info" | "neutral"
}

export const PROGRAMS: OpenSourceProgram[] = [
  {
    id: "gsoc",
    name: "Google Summer of Code (GSoC)",
    shortName: "GSoC",
    organizer: "Google Open Source",
    tagline:
      "Global 12+ week mentored open-source coding program connecting new contributors with ~185 open-source organizations.",
    url: "https://summerofcode.withgoogle.com/",
    timelineUrl: "https://developers.google.com/open-source/gsoc/timeline",
    paid: true,
    stipend: "$1,500 – $6,600 USD (PPP & project-size adjusted)",
    cadence: "Annual (Feb – Aug)",
    eligibility: ["18+ contributors", "Students", "Early-career / New to OSS"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "AI/ML", "Web", "Systems", "Cloud", "Science"],
    applicationWindow: {
      label: "Mar 15 – Mar 30, 2027 (Orgs announced Feb 18, 2027)",
      openDate: "2027-03-15",
      closeDate: "2027-03-30",
      eventTitle: "GSoC 2027 Contributor Applications Open",
    },
    featuredOrgs: [
      "The Apache Software Foundation",
      "NumFOCUS",
      "Python Software Foundation",
      "Zulip",
      "CERN-HSF",
    ],
  },
  {
    id: "lfx-mentorship",
    name: "LFX Mentorship",
    shortName: "LFX Mentorship",
    organizer: "The Linux Foundation & CNCF",
    tagline:
      "Paid 12-week remote mentorships across Kubernetes, Prometheus, Envoy, Linux Kernel, Hyperledger/LFDT, and cloud-native foundations — running three terms every year.",
    url: "https://mentorship.linuxfoundation.org/",
    timelineUrl:
      "https://github.com/cncf/mentoring/tree/main/programs/lfx-mentorship",
    paid: true,
    stipend: "$3,000 – $6,600 USD (regional PPP tiers)",
    cadence: "3 terms / year (Spring, Summer, Fall)",
    eligibility: ["Students", "Early-career developers", "Career switchers"],
    studentOnly: false,
    beginnerFriendly: false,
    region: "Global",
    tracks: ["Cloud", "Systems", "Security", "DevOps", "Code", "Docs"],
    applicationWindow: {
      label:
        "Term 1 (Spring): ~Feb · Term 2 (Summer): ~May · Term 3 (Fall): ~Aug",
      openDate: "2027-02-01",
      closeDate: "2027-02-18",
      eventTitle: "LFX Mentorship Spring Term Applications (Typical Window)",
    },
    featuredOrgs: [
      "CNCF",
      "The Linux Foundation",
      "Meshery",
      "KubeVirt",
      "Kubeflow",
      "Konflux",
    ],
  },
  {
    id: "outreachy",
    name: "Outreachy",
    shortName: "Outreachy",
    organizer: "Software Freedom Conservancy",
    tagline:
      "Paid, remote 3-month open-source internships supporting people subject to systemic bias and underrepresentation in tech across code, UX, docs, and data science.",
    url: "https://www.outreachy.org/",
    timelineUrl: "https://www.outreachy.org/apply/",
    paid: true,
    stipend: "$7,000 USD total stipend",
    cadence: "2 rounds / year (May & December)",
    eligibility: [
      "Underrepresented groups in tech",
      "Students & Non-students",
      "Career switchers",
    ],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Docs", "Design", "AI/ML", "Systems", "Web"],
    applicationWindow: {
      label: "May round: ~Feb initial app · Dec round: ~Aug initial app",
      openDate: "2027-02-05",
      closeDate: "2027-02-15",
      eventTitle: "Outreachy May 2027 Initial Applications (Typical Window)",
    },
    featuredOrgs: [
      "GNOME Foundation",
      "Debian",
      "Wikimedia Foundation",
      "LibreOffice",
      "The Rust Foundation",
      "Git",
      "Zulip",
      "QEMU",
    ],
  },
  {
    id: "c4gt",
    name: "Code for GovTech (C4GT)",
    shortName: "C4GT",
    organizer: "Samagra / Digital Public Goods Alliance",
    tagline:
      "Dedicated mentoring program building population-scale Digital Public Goods (DPGs) across health, governance, education, and open-source infrastructure in India.",
    url: "https://www.codeforgovtech.in/",
    timelineUrl: "https://www.codeforgovtech.in/",
    paid: true,
    stipend: "₹1,00,000 INR (Dedicated Mentoring Program)",
    cadence: "Annual (Apr – Aug) + Year-round Community Program",
    eligibility: [
      "Students",
      "Working professionals",
      "Early-career developers",
    ],
    studentOnly: false,
    beginnerFriendly: true,
    region: "India & Global DPGs",
    tracks: ["Code", "Web", "AI/ML", "Cloud", "Mobile"],
    applicationWindow: {
      label: "Dedicated Mentoring: ~April 2027 · Community tickets year-round",
      openDate: "2027-04-01",
      closeDate: "2027-05-05",
      eventTitle: "Code for GovTech (C4GT) 2027 Applications (Typical Window)",
    },
    featuredOrgs: [
      "OpenMRS",
      "The Mifos Initiative",
      "Open HealthCare Network",
    ],
  },
  {
    id: "summer-of-bitcoin",
    name: "Summer of Bitcoin",
    shortName: "Summer of Bitcoin",
    organizer: "Summer of Bitcoin",
    tagline:
      "Global paid summer internship introducing university students to Bitcoin open-source protocol development, Lightning Network, and open-source product design.",
    url: "https://www.summerofbitcoin.org/",
    timelineUrl: "https://www.summerofbitcoin.org/",
    paid: true,
    stipend: "$3,000 USD (paid in Bitcoin)",
    cadence: "Annual (Jan – Aug)",
    eligibility: ["University students (Dev & Design tracks)"],
    studentOnly: true,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Design", "Security", "Systems"],
    applicationWindow: {
      label: "Applications open ~January – February 2027",
      openDate: "2027-01-15",
      closeDate: "2027-02-20",
      eventTitle: "Summer of Bitcoin 2027 Applications (Typical Window)",
    },
    featuredOrgs: [],
  },
  {
    id: "mlh-fellowship",
    name: "MLH Fellowship",
    shortName: "MLH Fellowship",
    organizer: "Major League Hacking",
    tagline:
      "12-week remote engineering fellowship with Open Source, Software Engineering, and Site Reliability Engineering tracks working directly on major OSS codebases.",
    url: "https://fellowship.mlh.io/",
    timelineUrl: "https://fellowship.mlh.io/",
    paid: true,
    stipend: "Need-based educational stipend",
    cadence: "3 batches / year (Spring, Summer, Fall)",
    eligibility: ["Students", "Recent graduates", "Early-career developers"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Web", "DevOps", "Cloud"],
    applicationWindow: {
      label: "Rolling applications across Spring, Summer & Fall cohorts",
      rolling: true,
    },
    featuredOrgs: [],
  },
  {
    id: "ospp",
    name: "Open Source Promotion Plan (OSPP)",
    shortName: "OSPP",
    organizer: "Institute of Software, Chinese Academy of Sciences",
    tagline:
      "Global summer program connecting university students with open-source communities worldwide on scoped 3-month engineering projects.",
    url: "https://summer-ospp.ac.cn/",
    timelineUrl: "https://summer-ospp.ac.cn/",
    paid: true,
    stipend: "¥4,000 – ¥12,000 CNY (by project difficulty)",
    cadence: "Annual (Apr – Sep)",
    eligibility: ["University students worldwide (18+)"],
    studentOnly: true,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Systems", "Cloud", "AI/ML", "Web"],
    applicationWindow: {
      label: "Student applications typically open ~April – June",
      openDate: "2027-04-30",
      closeDate: "2027-06-04",
      eventTitle: "OSPP 2027 Student Applications (Typical Window)",
    },
    featuredOrgs: ["The Apache Software Foundation", "RISC-V", "KubeVirt"],
  },
  {
    id: "lkmp",
    name: "Linux Kernel Mentorship Program (LKMP)",
    shortName: "LKMP",
    organizer: "The Linux Foundation",
    tagline:
      "Structured mentorship for developers learning Linux kernel bug fixing, subsystem maintenance, testing, and kernel documentation.",
    url: "https://wiki.linuxfoundation.org/lkmp",
    timelineUrl: "https://wiki.linuxfoundation.org/lkmp",
    paid: true,
    stipend: "Paid & unpaid tracks via LFX Mentorship",
    cadence: "3 terms / year (Spring, Summer, Fall)",
    eligibility: ["Students", "Early-career systems engineers"],
    studentOnly: false,
    beginnerFriendly: false,
    region: "Global",
    tracks: ["Systems", "Security", "Code", "Docs"],
    applicationWindow: {
      label: "Spring (~Feb), Summer (~May), Fall (~Aug) via LFX",
      openDate: "2027-02-01",
      closeDate: "2027-02-20",
      eventTitle: "Linux Kernel Mentorship Applications (Typical Window)",
    },
    featuredOrgs: ["The Linux Foundation", "QEMU"],
  },
  {
    id: "igalia-ce",
    name: "Igalia Coding Experience (ICE)",
    shortName: "Igalia CE",
    organizer: "Igalia",
    tagline:
      "Mentored open-source internship working alongside Igalia engineers on browser engines (Chromium, WebKit, Servo), graphics drivers (Mesa), and compilers.",
    url: "https://www.igalia.com/coding-experience/",
    timelineUrl: "https://www.igalia.com/coding-experience/",
    paid: true,
    stipend: "~$7,000 USD",
    cadence: "Periodic / Rolling cohorts",
    eligibility: ["Students", "Early-career C++/Rust/Web engines devs"],
    studentOnly: false,
    beginnerFriendly: false,
    region: "Global",
    tracks: ["Systems", "Code", "Web"],
    applicationWindow: {
      label: "Periodic / rolling cohorts announced on official page",
      rolling: true,
    },
    featuredOrgs: ["LLVM Compiler Infrastructure"],
  },
  {
    id: "esoc",
    name: "European Summer of Code (ESoC)",
    shortName: "ESoC",
    organizer: "European Open Source AI & Research Community",
    tagline:
      "Mentored open-source program focusing on AI, data science, open research, and open-source software projects with project-based stipends.",
    url: "https://www.esoc.dev/",
    timelineUrl: "https://www.esoc.dev/",
    paid: true,
    stipend: "Project-based stipends",
    cadence: "Annual (Feb – Aug)",
    eligibility: ["Students", "Early-career contributors"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Europe & Global",
    tracks: ["AI/ML", "Code", "Science"],
    applicationWindow: {
      label: "Applications typically open ~February – March",
      openDate: "2027-02-15",
      closeDate: "2027-03-31",
      eventTitle: "European Summer of Code 2027 Applications (Typical Window)",
    },
    featuredOrgs: [],
  },
  {
    id: "fossee",
    name: "FOSSEE Summer Fellowship",
    shortName: "FOSSEE",
    organizer: "IIT Bombay (FOSSEE)",
    tagline:
      "Open-source scientific & engineering fellowship spanning Python, Scilab, eSim, OpenFOAM, DWSIM, and open hardware tools.",
    url: "https://fossee.in/fellowship",
    timelineUrl: "https://fossee.in/fellowship",
    paid: true,
    stipend: "Fellowship stipend + certificate",
    cadence: "Annual (Feb – Jul)",
    eligibility: ["University students"],
    studentOnly: true,
    beginnerFriendly: true,
    region: "India & Global",
    tracks: ["Science", "Code", "AI/ML"],
    applicationWindow: {
      label: "Screening tasks typically open ~February – March",
      openDate: "2027-02-15",
      closeDate: "2027-03-31",
      eventTitle: "FOSSEE Summer Fellowship 2027 (Typical Window)",
    },
    featuredOrgs: [],
  },
  {
    id: "season-of-kde",
    name: "Season of KDE",
    shortName: "Season of KDE",
    organizer: "KDE Community",
    tagline:
      "Welcoming winter mentorship program for newcomers contributing code, documentation, promo, or design across KDE desktop apps (Krita, Kdenlive, Plasma).",
    url: "https://season.kde.org/",
    timelineUrl: "https://season.kde.org/",
    paid: false,
    stipend: "Certificate, mentorship & KDE swag (unpaid)",
    cadence: "Annual (Dec – Mar)",
    eligibility: ["Beginners", "Students", "Non-students"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Docs", "Design"],
    applicationWindow: {
      label: "Applications typically open ~December – January",
      openDate: "2026-12-10",
      closeDate: "2027-01-15",
      eventTitle: "Season of KDE Applications Window",
    },
    featuredOrgs: ["KDE Community"],
  },
  {
    id: "djangonaut-space",
    name: "Djangonaut Space",
    shortName: "Djangonaut Space",
    organizer: "Django Community",
    tagline:
      "8-week high-touch group mentorship helping developers become confident, long-term contributors to Django and the broader Python/Django ecosystem.",
    url: "https://djangonaut.space/",
    timelineUrl: "https://djangonaut.space/",
    paid: false,
    stipend: "Free community mentorship (unpaid)",
    cadence: "Multiple cohorts / year",
    eligibility: ["Beginner-to-intermediate Python/Django devs"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Web", "Docs"],
    applicationWindow: {
      label: "Periodic cohorts announced throughout the year",
      rolling: true,
    },
    featuredOrgs: ["Django Software Foundation", "Wagtail"],
  },
  {
    id: "hacktoberfest",
    name: "Hacktoberfest",
    shortName: "Hacktoberfest",
    organizer: "DigitalOcean & OSS Sponsors",
    tagline:
      "Month-long October celebration of open-source software ideal for making your first 4 meaningful pull requests across thousands of participating repositories.",
    url: "https://hacktoberfest.com/",
    timelineUrl: "https://hacktoberfest.com/",
    paid: false,
    stipend: "Digital badges / recognition (unpaid)",
    cadence: "Annual (October)",
    eligibility: ["Everyone — great for first-time contributors"],
    studentOnly: false,
    beginnerFriendly: true,
    region: "Global",
    tracks: ["Code", "Docs", "Web", "AI/ML", "Design"],
    applicationWindow: {
      label: "October 1 – October 31 every year",
      openDate: "2027-10-01",
      closeDate: "2027-10-31",
      eventTitle: "Hacktoberfest 2027 Starts",
    },
    featuredOrgs: [],
  },
]

/**
 * Computes a live display status for a program based on the current date.
 */
export function getProgramLiveStatus(
  program: OpenSourceProgram,
  now: Date = new Date()
): ProgramLiveStatus {
  const win = program.applicationWindow
  if (!win || win.rolling || !win.openDate || !win.closeDate) {
    return { key: "rolling", label: "Rolling / Periodic", tone: "info" }
  }
  const open = new Date(`${win.openDate}T00:00:00Z`)
  const close = new Date(`${win.closeDate}T23:59:59Z`)
  const msInDay = 1000 * 60 * 60 * 24

  if (now >= open && now <= close) {
    const daysLeft = Math.max(
      0,
      Math.ceil((close.getTime() - now.getTime()) / msInDay)
    )
    return {
      key: "open",
      label: daysLeft <= 1 ? "Open — closes soon" : `Open (${daysLeft}d left)`,
      tone: "success",
    }
  }
  if (now < open) {
    const daysUntil = Math.ceil((open.getTime() - now.getTime()) / msInDay)
    if (daysUntil <= 45) {
      return {
        key: "soon",
        label: `Opens in ~${daysUntil}d`,
        tone: "warning",
      }
    }
    return {
      key: "upcoming",
      label: "Upcoming cycle",
      tone: "info",
    }
  }
  return {
    key: "upcoming",
    label: "Next cycle TBA",
    tone: "neutral",
  }
}

/**
 * Generates an RFC 5545 .ics calendar file string for a program deadline.
 */
export function buildProgramIcsContent(
  program: OpenSourceProgram
): string | null {
  const win = program.applicationWindow
  if (!win || !win.openDate) return null

  const startStr = win.openDate.replace(/-/g, "")
  const endDateObj = new Date(`${win.openDate}T00:00:00Z`)
  endDateObj.setUTCDate(endDateObj.getUTCDate() + 1)
  const endStr = endDateObj.toISOString().slice(0, 10).replace(/-/g, "")
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z")

  const summary = (win.eventTitle || `${program.name} Applications`).replace(
    /,/g,
    "\\,"
  )
  const desc =
    `${program.tagline} Verify official dates at ${program.timelineUrl || program.url}`.replace(
      /\n/g,
      " "
    )

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GSoC Organizations//Open Source Programs//EN",
    "BEGIN:VEVENT",
    `UID:${program.id}-${startStr}@gsocorganizations.dev`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${startStr}`,
    `DTEND;VALUE=DATE:${endStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc}`,
    `URL:${program.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}
