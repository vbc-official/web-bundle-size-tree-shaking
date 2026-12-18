# Frontend Bundle Analysis, Code Splitting, and Tree Shaking (Phân tích Bundle Frontend, Code Splitting và Tree Shaking)

> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-bundle-size-tree-shaking` | **License:** MIT

- **EN:** Analyzes production JavaScript and CSS bundles to eliminate bloat, fix broken tree shaking, apply route and component code splitting, and enforce CI bundle-size budgets.
- **VI:** **Phân tích Bundle Frontend, Code Splitting và Tree Shaking** - Phân tích bundle JavaScript và CSS production để loại bỏ mã dư thừa, sửa lỗi tree shaking, áp dụng code splitting theo route/component và kiểm soát ngân sách dung lượng trên CI.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Frontend Bundle Analysis, Code Splitting, and Tree Shaking** (**Phân tích Bundle Frontend, Code Splitting và Tree Shaking**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Initial JS payload exceeds budget, slowing down mobile parse/compile times and TTI/INP.
- Large libraries (e.g., moment, lodash, icon packs, charting, PDF/rich-text editors) are accidentally bundled into the main chunk.
- Tree shaking fails due to CommonJS dependencies, barrel files (`index.ts`), or missing `sideEffects` metadata.
- Setting up automated bundle-size regression checks in pull requests.

**Sample Prompts (EN / VI):**
- *"Use `web-bundle-size-tree-shaking` to execute Frontend Bundle Analysis, Code Splitting, and Tree Shaking for my current project."*
- *"Áp dụng skill `web-bundle-size-tree-shaking` (Phân tích Bundle Frontend, Code Splitting và Tree Shaking) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Frontend Bundle Analysis, Code Splitting, and Tree Shaking."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Measure the gzipped and brotli-compressed production build, never unminified development bundles.
- Lazy-load heavy below-the-fold or modal-only features (charts, editors, exporters) with dynamic `import()`.
- Prefer native Web APIs (`Intl`, `structuredClone`, `URLSearchParams`) or tiny ESM-native alternatives over legacy monolithic utilities.
- Eliminate barrel-file (`index.ts`) re-exports in internal packages when they defeat bundler dead-code elimination.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Bundler & Framework** | Vite/Rollup, Webpack, Turbopack, Next.js, or esbuild configuration. |
| **Bundle Analyzer Output** | Stats JSON or treemap report from `rollup-plugin-visualizer`, `@next/bundle-analyzer`, or `webpack-bundle-analyzer`. |
| **Target Size Budgets** | Maximum acceptable initial JS/CSS transfer sizes (e.g., <= 150KB gzipped initial JS). |
| **Critical Routes** | Highest-traffic landing or app entry routes where initial load speed is paramount. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Bundler & Framework": "<Vite/Rollup, Webpack, Turbopack, Next.js, or esb>",
  "Bundle Analyzer Output": "<Stats JSON or treemap report from `rollup-plugin>",
  "Target Size Budgets": "<Maximum acceptable initial JS/CSS transfer sizes>",
  "Critical Routes": "<Highest-traffic landing or app entry routes wher>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Generate and Inspect Production Treemap
  - Run a production build with bundle visualization enabled and rank the top 15 largest modules by parsed and gzipped size.
  - Check for duplicate package versions (e.g., two copies of `zod` or `date-fns`) and unintended polyfills.

### Step 2: Fix Tree-Shaking Blockers
  - Replace CommonJS imports (`lodash`) with ESM equivalents (`lodash-es` or direct subpath imports) or native JS.
  - Audit `package.json` `sideEffects` flags and replace wildcard barrel imports (`import { Button } from '@/components'`) if the bundler pulls in unused siblings.

### Step 3: Apply Route and Feature Code Splitting
  - Split route views using `React.lazy` + `<Suspense>` or framework dynamic imports (`next/dynamic`).
  - Defer heavy modal/drawer dependencies (rich-text editors, CSV/PDF generators, 3D viewers) until user intent (hover/click).

### Step 4: Trim Locales, Icons, and Styles
  - Strip unused date/i18n locales at build time and import only used icons rather than entire icon fonts or sprite bundles.
  - Deduplicate lockfile dependencies (`pnpm dedupe` / `npm dedupe`) to collapse compatible minor versions.

### Step 5: Enforce Automated Size Budgets
  - Configure `size-limit`, `bundlesize`, or Next.js build-output checks in CI to fail PRs exceeding thresholds.
  - Document before/after gzipped chunk sizes for the initial entry and lazy chunks.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Initial Entry Budget: aim for <= 150-200KB gzipped JS on critical public landing routes.
- Single-Use Heavy Dep Rule: any dependency > 30KB gzipped used on < 20% of sessions must be dynamically imported.
- ESM-First Rule: never ship both CJS and ESM copies of a library in the same client bundle.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Optimizing unminified bundle size instead of gzip/brotli transfer size and parse time.
- [!] Creating dozens of tiny 1KB async chunks that increase HTTP waterfall overhead instead of logical route/feature chunks.
- [!] Dynamically importing a component while still statically importing its large helper types/constants file that executes side effects.

### Verification Checklist
- [ ] Before/after treemap comparison showing top removed or split modules.
- [ ] Dynamic `import()` boundaries for routes and heavy interactive widgets.
- [ ] Fixed barrel/CJS tree-shaking issues and deduplicated dependencies.
- [ ] CI bundle-size budget script or config.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/web-bundle-size-tree-shaking.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\web-bundle-size-tree-shaking` (Windows) or `~/.gemini/config/plugins/web-bundle-size-tree-shaking` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/web-bundle-size-tree-shaking/` into `.agents/skills/web-bundle-size-tree-shaking` or `.claude/skills/web-bundle-size-tree-shaking`.

### Repository Layout / Cấu trúc tệp
```text
web-bundle-size-tree-shaking/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/web-bundle-size-tree-shaking/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
