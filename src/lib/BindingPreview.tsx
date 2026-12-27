import { useEffect, useRef, useState } from 'react'
import { Button } from './Elements.tsx'
import { guardMatches, transformIndexes } from './visualRuntime.ts'
import type { PagePlan } from './pagePlan.ts'
import type { Dataset } from './tabular.ts'
import type { PausedAction, RuntimeState } from './StudioDiagnostics.tsx'

type Props = {
  plan: PagePlan
  data: Dataset
  testBinding?: { id: string; index: number; run: number }
  onBeforeAction?: (event: PausedAction, finish: (proceed: boolean) => void) => boolean
  onAssemblyEvent?: (event: PausedAction & { message: string; status: 'ok' | 'skipped' }) => void
  onRuntimeState?: (states: RuntimeState[]) => void
}
type View = { indexes: number[]; selected?: number; filters: string[] }

// A small in-memory event target for the editor examples. No persistence or network access.
export function BindingPreview({ plan, data, testBinding, onBeforeAction, onAssemblyEvent, onRuntimeState }: Props) {
  const [view, update] = useState<Record<string, View>>({})
  const last = useRef(0)
  const indexes = data.rows.map((_, i) => i)
  const panes = [...plan.bindings.map(b => b.id), 'table']
  function base(id: string): View {
    const binding = plan.bindings.find(b => b.id === id)
    const values = binding ? transformIndexes(indexes, data, plan, binding) : indexes
    return { indexes: values, filters: [], selected: values[0] }
  }
  function report(current: Record<string, View>) {
    onRuntimeState?.(panes.map(id => {
      const state = current[id] ?? base(id)
      return { id, selected: state.selected, count: state.indexes.length, filters: state.filters }
    }))
  }
  function trigger(source: string, index: number) {
    const binding = plan.bindings.find(b => b.id === source)
    const matched = !!binding && !!data.rows[index] && guardMatches(index, data, plan, binding)
    const event = { source, index, matched, action: binding?.action ?? 'select', target: binding?.target || 'table' }
    function finish(proceed: boolean) {
      if (!matched || !proceed || !binding) {
        onAssemblyEvent?.({ ...event, message: matched ? '已跳过' : '条件未满足', status: 'skipped' })
        return
      }
      const next = { ...view }
      for (const step of [binding, ...(binding.chain ?? [])]) {
        const target = step.target || 'table'
        const action = step.action
        const field = step.field || binding.field
        const column = data.columns.indexOf(field)
        const value = data.rows[index][column]
        const message = action === 'notify' && 'message' in step ? step.message ?? '提醒' : field + ' · ' + (value ?? '—')
        for (const id of target === 'page' ? panes : [target]) {
          const initial = base(id)
          if (action === 'filter' && column >= 0) {
            const visible = initial.indexes.filter(i => data.rows[i][column] === value)
            next[id] = { indexes: visible, filters: [field], selected: visible[0] }
          } else if (action === 'select') next[id] = { ...(next[id] ?? initial), selected: index }
        }
        onAssemblyEvent?.({ ...event, target, action, message, status: 'ok' })
      }
      update(next)
      report(next)
    }
    if (!onBeforeAction?.(event, finish)) finish(true)
  }
  useEffect(() => { report({}) }, [plan, data])
  useEffect(() => {
    if (!testBinding || last.current === testBinding.run) return
    last.current = testBinding.run
    trigger(testBinding.id, testBinding.index)
  }, [testBinding?.run])
  return (
    <section style={{ display: 'grid', gap: 14, minWidth: 0 }} aria-label="联动预览">
      <strong>{plan.title}</strong>
      {panes.map(id => {
        const binding = plan.bindings.find(b => b.id === id)
        const fields = binding ? [binding.field, binding.value, binding.group] : plan.columns
        const cols = fields.map(k => data.columns.indexOf(k)).filter(c => c >= 0)
        const state = view[id] ?? base(id)
        return <div key={id} className="yuani-card" style={{display:'grid',gap:8,minWidth:0,padding:14}}>
          <strong>{binding?.label || binding?.field || '主表'} · {state.indexes.length}</strong>
          {state.indexes.slice(0, 12).map(i => {
            const title = cols.map(c => data.rows[i][c]).join(' · ') || String(i + 1)
            return binding && ['filter', 'select'].includes(binding.action)
              ? <Button key={i} variant="secondary" onClick={() => trigger(id, i)}>{title}</Button>
              : <span key={i} style={{color:state.selected === i ? 'var(--yuani-primary)' : 'inherit'}}>{title}</span>
          })}
        </div>
      })}
    </section>
  )
}
