<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-bundle-size-tree-shaking.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-bundle-size-tree-shaking'
)

$ErrorActionPreference = 'Stop'
$SkillId = '010'
$SkillSlug = 'web-bundle-size-tree-shaking'
$RepoUrl = 'https://github.com/vbc-official/web-bundle-size-tree-shaking.git'

$RequiredInputs = @(
    @{ Field = 'Bundler & Framework'; Detail = 'Vite/Rollup, Webpack, Turbopack, Next.js, or esbuild configuration.' },
    @{ Field = 'Bundle Analyzer Output'; Detail = 'Stats JSON or treemap report from `rollup-plugin-visualizer`, `@next/bundle-analyzer`, or `webpack-bundle-analyzer`.' },
    @{ Field = 'Target Size Budgets'; Detail = 'Maximum acceptable initial JS/CSS transfer sizes (e.g., <= 150KB gzipped initial JS).' },
    @{ Field = 'Critical Routes'; Detail = 'Highest-traffic landing or app entry routes where initial load speed is paramount.' }
)
$Checklist = @(
    'Before/after treemap comparison showing top removed or split modules.',
    'Dynamic `import()` boundaries for routes and heavy interactive widgets.',
    'Fixed barrel/CJS tree-shaking issues and deduplicated dependencies.',
    'CI bundle-size budget script or config.'
)

$WorkflowSteps = @(
    @{ Step = 'Generate and Inspect Production Treemap'; Actions = @('Run a production build with bundle visualization enabled and rank the top 15 largest modules by parsed and gzipped size.', 'Check for duplicate package versions (e.g., two copies of `zod` or `date-fns`) and unintended polyfills.') },
    @{ Step = 'Fix Tree-Shaking Blockers'; Actions = @('Replace CommonJS imports (`lodash`) with ESM equivalents (`lodash-es` or direct subpath imports) or native JS.', 'Audit `package.json` `sideEffects` flags and replace wildcard barrel imports (`import { Button } from ''@/components''`) if the bundler pulls in unused siblings.') },
    @{ Step = 'Apply Route and Feature Code Splitting'; Actions = @('Split route views using `React.lazy` + `<Suspense>` or framework dynamic imports (`next/dynamic`).', 'Defer heavy modal/drawer dependencies (rich-text editors, CSV/PDF generators, 3D viewers) until user intent (hover/click).') },
    @{ Step = 'Trim Locales, Icons, and Styles'; Actions = @('Strip unused date/i18n locales at build time and import only used icons rather than entire icon fonts or sprite bundles.', 'Deduplicate lockfile dependencies (`pnpm dedupe` / `npm dedupe`) to collapse compatible minor versions.') },
    @{ Step = 'Enforce Automated Size Budgets'; Actions = @('Configure `size-limit`, `bundlesize`, or Next.js build-output checks in CI to fail PRs exceeding thresholds.', 'Document before/after gzipped chunk sizes for the initial entry and lazy chunks.') }
)
$Rules = @(
    'Initial Entry Budget: aim for <= 150-200KB gzipped JS on critical public landing routes.',
    'Single-Use Heavy Dep Rule: any dependency > 30KB gzipped used on < 20% of sessions must be dynamically imported.',
    'ESM-First Rule: never ship both CJS and ESM copies of a library in the same client bundle.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Frontend Bundle Analysis, Code Splitting, and Tree Shaking'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
