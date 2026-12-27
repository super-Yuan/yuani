import { reducedMotion } from './motion.ts'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, LoaderCircle, Plus, Trash2 } from 'lucide-react'
import { Button } from './Elements.tsx'
import { Steps } from './Steps.tsx'
import type { FormState } from './FormModel.ts'
import type { DraftState } from './formDraft.ts'

export type FormSectionProps = { title: ReactNode; description?: ReactNode; children: ReactNode }
export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <fieldset className="yuani-form-section">
      <legend>{title}</legend>
      {description && <div className="yuani-form-note">{description}</div>}
      <div className="yuani-form-section-body">{children}</div>
    </fieldset>
  )
}
type PanelProps = {
  draft?: DraftState
  readOnly?: boolean
  draftKey?: string
  showChanges?: boolean
  save: () => void
  restore: () => void
  discard: () => void
}
export function FormDraftPanel({
  draft,
  readOnly,
  draftKey,
  showChanges,
  save,
  restore,
  discard,
}: PanelProps) {
  if (!draft || !(draftKey || showChanges)) return null
  return (
    <div className="yuani-form-review">
      {showChanges && (
        <section aria-label="修改对比">
          <strong>修改对比 · {draft.changes.length} 项</strong>
          {draft.changes.map((change) => (
            <div className="yuani-form-compare" key={change.field}>
              <span>{change.label}</span>
              <del>{change.before || '未填写'}</del>
              <ins>{change.after || '未填写'}</ins>
            </div>
          ))}
        </section>
      )}
      {draftKey && !readOnly && (
        <div className="yuani-form-draft">
          <Button variant="secondary" onClick={save}>
            保存草稿
          </Button>
          {draft.available && (
            <>
              <Button variant="secondary" onClick={restore}>
                恢复草稿
              </Button>
              <Button variant="secondary" onClick={discard}>
                清除草稿
              </Button>
            </>
          )}
          <span role="status">{draft.message}</span>
        </div>
      )}
    </div>
  )
}

type FormProgressProps = {
  state: FormState
  steps: readonly string[]
  back: (step: number) => void
}

export function FormProgress({ state, steps, back }: FormProgressProps) {
  return (
    <Steps
      aria-label="填写步骤"
      current={state.step}
      items={steps.map((title, index) => ({ title, disabled: index > state.step }))}
      status={state.errors?.size || state.summary?.length ? 'error' : 'process'}
      onChange={back}
    />
  )
}

type FormActionsProps = {
  state: FormState
  steps?: readonly string[]
  submitLabel?: string
  hideActions?: boolean
  back: (step: number) => void
}
export function FormActions({ state, steps, submitLabel = '提交', hideActions, back }: FormActionsProps) {
  const last = state.step + 1 === steps?.length
  return (
    <>
      {state.busy && (
        <div className="yuani-form-check" role="status">
          <LoaderCircle aria-hidden size={15} />
          正在校验，请稍候…
        </div>
      )}
      {!!state.summary?.length && (
        <div role="alert" className="yuani-form-error">
          {state.summary.join(' ')}
        </div>
      )}
      {!!steps?.length && !hideActions && (
        <div className="yuani-form-actions">
          {state.step > 0 && (
            <Button onClick={() => back(state.step - 1)} variant="secondary">
              <ArrowLeft size={15} aria-hidden />
              上一步
            </Button>
          )}
          <Button type="submit" disabled={state.busy}>
            {last ? submitLabel : '下一步'}
            {!last && <ArrowRight size={15} aria-hidden />}
          </Button>
        </div>
      )}
    </>
  )
}

export type FormListProps = {
  name: string
  label: string
  initialCount?: number
  min?: number
  max?: number
  addLabel?: string
  renderItem: (item: { name: string; index: number; key: number }) => ReactNode
}

