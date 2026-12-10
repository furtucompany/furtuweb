import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The public site is one long page: nav, footer and product links are in-page
      // anchors (/#products, /#tea) that the browser scrolls to. Moving between the
      // site and the admin is a full page load on purpose (separate stylesheets).
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // logo concept rounds: throwaway sketches kept for the record
    "docs/brand/source/round*.mjs",
    "prototype/**",
    "drizzle/**",
  ]),
]);

export default eslintConfig;
