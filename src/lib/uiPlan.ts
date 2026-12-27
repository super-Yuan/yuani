import { canonicalPath, primaryId, aliasMode } from './controlFamilies.ts'
import { controlDocs, caseMode, resolveControl } from '../studio/controlDocs.ts'

export type UiPlan = {
  version: 1
  layout: 'auto' | 'stack'
  items: string[]
}
export const uiItemLimit = 6
const paths = new Set(
  Object.entries(controlDocs).flatMap(([id, doc]) => doc.cases.map(([file]) => id + '/' + file)),
)

// The model can compose registered demos. No JSX, URLs or event handlers are accepted.
export const uiPlanSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['version', 'layout', 'items'],
  properties: {
    version: { type: 'integer', const: 1 },
    layout: { type: 'string', enum: ['auto', 'stack'] },
    items: {
      type: 'array',
      minItems: 1,
      maxItems: uiItemLimit,
      uniqueItems: true,
      items: { type: 'string', enum: Array.from(paths) },
    },
  },
} as const

function object(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('需要一个 JSON 对象。')
  return value as Record<string, unknown>
}
function fields(data: Record<string, unknown>, keys: string[]) {
  if (Object.keys(data).some((k) => !keys.includes(k)) || keys.some((k) => !Object.hasOwn(data, k)))
    throw new Error('仅接受这些字段：' + keys.join('、') + '。')
}
function checkPath(path: unknown): string {
  if (typeof path !== 'string') throw Error('用例路径必须是字符串。')
  const canonical = canonicalPath(path)
  const [key, file] = path.split('/')
  const id = resolveControl(key)
  if (
    !id ||
    !paths.has(canonical) ||
    (primaryId(key) !== key && caseMode(id, file)?.value !== aliasMode(key))
  )
    throw new Error('用例未注册，请从组件目录选择有效的组件名和用例名。')
  return canonical
}
export function parseUiPlan(value: unknown): UiPlan {
  const data = object(value)
  fields(data, ['version', 'layout', 'items'])
  if (data.version !== 1) throw new Error('方案版本 version 必须为 1。')
  if (data.layout !== 'auto' && data.layout !== 'stack') throw new Error('布局 layout 只支持 auto 和 stack。')
  if (!Array.isArray(data.items) || !data.items.length || data.items.length > uiItemLimit)
    throw new Error('方案需要 1 至 ' + uiItemLimit + ' 个用例。')
  const items = Array.from(data.items, checkPath)
  if (new Set(items).size !== items.length) throw new Error('方案中存在重复用例，请保留一份。')
  return { version: 1, layout: data.layout, items }
}

export type UiChange =
  | { type: 'add'; path: string }
  | { type: 'remove'; path: string }
  | { type: 'replace'; path: string; with: string }
  | { type: 'move'; path: string; to: number }
  | { type: 'layout'; layout: UiPlan['layout'] }

// Validate the entire operation before committing a new copy.
export function applyUiChange(plan: UiPlan, change: unknown): UiPlan {
  const next = parseUiPlan(plan)
  const c = object(change)
  if (c.type === 'layout') {
    fields(c, ['type', 'layout'])
    return parseUiPlan({ ...next, layout: c.layout })
  }
  const path = checkPath(c.path)
  const index = next.items.indexOf(path)
  if (c.type !== 'add' && index < 0) throw new Error('当前方案中找不到该用例。')
  switch (c.type) {
    case 'add':
      fields(c, ['type', 'path'])
      next.items.push(path)
      break
    case 'remove':
      fields(c, ['type', 'path'])
      next.items.splice(index, 1)
      break
    case 'replace':
      fields(c, ['type', 'path', 'with'])
      next.items[index] = checkPath(c.with)
      break
    case 'move':
      fields(c, ['type', 'path', 'to'])
      if (typeof c.to !== 'number' || !Number.isInteger(c.to) || c.to < 0 || c.to >= next.items.length)
        throw new Error('移动目标必须是从 0 开始的有效位置。')
      next.items.splice(index, 1)
      next.items.splice(c.to, 0, path)
      break
    default:
      throw new Error('未知的组件操作。')
  }
  return parseUiPlan(next)
}
