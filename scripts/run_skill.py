#!/usr/bin/env python3
"""Python runner and input validator for web-bundle-size-tree-shaking."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