export function FormRows({
  name,
  label,
  initialCount = 1,
  min = 0,
  max = Infinity,
  addLabel,
  renderItem,
}: FormListProps) {
  const minimum = Math.max(0, Math.trunc(min))
  const maximum = Math.max(minimum, Math.trunc(max))
  const count = Math.max(minimum, Math.min(maximum, Math.trunc(initialCount)))
  const [keys, setKeys] = useState(() => Array.from({ length: count }, (_, i) => i))
  const next = useRef(count)
  const root = useRef<HTMLDivElement>(null)
  const previous = useRef(new Map<string, number>())
  const target = useRef<string>(undefined)
  const [notice, setNotice] = useState('')
  const uid = useId()

  // Preserve each control's identity when moving rows. Animate only the rows
  // that actually changed position and keep keyboard focus on the moved row.
  function update(list: number[], focus: string, announcement: string) {
    previous.current.clear()
    root.current?.querySelectorAll<HTMLElement>(':scope > [data-row]').forEach((row) => {
      previous.current.set(row.id, row.getBoundingClientRect().top)
    })
    target.current = focus
    setNotice(announcement)
    setKeys(list)
  }
  useLayoutEffect(() => {
    const panel = root.current
    if (!panel || !target.current) return
    if (!reducedMotion(panel)) {
      panel.querySelectorAll<HTMLElement>(':scope > [data-row]').forEach((row) => {
        const before = previous.current.get(row.id)
        if (before == null) return
        const shift = before - row.getBoundingClientRect().top
        if (shift)
          row.animate?.([{ translate: '0 ' + shift + 'px' }, { translate: '0 0' }], {
            duration: 260,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          })
      })
    }
    const node = panel.querySelector<HTMLElement>(target.current)
    node?.focus()
    target.current = undefined
  }, [keys])
  function move(index: number, to: number) {
    const list = keys.slice()
    list.splice(to, 0, ...list.splice(index, 1))
    const action = to === 0 ? 'down' : to === list.length - 1 ? 'up' : to < index ? 'up' : 'down'
    update(
      list,
      ':scope > [data-row="' + keys[index] + '"] [data-move="' + action + '"]',
      label + '已移至第 ' + (to + 1) + ' 行',
    )
  }
  function focusRow(key: number | undefined) {
    return key == null
      ? ':scope > .yuani-form-add'
      : ':scope > [data-row="' +
          key +
          '"] > .yuani-form-row-body :is(input:not([type="hidden"]),textarea,select:not([hidden]),button):enabled:not([tabindex="-1"])'
  }
  return (
    <div className="yuani-form-list" ref={root} role="group" aria-labelledby={uid}>
      <div className="yuani-form-list-title">
        <strong id={uid}>{label}</strong>
        <span>
          {keys.length}
          {Number.isFinite(maximum) && ' / ' + maximum}
        </span>
      </div>
      <span role="status" className="yuani-form-announce">
        {notice}
      </span>
      {keys.map((key, index) => {
        const title = label + ' ' + (index + 1)
        return (
          <div key={key} id={uid + '-' + key} role="group" aria-label={title} data-row={key}>
            <div className="yuani-form-row-tools">
              <strong>{title}</strong>
              <button
                type="button"
                data-move="up"
                aria-label={'上移' + title}
                title="上移"
                disabled={!index}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUp size={15} aria-hidden />
              </button>
              <button
                type="button"
                data-move="down"
                aria-label={'下移' + title}
                title="下移"
                disabled={index === keys.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDown size={15} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={'删除' + title}
                title="删除"
                disabled={keys.length <= minimum}
                onClick={() => {
                  const list = keys.filter((k) => k !== key)
                  update(
                    list,
                    focusRow(list[index] ?? list[index - 1]),
                    '已删除' + title + '，剩余 ' + list.length + ' 行',
                  )
                }}
              >
                <Trash2 size={15} aria-hidden />
              </button>
            </div>
            <div className="yuani-form-row-body">
              {renderItem({ name: name + '[' + index + ']', index, key })}
            </div>
          </div>
        )
      })}
      <Button
        className="yuani-form-add"
        variant="secondary"
        disabled={keys.length >= maximum}
        onClick={() => {
          const key = next.current++
          update([...keys, key], focusRow(key), '已添加' + label + ' ' + (keys.length + 1))
        }}
      >
        <Plus aria-hidden size={15} />
        {addLabel ?? '添加' + label}
      </Button>
    </div>
  )
}
