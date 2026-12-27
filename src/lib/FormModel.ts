import { draftController, type DraftOptions, type DraftState } from './formDraft.ts'

export type FormErrors = Record<string, string | undefined>
export type FormValues = { [key: string]: FormValue }
type FormValue = FormDataEntryValue | FormValues | FormValue[]

export type FormOptions = DraftOptions & {
  steps?: readonly string[]
  validate?: (data: FormData) => FormErrors
  validateAsync?: (data: FormData, signal: AbortSignal) => Promise<FormErrors>
  onStepValidate?: (step: number, form: HTMLFormElement) => boolean
  onStepChange?: (step: number) => void
  onValuesChange?: (values: FormValues, data: FormData) => void
  focusFirstError?: boolean
}

// Keep native File objects and repeated names. A field can be called "constructor"
// or "__proto__" so never walk inherited properties or write through Object.prototype.
export function formValues(data: FormData): FormValues {
  const root: FormValues = Object.create(null)
  const index = /^(?:0|[1-9]\d{0,4})$/
  for (const name of new Set(data.keys())) {
    const list = name.endsWith('[]')
    const raw = list ? name.slice(0, -2) : name
    const path = raw.replace(/\[([^[\].]+)\]/g, '.$1').split('.')
    const parts = path.some((p) => !p || /[[\]]/.test(p)) ? [name] : path
    const entries = data.getAll(name)
    let item = root
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      if (Array.isArray(item) && !index.test(part)) break
      if (i === parts.length - 1) {
        item[part] = list || entries.length > 1 ? entries : entries[0]
        break
      }
      const container = item[part]
      if (container == null) item[part] = index.test(parts[i + 1]) ? [] : Object.create(null)
      else if (
        typeof container !== 'object' ||
        (!Array.isArray(container) && Object.getPrototypeOf(container) !== null)
      )
        break
      item = item[part] as FormValues
    }
  }
  return root
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
function message(field: Field) {
  const validity = field.validity
  if (validity.valid) return
  if (validity.customError) return field.validationMessage
  if (validity.valueMissing) {
    if (field instanceof HTMLSelectElement || field.type === 'radio') return '请选择一项。'
    if (field.type === 'checkbox') return '请勾选此项。'
    return '请填写此项。'
  }
  if (validity.typeMismatch && field.type === 'email') return '请填写有效的邮箱地址。'
  if (validity.typeMismatch && field.type === 'url') return '请填写完整的网址。'
  if (validity.patternMismatch) return field.title || '请按指定格式填写。'
  return field.validationMessage
}

function check(
  form: HTMLFormElement,
  data: FormData,
  options: FormOptions,
  step?: number,
  remote?: FormErrors,
) {
  const custom = remote ?? options.validate?.(data)
  const errors = new Map<string, string>()
  const summary: string[] = []
  let first: HTMLElement | undefined
  for (const field of Array.from(form.elements)) {
    if (field.matches(':disabled')) continue
    const panel = field.closest<HTMLElement>('[data-form-step]')
    if (step != null && panel && Number(panel.dataset.formStep) !== step) continue
    const wrapper = field.closest<HTMLElement>('[data-yuani-field]')
    const native =
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement ||
      field instanceof HTMLSelectElement
    if (!native && !(wrapper && field instanceof HTMLButtonElement)) continue
    const name = wrapper?.dataset.yuaniField ?? field.name
    if (errors.has(name) || (!name && options.onStepValidate)) continue
    const visible = wrapper?.querySelector('label')?.control ?? field
    if (visible.matches(':disabled')) continue
    const detail = custom && Object.hasOwn(custom, name) ? custom[name] : undefined
    // Compound fields may have only a trigger until a value is picked.
    const missing =
      wrapper?.hasAttribute('data-required') &&
      !('readOnly' in visible && visible.readOnly && visible.getAttribute('role') !== 'combobox') &&
      !data.getAll(name).some((v) => v !== '')
    const error =
      detail ||
      (native && (!wrapper || field.name) && field.willValidate && message(field)) ||
      (missing &&
        (visible instanceof HTMLButtonElement || visible.getAttribute('role') === 'combobox'
          ? '请选择一项。'
          : '请填写此项。'))
    if (!error) continue
    if (!visible.hidden && !(visible instanceof HTMLInputElement && visible.type === 'hidden'))
      first ??= visible
    if (!wrapper) summary.push(error)
    errors.set(name, error)
  }
  return { errors, summary, first }
}

export type FormState = {
  draft?: DraftState
  step: number
  busy: boolean
  reset: number
  data?: FormData
  errors?: Map<string, string>
  summary?: string[]
}

function sameData(before: FormData, after: FormData) {
  const a = Array.from(before)
  const b = Array.from(after)
  return (
    a.length === b.length &&
    a.every(([name, value], i) => {
      const other = b[i][1]
      return (
        name === b[i][0] &&
        (value === other ||
          (typeof value !== 'string' &&
            typeof other !== 'string' &&
            value.name === other.name &&
            value.size === other.size &&
            value.lastModified === other.lastModified))
      )
    })
  )
}

