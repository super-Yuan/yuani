import { BindingPreview } from 'yuani/preview'
import { useState } from 'react'
import { Button, StateInspector, type RuntimeState } from '../../lib/Primitives.tsx'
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
export default function StateLive() {
  const [states, observe] = useState<RuntimeState[]>([])
  const [id, select] = useState('card')
  const [test, run] = useState({ id: 'projects', run: 0, index: 0 })
  return (
    <div style={layout}>
      <div style={pane}>
        <small>点选项目，观察详情选中行和公开字段。主表保持原选中行。</small>
        <div style={tools}>
          {[1, 2].map((index) => (
            <Button
              key={index}
              variant="secondary"
              onClick={() => run((prev) => ({ ...prev, index, run: prev.run + 1 }))}
            >
              {data.rows[index][data.columns.indexOf('项目名称')]}
            </Button>
          ))}
        </div>
        <StateInspector plan={plan} data={data} states={states} selectedId={id} onSelect={select} />
      </div>
      <BindingPreview
        plan={plan}
        data={data}
        testBinding={test.run ? test : undefined}
        onRuntimeState={observe}
      />
    </div>
  )
}
