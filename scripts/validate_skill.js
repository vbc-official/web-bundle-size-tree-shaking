#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "010",
  "slug": "web-bundle-size-tree-shaking",
  "title": "Frontend Bundle Analysis, Code Splitting, and Tree Shaking",
  "description": "Analyzes production JavaScript and CSS bundles to eliminate bloat, fix broken tree shaking, apply route and component code splitting, and enforce CI bundle-size budgets.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Bundler & Framework",
      "detail": "Vite/Rollup, Webpack, Turbopack, Next.js, or esbuild configuration."
    },
    {
      "field": "Bundle Analyzer Output",
      "detail": "Stats JSON or treemap report from `rollup-plugin-visualizer`, `@next/bundle-analyzer`, or `webpack-bundle-analyzer`."
    },
    {
      "field": "Target Size Budgets",
      "detail": "Maximum acceptable initial JS/CSS transfer sizes (e.g., <= 150KB gzipped initial JS)."
    },
    {
      "field": "Critical Routes",
      "detail": "Highest-traffic landing or app entry routes where initial load speed is paramount."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Generate and Inspect Production Treemap",
      "actions": [
        "Run a production build with bundle visualization enabled and rank the top 15 largest modules by parsed and gzipped size.",
        "Check for duplicate package versions (e.g., two copies of `zod` or `date-fns`) and unintended polyfills."
      ]
    },
    {
      "stepTitle": "Fix Tree-Shaking Blockers",
      "actions": [
        "Replace CommonJS imports (`lodash`) with ESM equivalents (`lodash-es` or direct subpath imports) or native JS.",
        "Audit `package.json` `sideEffects` flags and replace wildcard barrel imports (`import { Button } from '@/components'`) if the bundler pulls in unused siblings."
      ]
    },
    {
      "stepTitle": "Apply Route and Feature Code Splitting",
      "actions": [
        "Split route views using `React.lazy` + `<Suspense>` or framework dynamic imports (`next/dynamic`).",
        "Defer heavy modal/drawer dependencies (rich-text editors, CSV/PDF generators, 3D viewers) until user intent (hover/click)."
      ]
    },
    {
      "stepTitle": "Trim Locales, Icons, and Styles",
      "actions": [
        "Strip unused date/i18n locales at build time and import only used icons rather than entire icon fonts or sprite bundles.",
        "Deduplicate lockfile dependencies (`pnpm dedupe` / `npm dedupe`) to collapse compatible minor versions."
      ]
    },
    {
      "stepTitle": "Enforce Automated Size Budgets",
      "actions": [
        "Configure `size-limit`, `bundlesize`, or Next.js build-output checks in CI to fail PRs exceeding thresholds.",
        "Document before/after gzipped chunk sizes for the initial entry and lazy chunks."
      ]
    }
  ],
  "rules": [
    "Initial Entry Budget: aim for <= 150-200KB gzipped JS on critical public landing routes.",
    "Single-Use Heavy Dep Rule: any dependency > 30KB gzipped used on < 20% of sessions must be dynamically imported.",
    "ESM-First Rule: never ship both CJS and ESM copies of a library in the same client bundle."
  ],
  "pitfalls": [
    "Optimizing unminified bundle size instead of gzip/brotli transfer size and parse time.",
    "Creating dozens of tiny 1KB async chunks that increase HTTP waterfall overhead instead of logical route/feature chunks.",
    "Dynamically importing a component while still statically importing its large helper types/constants file that executes side effects."
  ],
  "checklist": [
    "Before/after treemap comparison showing top removed or split modules.",
    "Dynamic `import()` boundaries for routes and heavy interactive widgets.",
    "Fixed barrel/CJS tree-shaking issues and deduplicated dependencies.",
    "CI bundle-size budget script or config."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
