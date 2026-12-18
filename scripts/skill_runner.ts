import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
