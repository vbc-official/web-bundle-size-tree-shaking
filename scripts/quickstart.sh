#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="010"
SKILL_SLUG="web-bundle-size-tree-shaking"
REPO_URL="https://github.com/vbc-official/web-bundle-size-tree-shaking.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Bundler & Framework" "Vite/Rollup, Webpack, Turbopack, Next.js, or esbuild configuration."
  printf '  - %s: %s\n' "Bundle Analyzer Output" "Stats JSON or treemap report from `rollup-plugin-visualizer`, `@next/bundle-analyzer`, or `webpack-bundle-analyzer`."
  printf '  - %s: %s\n' "Target Size Budgets" "Maximum acceptable initial JS/CSS transfer sizes (e.g., <= 150KB gzipped initial JS)."
  printf '  - %s: %s\n' "Critical Routes" "Highest-traffic landing or app entry routes where initial load speed is paramount."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Before/after treemap comparison showing top removed or split modules."
  printf '%s\n' "2. [ ] Dynamic `import()` boundaries for routes and heavy interactive widgets."
  printf '%s\n' "3. [ ] Fixed barrel/CJS tree-shaking issues and deduplicated dependencies."
  printf '%s\n' "4. [ ] CI bundle-size budget script or config."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