// DOM-backed state is shared by both renderers. Only submit attempts start remote
// work; changes invalidate that attempt, even if the validator ignores its signal.
export function formModel(publish: (state: FormState) => void) {
  let state: FormState = { step: 0, busy: false, reset: 0 }
  let options: FormOptions = {}
  let owner: HTMLFormElement | undefined
  let request: AbortController | undefined
  let focus: HTMLElement | undefined
  function patch(next: Partial<FormState>) {
    state = { ...state, ...next }
    publish(state)
  }
  const drafts = draftController((draft) => patch({ draft }))
  function configure(next: FormOptions) {
    drafts.configure(next, owner)
    options = next
    if (options.readOnly && request) {
      cancel()
      patch({ busy: false })
    }
    const last = Math.max(0, (options.steps?.length ?? 0) - 1)
    if (state.step > last) back(last)
    focus?.focus()
    focus = undefined
  }
  function cancel() {
    request?.abort()
    request = undefined
  }
  function scope() {
    return state.step + 1 < (options.steps?.length ?? 0) ? state.step : undefined
  }
  function change(mutation = false, restored = false) {
    if (
      !owner ||
      options.readOnly ||
      !(
        options.draftKey ||
        options.showChanges ||
        state.errors ||
        state.busy ||
        options.onValuesChange ||
        owner.querySelector('[data-form-when]')
      )
    )
      return
    const data = new FormData(owner)
    if (mutation && state.data && sameData(state.data, data)) return
    if (!restored) drafts.changed()
    cancel()
    const result = state.errors ? check(owner, data, options, scope()) : undefined
    patch({ data, busy: false, errors: result?.errors, summary: result?.summary })
    options.onValuesChange?.(formValues(data), data)
  }
  function mount(form: HTMLFormElement) {
    owner = form
    drafts.configure(options, form)
    if (
      options.draftKey ||
      options.showChanges ||
      options.onValuesChange ||
      form.querySelector('[data-form-when]')
    ) {
      const body = form.querySelector<HTMLFieldSetElement>('.yuani-form-body:disabled')
      if (body) body.disabled = false
      const data = new FormData(form)
      if (body) body.disabled = true
      patch({ data })
    }
    // Token editors commit through hidden inputs without dispatching change.
    // Re-indexing a list or revealing a dependent field changes form data too.
    const selector = 'input[name],select[name],textarea[name],[data-form-when]'
    const control = (node: Node) =>
      node instanceof Element && (node.matches(selector) || !!node.querySelector(selector))
    const observer = new MutationObserver((records) => {
      if (
        records.some((r) =>
          r.type === 'attributes'
            ? r.target instanceof Element && r.target.matches('input,select,textarea')
            : [...r.addedNodes, ...r.removedNodes].some(control),
        )
      )
        change(true)
    })
    observer.observe(form, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['value', 'name', 'disabled', 'checked'],
    })
    return () => {
      observer.disconnect()
      drafts.dispose()
      cancel()
      owner = undefined
    }
  }
  function navigate(step: number) {
    if (state.step === step) return
    focus = owner?.querySelector<HTMLElement>('[data-form-step="' + step + '"]') ?? undefined
    patch({ step })
    options.onStepChange?.(step)
  }
  function back(step: number) {
    if (step < 0 || step >= state.step) return
    cancel()
    patch({ busy: false, errors: undefined, summary: undefined })
    navigate(step)
  }
  function reset() {
    cancel()
    back(0)
    focus = undefined
    patch({ busy: false, reset: state.reset + 1, errors: undefined, summary: undefined })
    // A click can drain microtasks before the browser applies the reset.
    // Read back values in the next task, after the native default action.
    const form = owner
    setTimeout(() => {
      if (form === owner && !request) {
        // Resetting the visible form should not overwrite the user's saved draft.
        drafts.reset()
        change(false, true)
      }
    }, 0)
  }
  function submit(
    submitter: HTMLElement | null,
    done: (data: FormData, values: FormValues, form: HTMLFormElement) => void,
  ) {
    const form = owner
    if (!form || options.readOnly || request || options.onStepValidate?.(state.step, form) === false)
      return
    const data = new FormData(form, submitter)
    const current = scope()
    function invalid(result: ReturnType<typeof check>) {
      if (!result.errors.size) return false
      const panel = result.first?.closest<HTMLElement>('[data-form-step]')
      if (panel) navigate(Number(panel.dataset.formStep))
      if (options.focusFirstError !== false) focus = result.first
      patch({ errors: result.errors, summary: result.summary, busy: false })
      return true
    }
    if (invalid(check(form, data, options, current))) return
    function accept() {
      // After a successful submit, keep validating edits until reset. Advancing
      // a step still starts the next group pristine. Snapshot actual controls
      // without the submitter before a consumer can modify the submitted data.
      patch({
        busy: false,
        errors: current == null ? new Map() : undefined,
        data: new FormData(form!),
        summary: undefined,
      })
      if (current != null) navigate(current + 1)
      else done(data, formValues(data), form!)
    }
    if (!options.validateAsync) return accept()
    request = new AbortController()
    const { signal } = request
    patch({ busy: true, errors: undefined, summary: undefined, data: new FormData(form) })
    Promise.resolve()
      .then(() => (signal.aborted ? undefined : options.validateAsync?.(data, signal)))
      .then(
        (errors) => {
          if (signal.aborted) return
          request = undefined
          if (!invalid(check(form, data, options, current, errors))) accept()
        },
        () => {
          if (signal.aborted) return
          request = undefined
          patch({ busy: false, summary: ['校验未完成，请重试。'], errors: new Map() })
        },
      )
  }
  function restore() {
    if (drafts.restore()) change(false, true)
  }
  return {
    state,
    configure,
    mount,
    change,
    submit,
    reset,
    back,
    save: () => drafts.save(),
    discard: drafts.discard,
    restore,
  }
}
