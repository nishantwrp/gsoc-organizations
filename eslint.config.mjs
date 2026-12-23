import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["api/**/*.js", "scripts/**/*.js", "tests/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "api-dist/**",
    "build/**",
    "public/sw.js",
    "next-env.d.ts",
    "scripts/aggregate-single-filter-data.js",
  ]),
])

export default eslintConfig
