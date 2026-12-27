import { copyFileSync, cpSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { controlDocs, exampleSource } from '../src/studio/controlDocs.ts'
import { uiCatalog, uiPlanSchema } from '../src/lib/ai.ts'
import { licenses } from './notices.mjs'
import { baseStyles, componentSideEffects, writeComponentEntries } from './component-entries.mjs'
import { copySdkGuides } from './sdk-guides.mjs'
import { localizeSdk } from './sdk-copy.mjs'

writeFileSync('dist/sdk/THIRD_PARTY_NOTICES.txt', licenses)

writeFileSync('dist/sdk/yuani.catalog.json', JSON.stringify(uiCatalog))
writeFileSync('dist/sdk/yuani.plan.schema.json', JSON.stringify(uiPlanSchema))

for (const name of [
  "ui.css",
  "composition-plan.css",
  "tokens.css",
  "config.css",
  "responsive.css",
  "primitives.css",
  "choice.css",
  "date-picker.css",
  "overlay.css",
  "tabs.css",
  "table.css",
  "pagination.css",
  "tree.css",
  "cascader.css",
  "upload.css",
  "feedback.css",
  "number-input.css",
  "time-picker.css",
  "slider.css",
  "rating.css",
  "steps.css",
  "collapse.css",
  "progress.css",
  "skeleton.css",
  "navigation.css",
  "action-menu.css",
  "notification.css",
  "timeline.css",
  "showcase.css",
  "suggest.css",
  "transfer.css",
  "date-range.css",
  "color-picker.css",
  "identity.css",
  "image-preview.css",
  "choices.css",
  "scroll.css",
  "segment-timer.css",
  "outcome.css",
  "text-fields.css",
  "secret-fields.css",
  "calendar-popover.css",
  "status-feedback.css",
  "form.css",
  "composition.css",
  "floating.css",
  "tour.css",
  "layout-flex.css",
  "split-scroll.css",
  "list-statistic.css",
  "qr-watermark.css",
  "actions.css",
  "group-tags.css",
  "datetime.css",
  "virtual.css",
  "radio-range.css",
  "input-group.css",
  "tree-edit.css",
  "masonry.css",
  "crop.css",
  "signature.css",
  "drag.css",
  "virtual-context.css",
  "editors.css",
  "media.css",
  "drag-layout.css",
  "planning.css",
  "diagrams.css",
  "documents.css",
  "charts.css",
  "cartesian.css",
  "radial-charts.css",
  "meters.css",
  "matrix-charts.css",
  "level-charts.css",
  "flow-charts.css",
  "sample-charts.css",
  "spatial-charts.css",
  "distribution-charts.css",
  "multi-axis-charts.css",
  "expressive-charts.css",
  "geo-charts.css",
  "hierarchy-charts.css",
  "network-charts.css",
  "range-charts.css",
  "data-explorer.css",
  "controlModes.css",
  "dateModes.css",
  "displayModes.css",
  "tableAdvanced.css",
  "formAdvanced.css",
  "filterBuilder.css",
  "recordTools.css",
  "tagEdit.css",
  "commandKit.css",
  "viewerKit.css",
  "linkedTools.css",
  "timeVariants.css",
  "treeVariants.css",
  "scheduleKit.css",
  "metricVariants.css",
  "choiceCards.css",
  "ratingModes.css",
  "groupedList.css",
  "ai-assistant.css",
  "ai-input.css",
  "ai-messages.css",
  "ai-execution.css",
  "ai-writing.css",
  "ai-review.css",
  "ai-setup.css",
  "ai-motion.css",
  "ai-timeline.css",
  "ai-stream.css",
  "ai-assist-controls.css",
  "ai-results.css",
  "ai-eval-cases.css",
  "ai-spaces.css",
  "ai-surfaces.css",
  "studio-structure.css",
  "studio-wiring.css",
  "studio-logic.css",
  "studio-diagnostics.css",
  "ai-eval-review.css",
  "ai-eval-quality.css",
  "ai-agents.css",
  "ai-supervision.css",
  "ai-evidence.css",
  "ai-trust.css",
  "agent-cursor.css",
  "ai-memory.css",
  "ai-context.css",
  "surveyTools.css",
  "formula-editor.css",
  "mapping-quality.css",
  "data-transfer.css"
])
  copyFileSync('src/lib/' + name, 'dist/sdk/lib/' + name)
mkdirSync('dist/sdk/examples', { recursive: true })
for (const doc of Object.values(controlDocs)) {
  for (const [file] of doc.cases) {
    const raw = readFileSync('src/studio/examples/' + file + '.tsx', 'utf8')
    writeFileSync('dist/sdk/examples/' + file + '.tsx', exampleSource(raw))
  }
}
mkdirSync('dist/downloads', { recursive: true })
for (const name of ['yuani.catalog.json', 'yuani.plan.schema.json']) {
  copyFileSync('dist/sdk/' + name, 'dist/downloads/' + name)
}
const css = baseStyles()
writeFileSync('dist/sdk/lib/base.css', css)
writeFileSync('dist/downloads/yuani-base.css', css)
await localizeSdk('dist/sdk/lib', 'react')
await writeComponentEntries('dist/sdk')

// Stage an installable SDK, keeping the website's build scripts, tests and
// per-demo sources out of npm's archive. Preserve existing SDK paths.
const stage = 'dist/react-package'
const { name, version, type, exports, dependencies, peerDependencies } = JSON.parse(
  readFileSync('package.json', 'utf8'),
)
cpSync('dist/sdk', stage + '/dist/sdk', { recursive: true, filter: (path) => basename(path) !== 'examples' })
copySdkGuides(stage)
writeFileSync(
  stage + '/package.json',
  JSON.stringify(
    {
      name,
      version,
      type,
      exports,
      dependencies: Object.fromEntries(
        ['dompurify', 'fflate', 'lucide-react', 'marked', 'pdfjs-dist', 'qrcode.react', 'zod'].map((key) => [
          key,
          dependencies[key],
        ]),
      ),
      peerDependencies,
      sideEffects: componentSideEffects,
    },
    null,
    2,
  ),
)
const output = execFileSync(
  process.execPath,
  [
    process.env.npm_execpath,
    'pack',
    '--json',
    '--silent',
    '--ignore-scripts',
    '--pack-destination',
    resolve('dist/downloads'),
  ],
  { cwd: stage, encoding: 'utf8' },
)
const [{ filename }] = JSON.parse(output)
renameSync('dist/downloads/' + filename, 'dist/downloads/yuani.tgz')
