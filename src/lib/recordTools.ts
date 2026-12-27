import type { PageField } from './pagePlan.ts'
import { fieldKind, fieldChoices, isPrivate, type PageBinding } from './bindings.ts'
import {
  filterToday,
  type FilterField,
  type FilterGroup,
} from './filterRules.ts'

export function businessFilterVariables(now = new Date()) {
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  return {
    今天: filterToday(now),
    本月初: filterToday(new Date(year, month - 1, 1)),
    本月末: filterToday(new Date(year, month, 0)),
    今年: year,
    本月: month,
  }
}

export const tableOptions = {
  rowSelection: '跨页勾选',
  stickyHeader: '固定表头',
  fixedFirst: '固定首列',
  resizable: '调整列宽',
  reorderable: '拖动换列',
  summary: '数值合计',
  columnSettings: '列显隐',
  multiSort: '多列排序',
  viewManager: '表格视图管理',
  cellSelection: '单元格选区',
  expandable: '展开行',
}
export type TableOptions = Partial<Record<keyof typeof tableOptions, boolean>>
export function filterFields(fields: PageField[], rows?: string[][], saved?: FilterGroup): FilterField[] {
  // Keep a saved choice visible after reload even if this copy has no matching records.
  const selected = new Map<string, Set<string>>()
  function collect(group: FilterGroup) {
    for (const item of group.rules) {
      if ('rules' in item) collect(item)
      else if (item.value !== undefined) {
        const values = selected.get(item.field) ?? new Set<string>()
        for (const v of Array.isArray(item.value) ? item.value : [item.value])
          if (typeof v === 'string' && v) values.add(v)
        selected.set(item.field, values)
      }
    }
  }
  if (saved) collect(saved)
  return fields.flatMap((field, i): FilterField[] => {
    if (isPrivate(field)) return []
    const key = field.name,
      control = fieldKind(field)
    const basic = { key, label: key }
    if (['DatePicker', 'DateTimePicker'].includes(control) && (!field.mode || field.mode === 'date'))
      return [{ ...basic, type: 'date' }]
    if (['Slider', 'Rating', 'NumberInput'].includes(control) && field.mode !== 'range')
      return [{ ...basic, type: 'number' }]
    if (
      (fieldChoices.includes(control) &&
        !['AutoComplete', 'Mentions', 'MultiSelect', 'Transfer', 'CheckboxGroup'].includes(control)) ||
      control === 'Switch' ||
      control === 'Checkbox'
    ) {
      const options = new Set(field.options)
      // Runtime choices are derived locally. Only field definitions go to the planner.
      if (rows && !options.size) {
        for (const value of selected.get(key) ?? []) options.add(value)
        for (const row of rows) {
          if (row[i]?.trim()) options.add(row[i])
          // Larger choice lists stay searchable through free entry instead of truncation.
          if (options.size > 500) {
            options.clear()
            break
          }
        }
      }
      return [
        {
          ...basic,
          type: 'enum',
          ...(options.size ? { options: [...options] } : {}),
        },
      ]
    }
    return [{ ...basic, type: 'text' }]
  })
}

// Only run when a user intentionally removes a field or makes it private.
// The external plan parser always rejects missing fields rather than rewriting the query.
export function cleanBindingLinks(binding: PageBinding, removed?: string | Set<string>) {
  const next = { ...binding }
  const missing = (target: string) =>
    typeof removed === 'string' ? target === removed : removed !== undefined && !removed.has(target)
  if (missing(next.target)) next.target = 'page'
  if (!['filter', 'select'].includes(next.action) || binding.component === 'FilterBuilder') {
    delete next.chain
    delete next.guard
  } else if (next.chain) {
    next.chain = next.chain.filter(
      (step) => step.action === 'notify' || (step.target !== next.target && !missing(step.target)),
    )
    if (!next.chain.length) delete next.chain
  }
  return next
}
