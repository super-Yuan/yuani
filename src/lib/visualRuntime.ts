import type { PageBinding } from './bindings.ts'
import type { PagePlan } from './pagePlan.ts'
import { filterFields } from './recordTools.ts'
import { compileFilter, type FilterGroup } from './filterRules.ts'
import { numberOf, type Dataset } from './tabular.ts'

export type RuntimeSnapshot = { id: string; count: number; selected?: number; filters: string[] }
export type ActionSnapshot = {
  source: string
  action: string
  target: string
  index?: number
  matched: boolean
}

// Keep original row identities. A sorted or truncated view must still point at
// the same source record when it dispatches an action.
function predicate(group: FilterGroup, data: Dataset, plan: PagePlan) {
  const fields = filterFields(plan.fields)
  const check = compileFilter(group, fields)
  const entries = fields.map((f) => [f.key, data.columns.indexOf(f.key)] as const)
  return (i: number) => {
    const row = data.rows[i]
    if (!row) return false
    const record: Record<string, string> = Object.create(null)
    for (const [key, j] of entries) record[key] = row[j]
    return check(record)
  }
}
export function guardMatches(
  index: number | undefined,
  data: Dataset,
  plan: PagePlan,
  binding: PageBinding,
): boolean {
  return !binding.guard || (index !== undefined && predicate(binding.guard, data, plan)(index))
}
const compare = new Intl.Collator('zh-CN', { numeric: true })
export function transformIndexes(
  indexes: number[],
  data: Dataset,
  plan: PagePlan,
  binding: PageBinding,
): number[] {
  const t = binding.transform
  if (!t) return indexes
  const result = t.filter ? indexes.filter(predicate(t.filter, data, plan)) : indexes.slice()
  if (t.sort) {
    const { field, direction } = t.sort
    const col = data.columns.indexOf(field)
    const kind = filterFields(plan.fields).find((f) => f.key === field)?.type
    if (kind && col >= 0) {
      const sign = direction === 'asc' ? 1 : -1
      const values = new Map<number, string | number | undefined>()
      for (const i of result) {
        const raw = data.rows[i][col]?.trim()
        values.set(i, raw ? (kind === 'number' ? (numberOf(raw) ?? undefined) : raw) : undefined)
      }
      result.sort((a, b) => {
        const x = values.get(a),
          y = values.get(b)
        if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined)
        return (
          sign *
          (typeof x === 'number' && typeof y === 'number' ? x - y : compare.compare(String(x), String(y)))
        )
      })
    }
  }
  return t.limit ? result.slice(0, t.limit) : result
}
