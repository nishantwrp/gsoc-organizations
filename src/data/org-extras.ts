/**
 * Curated organization extras keyed by canonical organization name:
 * - github: GitHub organization handle (used for repo links & live unclaimed GFI search)
 * - programs: Additional mentorship programs the org participates in (beyond GSoC)
 * - gfiLabel: Custom beginner issue label when different from "good first issue"
 * - beginnerNote: Actionable tip for first-time contributors
 */

export interface OrgExtra {
  github: string
  programs: string[]
  gfiLabel?: string
  beginnerNote: string
}

export const ORG_EXTRAS: Record<string, OrgExtra> = {
  "The Apache Software Foundation": {
    github: "apache",
    programs: ["OSPP"],
    beginnerNote:
      "Umbrella org with 350+ projects (Airflow, Beam, Kafka, Superset). Pick one specific Apache project repo and read its CONTRIBUTING.md first.",
  },
  CNCF: {
    github: "cncf",
    programs: ["LFX Mentorship", "Outreachy"],
    beginnerNote:
      "Participates heavily in all 3 annual LFX Mentorship terms (Kubernetes, Prometheus, Envoy, Thanos, Meshery).",
  },
  "The Linux Foundation": {
    github: "linuxfoundation",
    programs: ["LFX Mentorship", "LKMP", "Outreachy"],
    beginnerNote:
      "Runs LFX Mentorship across cloud, security, embedded, and Linux kernel subsystems year-round.",
  },
  "GNOME Foundation": {
    github: "GNOME",
    programs: ["Outreachy"],
    beginnerNote:
      "Primary development happens on gitlab.gnome.org with 'Newcomers' issue labels and welcoming Matrix channels.",
  },
  "KDE Community": {
    github: "KDE",
    programs: ["Season of KDE"],
    beginnerNote:
      "Also runs Season of KDE in winter — great low-pressure way to land your first Qt/C++/QML or docs contribution before GSoC.",
  },
  "Django Software Foundation": {
    github: "django",
    programs: ["Djangonaut Space"],
    beginnerNote:
      "Check Django's 'Easy pickings' tickets on Trac and consider Djangonaut Space cohorts for structured mentorship.",
  },
  Wagtail: {
    github: "wagtail",
    programs: ["Djangonaut Space", "Outreachy"],
    beginnerNote:
      "Very well-documented contributor setup and friendly Slack community for Python/Django/React newcomers.",
  },
  Zulip: {
    github: "zulip",
    programs: ["Outreachy"],
    beginnerNote:
      "Famous for detailed contributor documentation, fast reviews, and active Zulip chat. Start with small backend/frontend issues.",
  },
  "Python Software Foundation": {
    github: "python",
    programs: [],
    beginnerNote:
      "Umbrella org for Python ecosystem sub-orgs. Check sub-project issue trackers and mailing lists early.",
  },
  NumFOCUS: {
    github: "numfocus",
    programs: [],
    beginnerNote:
      "Umbrella for NumPy, SciPy, pandas, Matplotlib, Jupyter, and more — each sub-project has its own GitHub org and good first issues.",
  },
  SymPy: {
    github: "sympy",
    programs: [],
    gfiLabel: "Easy to Fix",
    beginnerNote:
      "Pure-Python codebase with clear test suite and an 'Easy to Fix' label ideal for first PRs.",
  },
  "Oppia Foundation": {
    github: "oppia",
    programs: ["Outreachy"],
    beginnerNote:
      "Detailed wiki onboarding checklists and dedicated starter issues for Python, Angular, and Android contributors.",
  },
  "OWASP Foundation": {
    github: "OWASP",
    programs: [],
    beginnerNote:
      "Umbrella org (ZAP, Juice Shop, Nest, BLT). Pick one active OWASP project repo and verify issues are unclaimed before commenting.",
  },
  "LLVM Compiler Infrastructure": {
    github: "llvm",
    programs: ["Outreachy", "Igalia CE"],
    beginnerNote:
      "Look for 'good first issue' and 'beginner' labels in llvm/llvm-project and discuss approach on LLVM Discourse.",
  },
  "The Rust Foundation": {
    github: "rust-lang",
    programs: ["Outreachy"],
    gfiLabel: "E-easy",
    beginnerNote:
      "Uses 'E-easy' and 'E-mentor' labels across rust-lang repos with clear mentoring instructions in issue comments.",
  },
  "Wikimedia Foundation": {
    github: "wikimedia",
    programs: ["Outreachy"],
    beginnerNote:
      "Issues are tracked primarily on Phabricator (phabricator.wikimedia.org) under the 'good first task' tag.",
  },
  LibreOffice: {
    github: "LibreOffice",
    programs: ["Outreachy"],
    beginnerNote:
      "Uses 'EasyHacks' on Bugzilla and Gerrit for code reviews — completing one EasyHack is strongly recommended.",
  },
  Debian: {
    github: "Debian",
    programs: ["Outreachy"],
    beginnerNote:
      "Explore Debian Salsa (salsa.debian.org) and newcomer-tagged bugs across packaging, Python, C++, and infra.",
  },
  Git: {
    github: "git",
    programs: ["Outreachy"],
    beginnerNote:
      "Requires completing a small 'microproject' via the Git mailing list workflow — excellent practice in C and code review.",
  },
  QEMU: {
    github: "qemu",
    programs: ["Outreachy", "LKMP"],
    beginnerNote:
      "Bite-sized tasks are listed on the QEMU wiki; patches are submitted via git-send-email to qemu-devel.",
  },
  "The Mifos Initiative": {
    github: "openMF",
    programs: ["C4GT"],
    beginnerNote:
      "Active Java/Kotlin/Angular fintech repositories with frequent beginner issues and active Slack/Gitter channels.",
  },
  OpenMRS: {
    github: "openmrs",
    programs: ["C4GT"],
    beginnerNote:
      "Uses Jira for 'intro' tickets across Java, React/TypeScript, and healthcare EMR modules.",
  },
  "Open HealthCare Network": {
    github: "ohcnetwork",
    programs: ["C4GT"],
    beginnerNote:
      "Very active TypeScript/React and Python/Django repos with clear good first issues and Slack community.",
  },
  FOSSASIA: {
    github: "fossasia",
    programs: [],
    beginnerNote:
      "Large set of web, mobile, and hardware repos (Eventyay, Badge Magic, PSLab) with frequent PR reviews.",
  },
  AOSSIE: {
    github: "AOSSIE-Org",
    programs: [],
    beginnerNote:
      "Student-friendly umbrella org with Flutter, JavaScript, Python, and AI/blockchain repositories.",
  },
  Meshery: {
    github: "meshery",
    programs: ["LFX Mentorship"],
    beginnerNote:
      "Very active Go, React/Next.js, and Kubernetes community with weekly newcomer calls and LFX + GSoC slots.",
  },
  Kubeflow: {
    github: "kubeflow",
    programs: ["LFX Mentorship"],
    beginnerNote:
      "CNCF ML platform on Kubernetes (Go, Python, TypeScript) participating in both GSoC and LFX Mentorship.",
  },
  KubeVirt: {
    github: "kubevirt",
    programs: ["LFX Mentorship", "OSPP"],
    beginnerNote:
      "Kubernetes virtualization in Go — check good first issues across kubevirt/kubevirt.",
  },
  Konflux: {
    github: "konflux-ci",
    programs: ["LFX Mentorship"],
    beginnerNote: "Cloud-native build & release platform in Go and Kubernetes.",
  },
  "rocket.chat": {
    github: "RocketChat",
    programs: [],
    beginnerNote:
      "Active TypeScript, React, Node.js, and AI/apps ecosystem — join open.rocket.chat #gsoc channel.",
  },
  Joplin: {
    github: "laurent22",
    programs: [],
    beginnerNote:
      "Popular TypeScript/React/React Native note-taking app with a well-structured monorepo and clear contribution guide.",
  },
  Oppia: {
    github: "oppia",
    programs: ["Outreachy"],
    beginnerNote:
      "Structured onboarding for Python, Angular/TypeScript, and Android.",
  },
  "CircuitVerse.org": {
    github: "CircuitVerse",
    programs: [],
    beginnerNote:
      "Ruby on Rails, JavaScript, and Vue/Flutter repos with clear beginner issues and welcoming maintainers.",
  },
  "CCExtractor Development": {
    github: "CCExtractor",
    programs: [],
    beginnerNote:
      "C, Rust, Flutter, and Linux multimedia tools with active Zulip chat and direct mentor feedback.",
  },
  "Blender Foundation": {
    github: "blender",
    programs: [],
    beginnerNote:
      "Development happens on projects.blender.org (C/C++/Python). Start by building Blender locally and tackling a 'Good First Issue'.",
  },
  "Godot Engine": {
    github: "godotengine",
    programs: [],
    beginnerNote:
      "Huge C++ game engine community with 'good first issue' and 'junior job' labels.",
  },
  "JSON Schema": {
    github: "json-schema-org",
    programs: [],
    beginnerNote:
      "Very friendly TypeScript/Next.js/Java/Python ecosystem with active Slack and clear docs/tooling starter issues.",
  },
  Jenkins: {
    github: "jenkinsci",
    programs: [],
    beginnerNote:
      "Java, Go, and DevOps plugins with active Gitter/Discourse forums and beginner-friendly documentation/plugin issues.",
  },
  "JabRef e.V.": {
    github: "JabRef",
    programs: [],
    beginnerNote:
      "Well-tested Java/JavaFX desktop app with clear 'good first issue' tags and responsive code reviews.",
  },
  AnkiDroid: {
    github: "ankidroid",
    programs: [],
    beginnerNote:
      "Kotlin/Android flashcard app with an active Discord and clear starter bugs.",
  },
  FreeCAD: {
    github: "FreeCAD",
    programs: [],
    beginnerNote: "C++ and Python 3D CAD project with active forum and GitHub.",
  },
  ArduPilot: {
    github: "ArduPilot",
    programs: [],
    beginnerNote:
      "C++/Python autopilot software with SITL simulator — no physical drone required to contribute.",
  },
  "The Julia Language": {
    github: "JuliaLang",
    programs: [],
    beginnerNote:
      "Julia, compiler, and scientific computing packages with welcoming Zulip/Slack communities.",
  },
  "CERN-HSF": {
    github: "HSF",
    programs: [],
    beginnerNote:
      "Particle physics & scientific ML umbrella (ROOT, Geant4, scikit-hep) in C++ and Python.",
  },
  "Machine Learning for Science (ML4SCI)": {
    github: "ML4SCI",
    programs: [],
    beginnerNote:
      "PyTorch/TensorFlow scientific ML projects — check evaluation test tasks published on their ideas page.",
  },
  AboutCode: {
    github: "aboutcode-org",
    programs: [],
    beginnerNote:
      "Python/Django security & SBOM tools (ScanCode, VulnerableCode) with responsive Gitter/Matrix maintainers.",
  },
  "The Honeynet Project": {
    github: "honeynet",
    programs: [],
    beginnerNote:
      "Cybersecurity & threat intelligence (IntelOwl, GreedyBear) in Python/Django/React.",
  },
  stdlib: {
    github: "stdlib-js",
    programs: [],
    beginnerNote:
      "JavaScript/TypeScript/C numerical library with exceptionally thorough PR conventions and starter issues.",
  },
  "Processing Foundation": {
    github: "processing",
    programs: [],
    beginnerNote:
      "Java, p5.js (JavaScript), and creative coding tools welcoming both code and accessibility/docs contributors.",
  },
  "Sugar Labs": {
    github: "sugarlabs",
    programs: [],
    beginnerNote:
      "Educational software in Python, JavaScript, and React/Music Blocks with friendly Matrix chat.",
  },
  "Open Food Facts": {
    github: "openfoodfacts",
    programs: [],
    beginnerNote:
      "Flutter/Dart, Python, Perl, and AI/OCR repos with well-labeled good first issues and Slack.",
  },
  OpenWISP: {
    github: "openwisp",
    programs: [],
    beginnerNote:
      "Python/Django networking suite with automated test suites and structured contributor guidelines.",
  },
  "API Dash": {
    github: "foss42",
    programs: [],
    beginnerNote:
      "Flutter/Dart and AI API client with active Discord and clearly scoped starter tasks.",
  },
  DeepChem: {
    github: "deepchem",
    programs: [],
    beginnerNote:
      "Python/PyTorch deep learning for chemistry & drug discovery with weekly community calls.",
  },
  MDAnalysis: {
    github: "MDAnalysis",
    programs: ["Outreachy"],
    beginnerNote:
      "Python/Cython molecular dynamics library with strong documentation and starter issues.",
  },
  Checkstyle: {
    github: "checkstyle",
    programs: [],
    beginnerNote:
      "Java static analysis tool with very clear contributor instructions and 'approved' issues.",
  },
  checkstyle: {
    github: "checkstyle",
    programs: [],
    beginnerNote:
      "Java static analysis tool with very clear contributor instructions and 'approved' issues.",
  },
  webpack: {
    github: "webpack",
    programs: [],
    beginnerNote:
      "JavaScript/TypeScript bundler ecosystem with clear issue triage and plugin repos.",
  },
  Neovim: {
    github: "neovim",
    programs: [],
    beginnerNote:
      "C and Lua editor — look for 'good-first-issue' and 'complexity:low' labels.",
  },
  PostgreSQL: {
    github: "postgres",
    programs: [],
    beginnerNote:
      "Core patches go through the pgsql-hackers mailing list; ecosystem tooling and extensions live on GitHub.",
  },
  MariaDB: {
    github: "MariaDB",
    programs: [],
    beginnerNote:
      "C/C++ database server and connectors tracked on Jira & GitHub.",
  },
  "Drupal Association": {
    github: "drupal",
    programs: [],
    beginnerNote:
      "PHP/JavaScript CMS with 'Novice' tagged issues on drupal.org.",
  },
  "MetaBrainz Foundation Inc": {
    github: "metabrainz",
    programs: [],
    beginnerNote:
      "Python, React, and PostgreSQL open music/book metadata apps (ListenBrainz, MusicBrainz).",
  },
  "Open Robotics": {
    github: "ros2",
    programs: [],
    beginnerNote: "ROS 2 and Gazebo robotics simulation in C++ and Python.",
  },
  "Gemini CLI": {
    github: "google-gemini",
    programs: [],
    beginnerNote:
      "TypeScript/Node.js open-source AI terminal agent — check open good first issues and PR guidelines.",
  },
  "NixOS Foundation": {
    github: "NixOS",
    programs: [],
    beginnerNote: "Nix, Rust, and Linux packaging/tooling ecosystem.",
  },
  "Fortran-lang": {
    github: "fortran-lang",
    programs: [],
    beginnerNote:
      "Fortran, C++, and Python scientific tooling (fpm, stdlib, LFortran) with active Discourse.",
  },
  Rizin: {
    github: "rizinorg",
    programs: [],
    beginnerNote:
      "C/C++ reverse engineering framework (Rizin & Cutter) with clear 'good first issue' tags.",
  },
  "OpenVINO Toolkit": {
    github: "openvinotoolkit",
    programs: [],
    beginnerNote:
      "C++ and Python AI inference toolkit with well-documented 'good first issue' items.",
  },
  Kornia: {
    github: "kornia",
    programs: [],
    beginnerNote:
      "PyTorch and Rust computer vision library with clear starter issues and active Discord.",
  },
  "dora-rs": {
    github: "dora-rs",
    programs: [],
    beginnerNote:
      "Rust and Python robotics dataflow framework with welcoming maintainers.",
  },
  Graphite: {
    github: "GraphiteEditor",
    programs: [],
    beginnerNote:
      "Rust and TypeScript procedural 2D graphics editor with a dedicated 'Good First Issue' onboarding guide.",
  },
  Submitty: {
    github: "Submitty",
    programs: [],
    beginnerNote:
      "PHP, Python, and JS course-management system with well-scoped student-friendly starter issues.",
  },
  omegaUp: {
    github: "omegaup",
    programs: [],
    beginnerNote:
      "TypeScript/Vue, PHP, and Go competitive programming platform with clear Docker setup and starter issues.",
  },
}

export function getOrgExtra(orgName?: string | null): OrgExtra | null {
  if (!orgName) return null
  return ORG_EXTRAS[orgName] ?? null
}

/**
 * Builds a live GitHub search URL that shows ONLY open, unassigned issues
 * with no linked open PR — filtering out already-taken good first issues.
 */
export function getUnclaimedGfiUrl(
  githubOrg?: string | null,
  label = "good first issue"
): string | null {
  if (!githubOrg) return null
  const query = `org:${githubOrg} is:issue is:open no:assignee -linked:pr label:"${label}"`
  return `https://github.com/search?q=${encodeURIComponent(query)}&type=issues`
}

export function getGitHubOrgUrl(githubOrg?: string | null): string | null {
  if (!githubOrg) return null
  return `https://github.com/${githubOrg}`
}
