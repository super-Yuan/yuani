// Persist string fields only and only when the host explicitly supplies a draft key.
export type DraftValues = Record<string, string[]>
export type DraftOptions = {
  draftKey?: string
  draftFields?: readonly string[]
  autoSave?: boolean | number
  readOnly?: boolean
  showChanges?: boolean
  onDraftSave?: (values: DraftValues) => void
  onDraftRestore?: (values: DraftValues) => void
}
export type DraftDiff = { field: string; label: string; before: string; after: string }
export type DraftState = { changes: DraftDiff[]; available: boolean; message: string }
const sensitive =
  /password|passcode|secret|token|one-time-code|otp|验证码|密码|口令|密钥|cc-number|cc-csc/i
export function parseDraft(json: string | null): DraftValues | undefined {
  if (!json) return
  try {
    const value = JSON.parse(json)
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.values(value).every((v) => Array.isArray(v) && v.every((x) => typeof x === 'string'))
    ) {
      return Object.assign(Object.create(null), value)
    }
  } catch {
    /* bad entries can be replaced by the next save */
  }
}
export function draftDiff(before: DraftValues, after: DraftValues, labels: Map<string, string>) {
  const changes: DraftDiff[] = []
  for (const field of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const a = Object.hasOwn(before, field) ? before[field] : []
    const b = Object.hasOwn(after, field) ? after[field] : []
    if (a.length === b.length && a.every((v, i) => v === b[i])) continue
    changes.push({ field, label: labels.get(field) ?? field, before: a.join('、'), after: b.join('、') })
  }
  return changes
}
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
function inputs(form: HTMLFormElement, options: DraftOptions) {
  const controls: Field[] = []
  for (const el of Array.from(form.elements)) {
    if (
      !(
        el instanceof HTMLInputElement ||
        el instanceof HTMLSelectElement ||
        el instanceof HTMLTextAreaElement
      )
    )
      continue
    if (
      !el.name ||
      el.disabled ||
      el.closest('[data-no-draft]') ||
      /^(file|password|reset|submit|button|image)$/.test(el.type) ||
      sensitive.test(el.name + ' ' + el.autocomplete) ||
      el.closest('.yuani-password,.yuani-pin') ||
      (options.draftFields && !options.draftFields.includes(el.name))
    )
      continue
    // Custom controls may submit a hidden value. Only store it with an explicit
    // field allowlist and restore callback, never read arbitrary hidden fields.
    if (el.type === 'hidden' && !(options.draftFields && options.onDraftRestore)) continue
    controls.push(el)
  }
  return controls
}
function snapshot(form: HTMLFormElement, options: DraftOptions) {
  const values: DraftValues = Object.create(null)
  for (const el of inputs(form, options)) {
    const list = (values[el.name] ??= [])
    if (el instanceof HTMLSelectElement) list.push(...Array.from(el.selectedOptions, (o) => o.value))
    else if (el instanceof HTMLInputElement && ['radio', 'checkbox'].includes(el.type)) {
      if (el.checked) list.push(el.value)
    } else list.push(el.value)
  }
  return values
}
function restoreFields(controls: Field[], saved: DraftValues) {
  const indexes = new Map<string, number>()
  for (const el of controls) {
    const list = saved[el.name]
    if (!list || el.type === 'hidden') continue
    if (el instanceof HTMLSelectElement) {
      for (const o of Array.from(el.options)) o.selected = list.includes(o.value)
      // Keep the visible trigger of an uncontrolled Select in sync with its proxy.
      if (el.hidden && el.closest('.yuani-select'))
        el.dispatchEvent(new Event('change', { bubbles: true }))
    } else if (el instanceof HTMLInputElement && ['radio', 'checkbox'].includes(el.type)) {
      el.checked = list.includes(el.value)
    } else {
      const index = indexes.get(el.name) ?? 0
      indexes.set(el.name, index + 1)
      if (list[index] === undefined) continue
      el.value = list[index]
    }
  }
}
export function draftController(publish: (draft: DraftState) => void) {
  let form: HTMLFormElement | undefined
  let options: DraftOptions = {}
  let key = ''
  let baseline: DraftValues = Object.create(null)
  let saved: DraftValues | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let state: DraftState = { changes: [], available: false, message: '' }
  const enabled = () => !!form && !!(key || options.showChanges)
  function notify(message: string) {
    if (!enabled() || !form) return
    const labels = new Map<string, string>()
    for (const el of inputs(form, options)) {
      const label =
        el.labels?.[0]?.textContent?.replace(/\*\s*$/, '').trim() || el.getAttribute('aria-label')
      if (label) labels.set(el.name, label)
    }
    state = { changes: draftDiff(baseline, snapshot(form, options), labels), available: !!saved, message }
    publish(state)
  }
  function save(auto = false) {
    clearTimeout(timer)
    if (!key || !form || options.readOnly) return
    const values = snapshot(form, options)
    try {
      sessionStorage.setItem(key, JSON.stringify(values))
    } catch {
      notify('无法保存草稿，请检查浏览器存储权限')
      return
    }
    saved = values
    notify(auto ? '已自动保存' : '已保存草稿')
    options.onDraftSave?.(values)
  }
  function discard() {
    clearTimeout(timer)
    if (!key || options.readOnly) return
    try {
      sessionStorage.removeItem(key)
    } catch {
      notify('无法清除草稿')
      return
    }
    saved = undefined
    notify('草稿已清除')
  }
  function restore() {
    if (!saved || !form || options.readOnly) return
    clearTimeout(timer)
    const controls = inputs(form, options)
    const data: DraftValues = Object.create(null)
    for (const el of controls) if (saved[el.name]) data[el.name] = saved[el.name]
    restoreFields(controls, data)
    clearTimeout(timer)
    options.onDraftRestore?.(data)
    notify('已恢复草稿')
    return true
  }
  function configure(next: DraftOptions, owner?: HTMLFormElement) {
    const prev = options
    options = next
    const storageKey = next.draftKey ? 'yuani:draft:' + next.draftKey : ''
    if (form === owner && key === storageKey && prev.showChanges === next.showChanges) {
      if (options.readOnly || !options.autoSave) clearTimeout(timer)
      return
    }
    clearTimeout(timer)
    key = storageKey
    form = owner
    if (!enabled() || !owner) return
    baseline = snapshot(owner, next)
    saved = undefined
    if (key)
      try {
        saved = parseDraft(sessionStorage.getItem(key))
      } catch {
        /* manual save reports restrictions */
      }
    notify(saved ? '发现已保存的草稿' : '')
  }
  function changed() {
    if (!enabled() || options.readOnly) return
    clearTimeout(timer)
    notify(key ? '未保存' : '')
    if (key && options.autoSave) {
      timer = setTimeout(
        () => save(true),
        typeof options.autoSave === 'number' ? Math.max(100, options.autoSave) : 700,
      )
    }
  }
  return {
    save,
    discard,
    restore,
    configure,
    changed,
    reset() {
      clearTimeout(timer)
      notify(saved ? '已重置，可恢复上次草稿' : '')
    },
    dispose() {
      clearTimeout(timer)
      form = undefined
    },
  }
}
