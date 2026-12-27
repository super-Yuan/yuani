import { BindingPreview } from 'yuani/preview'
import { useState, useRef } from 'react'
import { Button, BreakpointDebugger, type PausedAction } from '../../lib/Primitives.tsx'
import { pageData, parsePagePlan, planPage } from '../../lib/pagePlan.ts'

const layout = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))',
  alignItems: 'start',
  gap: 16 }
const pane = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }
const tools = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } as const
const source = planPage('项目管理')
const data = pageData(source, 4)
const projects = ['星图发布', '电商改版', '渠道试投', '门店调研']
data.rows.forEach((row, index) => {
  row[data.columns.indexOf('项目名称')] = projects[index]
})
const bindings = [
  {
    id: 'filters',
    component: 'Tabs',
    field: '项目状态',
    label: '状态筛选',
    action: 'filter',
    target: 'table',
    guard: { logic: 'and', rules: [{ field: '项目状态', operator: 'eq', value: '进行中' }] } },
  {
    id: 'projects',
    component: 'Tabs',
    field: '项目名称',
    label: '选择项目',
    action: 'select',
    target: 'card' },
  {
    id: 'card',
    component: 'Descriptions',
    field: '项目名称',
    value: '负责人',
    label: '项目详情',
    action: 'select',
    target: 'page' },
]
const plan = parsePagePlan({
  ...source,
  title: '项目追踪',
  filters: [],
  columns: ['项目名称', '项目状态', '负责人'],
  actions: ['detail'],
  rowAction: 'select',
  bindings })
export default function BreakpointTargets() {
  const [ids, setIds] = useState(['filters', 'projects'])
  const [pending, pause] = useState<PausedAction>()
  const resume = useRef<((proceed: boolean) => void) | undefined>(undefined)
  const [status, notify] = useState('等待操作')
  const [test, run] = useState({ id: 'filters', run: 0, index: 1 })
  function step(event: PausedAction, next: (proceed: boolean) => void) {
    if (resume.current) return true
    if (!ids.includes(event.source)) return false
    resume.current = next
    pause(event)
    notify('已在执行前暂停')
    return true
  }
  function finish(proceed: boolean) {
    const next = resume.current
    resume.current = undefined
    pause(undefined)
    next?.(proceed)
  }
  return (
    <div style={layout}>
      <div style={pane}>
        <small>状态筛选只允许进行中的项目。切换断点后，分别观察条件满足与未满足的事件。</small>
        <div style={tools}>
          <Button
            disabled={!!pending}
            onClick={() => run((prev) => ({ id: 'filters', index: 1, run: prev.run + 1 }))}
          >
            触发筛选
          </Button>
          <Button
            variant="secondary"
            disabled={!!pending}
            onClick={() => run((prev) => ({ id: 'filters', index: 2, run: prev.run + 1 }))}
          >
            未满足条件
          </Button>
          <Button
            variant="secondary"
            disabled={!!pending}
            onClick={() => run((prev) => ({ id: 'projects', index: 1, run: prev.run + 1 }))}
          >
            选中详情
          </Button>
          <small role="status">{status}</small>
        </div>
        <BreakpointDebugger
          plan={plan}
          data={data}
          breakpoints={ids}
          onBreakpointsChange={setIds}
          paused={pending}
          onResume={finish}
        />
      </div>
      <BindingPreview
        plan={plan}
        data={data}
        testBinding={test.run ? test : undefined}
        onBeforeAction={step}
        onAssemblyEvent={(event) => notify(event.message)}
      />
    </div>
  )
}
