import slugify from "slugify"

// Minimum number of organizations required before generating a standalone
// technology or topic SEO landing page (prevents thin/low-value index bloat).
export const MIN_COLLECTION_ORGS = 5

const EXACT_SLUG_MAP: Record<string, string> = {
  "c++": "cpp",
  "c#": "csharp",
  "f#": "fsharp",
  ".net": "dotnet",
  "node.js": "nodejs",
  "vue.js": "vuejs",
  "next.js": "nextjs",
  "express.js": "expressjs",
  "d3.js": "d3js",
  "three.js": "threejs",
  "p5.js": "p5js",
  "objective-c": "objective-c",
  "risc-v": "risc-v",
}

const DISPLAY_LABEL_MAP: Record<string, string> = {
  ai: "AI",
  "ai/ml": "AI/ML",
  ml: "ML",
  nlp: "NLP",
  llm: "LLM",
  llms: "LLMs",
  api: "API",
  apis: "APIs",
  ar: "AR",
  vr: "VR",
  "ar/vr": "AR/VR",
  "2d/3d": "2D/3D",
  "3d": "3D",
  c: "C",
  "c++": "C++",
  "c#": "C#",
  "f#": "F#",
  css: "CSS",
  html: "HTML",
  sql: "SQL",
  nosql: "NoSQL",
  php: "PHP",
  ios: "iOS",
  macos: "macOS",
  go: "Go",
  r: "R",
  qt: "Qt",
  qml: "QML",
  gtk: "GTK",
  llvm: "LLVM",
  gcc: "GCC",
  gpu: "GPU",
  cuda: "CUDA",
  opengl: "OpenGL",
  webgl: "WebGL",
  webrtc: "WebRTC",
  webassembly: "WebAssembly",
  javascript: "JavaScript",
  typescript: "TypeScript",
  "node.js": "Node.js",
  "vue.js": "Vue.js",
  "next.js": "Next.js",
  "express.js": "Express.js",
  "react native": "React Native",
  pytorch: "PyTorch",
  tensorflow: "TensorFlow",
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  sqlite: "SQLite",
  mongodb: "MongoDB",
  graphql: "GraphQL",
  devops: "DevOps",
  "ci/cd": "CI/CD",
  "ui/ux": "UI/UX",
  iot: "IoT",
  gis: "GIS",
  ros: "ROS",
  rtos: "RTOS",
  "risc-v": "RISC-V",
  cli: "CLI",
  gui: "GUI",
  os: "OS",
  sdk: "SDK",
  hpc: "HPC",
  cad: "CAD",
  fpga: "FPGA",
  eda: "EDA",
  vhdl: "VHDL",
  xml: "XML",
  json: "JSON",
  yaml: "YAML",
  svg: "SVG",
  posix: "POSIX",
  unix: "UNIX",
  github: "GitHub",
  "github actions": "GitHub Actions",
  gitlab: "GitLab",
  ".net": ".NET",
  "objective-c": "Objective-C",
  "scikit-learn": "scikit-learn",
  numpy: "NumPy",
  scipy: "SciPy",
  opencv: "OpenCV",
  openmp: "OpenMP",
  mpi: "MPI",
  "data science": "Data Science",
  "machine learning": "Machine Learning",
  "deep learning": "Deep Learning",
  "computer vision": "Computer Vision",
  "natural language processing": "Natural Language Processing",
  "artificial intelligence": "Artificial Intelligence",
  "web development": "Web Development",
  "open science": "Open Science",
  "operating systems": "Operating Systems",
  "operating system": "Operating System",
  "cloud native": "Cloud Native",
  "open hardware": "Open Hardware",
  "real-time": "Real-Time",
}

export function getOrgSlug(name: string): string {
  return slugify(name, { lower: true })
}

export function getOrgPath(name: string): string {
  return `/organization/${getOrgSlug(name)}/`
}

export function getFilterSlug(value: string): string {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
  if (normalized in EXACT_SLUG_MAP) {
    return EXACT_SLUG_MAP[normalized]
  }

  const prepped = normalized
    .replace(/\+\+/g, "pp")
    .replace(/\+/g, "-plus-")
    .replace(/#/g, "-sharp-")
    .replace(/[/.\\]/g, "-")

  return slugify(prepped, { lower: true, strict: true })
}

export function getTechnologyPath(tech: string): string {
  return `/technology/${getFilterSlug(tech)}/`
}

export function getCategoryPath(category: string): string {
  return `/category/${getFilterSlug(category)}/`
}

export function getTopicPath(topic: string): string {
  return `/topic/${getFilterSlug(topic)}/`
}

export function getYearPath(year: string | number): string {
  return `/year/${String(year).trim()}/`
}

export function formatDisplayLabel(value: string): string {
  const raw = String(value || "").trim()
  if (!raw) return ""
  const lower = raw.toLowerCase()
  if (lower in DISPLAY_LABEL_MAP) {
    return DISPLAY_LABEL_MAP[lower]
  }
  if (raw !== lower && raw !== raw.toUpperCase()) {
    return raw
  }
  return raw
    .split(" ")
    .map(word => {
      const wLower = word.toLowerCase()
      if (wLower in DISPLAY_LABEL_MAP) {
        return DISPLAY_LABEL_MAP[wLower]
      }
      if (!word) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(" ")
}
