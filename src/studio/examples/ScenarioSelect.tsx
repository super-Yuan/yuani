import { BindingPreview } from 'yuani/preview'
import { useRef, useState } from 'react'
import { ScenarioRunner, type ScenarioStep, type ScenarioResult } from '../../lib/Primitives.tsx'
import { pageData, parsePagePlan, planPage } from '../../lib/pagePlan.ts'

const layout = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))',
  alignItems: 'start',
  gap: 16 }
const pane = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }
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
const cases: ScenarioStep[] = [{ source: 'projects', index: 2, action: 'select', target: 'card' }]
export default function ScenarioSelect() {
  const [test, run] = useState({ id: '', index: 0, run: 0 })
  const pending = useRef<{ step: ScenarioStep; finish: (result: ScenarioResult) => void } | undefined>(
    undefined,
  )
  function execute(step: ScenarioStep) {
    return new Promise<ScenarioResult>((finish) => {
      pending.current = { step, finish }
      run((prev) => ({ id: step.source, index: step.index, run: prev.run + 1 }))
    })
  }
  return (
    <div style={layout}>
      <div style={pane}>
        <small>点击运行当前，核对项目详情已切换。试将预期目标改为主表，再次运行。</small>
        <ScenarioRunner plan={plan} data={data} initialSteps={cases} onRun={execute} />
      </div>
      <BindingPreview
        plan={plan}
        data={data}
        testBinding={test.run ? test : undefined}
        onAssemblyEvent={(event) => {
          const task = pending.current
          if (!task || event.source !== task.step.source) return
          pending.current = undefined
          const passed =
            event.status === 'ok' && event.action === task.step.action && event.target === task.step.target
          task.finish({
            passed,
            message: passed
              ? '符合预期 · ' + event.message
              : event.status !== 'ok'
                ? '未执行 · ' + event.message
                : '实际为 ' + event.action + ' → ' + event.target + '，请核对预期。' })
        }}
      />
    </div>
  )
}
