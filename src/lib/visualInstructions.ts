import { bindingActions, type PageBinding } from './bindings.ts'
import type { FilterGroup } from './filterRules.ts'
const symbols: Record<string, string> = {
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  eq: '=',
  ne: '≠',
  contains: '包含',
  notContains: '不含',
  startsWith: '开头为',
  endsWith: '结尾为',
  empty: '为空',
  notEmpty: '非空',
  between: '介于',
  in: '在',
  notIn: '不在',
}
export function ruleLabel(group?: FilterGroup): string {
  return (
    group?.rules
      .map((r) =>
        'rules' in r
          ? '（' + ruleLabel(r) + '）'
          : r.field +
            ' ' +
            symbols[r.operator] +
            ' ' +
            (typeof r.value === 'object' ? JSON.stringify(r.value) : (r.value ?? '')),
      )
      .join(group.logic === 'and' ? ' 且 ' : ' 或 ') || '未设置'
  )
}
export function transformLabel(t?: PageBinding['transform']) {
  return (
    [
      t?.filter && ruleLabel(t.filter),
      t?.sort && t.sort.field + (t.sort.direction === 'asc' ? '升序' : '降序'),
      t?.limit && '前 ' + t.limit + ' 条',
    ]
      .filter(Boolean)
      .join(' · ') || '未设置'
  )
}
export function chainLabel(chain?: PageBinding['chain']) {
  return (
    chain
      ?.map((step) =>
        step.action === 'notify'
          ? '提示「' + step.message + '」'
          : (step.field ? '按' + step.field : '') + bindingActions[step.action] + ' → ' + step.target,
      )
      .join('，') || '未设置'
  )
}
