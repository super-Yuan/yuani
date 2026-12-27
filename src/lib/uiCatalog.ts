import { componentSpan } from './responsive.ts'
import { families, modeProp } from './controlFamilies.ts'
import { controlDocs, modeDoc, caseMode, type ControlId } from '../studio/controlDocs.ts'
import { uiTopics } from './uiTopics.ts'

export type UiCatalogEntry = {
  id: ControlId
  responsive: { span: ReturnType<typeof componentSpan> }
  label: string
  chapter: string
  keywords: string
  intro: string
  cases: { path: string; title: string; hint: string; mode?: string }[]
  modes?: {
    prop: string
    value: string
    label: string
    props: { name: string; type: string; description: string }[]
  }[]
  props: { name: string; type: string; description: string }[]
}

// Specific descriptions precede shared rows, e.g. BubbleChart's vertical unit.
export function propertiesFor(id: ControlId, file?: string) {
  const mode = file ? caseMode(id, file) : undefined
  const props = mode ? modeDoc(mode).props : controlDocs[id].props
  const rows = new Map<string, { type: string; help: string }>()
  for (const [label, type, help] of props) {
    const names = label.split(' / ')
    const types = type.split(' / ')
    names.forEach((name, i) => {
      if (!rows.has(name))
        rows.set(name, {
          type: mode && name === modeProp(id) ? mode.value : types.length === names.length ? types[i] : type,
          help,
        })
    })
  }
  return rows
}

export const uiCatalog: UiCatalogEntry[] = uiTopics.flatMap(({ title: chapter, entries }) =>
  entries.flatMap(({ id, label, keywords }): UiCatalogEntry[] => {
    if (id === 'ui') return []
    const { intro, cases } = controlDocs[id]
    return [
      {
        id,
        responsive: { span: componentSpan(id) },
        label,
        chapter,
        keywords,
        intro,
        cases: cases.map(([file, title]) => ({
          path: id + '/' + file,
          title,
          hint: caseMode(id, file)?.label ?? label,
          mode: caseMode(id, file)?.value,
        })),
        modes: families[id]?.map((m) => ({
          prop: modeProp(id),
          value: m.value,
          label: m.label,
          props: modeDoc(m).props.map(([name, type, description]) => ({ name, type, description })),
        })),
        props: Array.from(propertiesFor(id), ([name, { type, help }]) => ({ name, type, description: help })),
      },
    ]
  }),
)
