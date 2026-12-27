import { BindingPreview } from 'yuani/preview'
import { useState } from 'react'
import { ConditionEditor } from '../../lib/Primitives.tsx'
import { parsePagePlan, planPage } from '../../lib/pagePlan.ts'
import { parseDataset } from '../../lib/tabular.ts'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const data = parseDataset(
  '编号,部门,项目名称,状态,金额\nP01,设计部,月报排版,进行中,150\nP02,研发部,原型联调,已完成,460\nP03,设计部,品牌设计,已完成,320\nP04,运营部,门店陈列,待审核,210\nP05,研发部,接口巡检,进行中,510',
)
const initial = parsePagePlan({
  ...planPage('项目管理'),
  title: '项目工作台',
  fields: data.columns.map((name, i) => ({
    name,
    control: i === 4 ? 'NumberInput' : 'Input',
    format: 'text',
    required: false,
    unique: i === 0,
    options: [] })),
  columns: data.columns,
  filters: [],
  actions: ['detail'],
  rowAction: 'select',
  analytics: false,
  bindings: [
    {
      id: 'teams',
      guard: { logic: 'and', rules: [{ field: '金额', operator: 'gte', value: 300 }] },
      component: 'Tabs',
      label: '部门切换',
      field: '部门',
      action: 'filter',
      target: 'table',
      span: 12 },
  ] })
export default function ConditionGuard() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('teams')
  const [rows] = useState(data)
  const [message, report] = useState('依次点击设计部与研发部，核对事件结果。')
  return (
    <div style={frame}>
      <small role="status">{message}</small>
      <ConditionEditor plan={plan} data={rows} selectedId={selectedId} onSelect={select} onChange={save} />
      <BindingPreview
        key={JSON.stringify(plan)}
        plan={plan}
        data={rows}
        onAssemblyEvent={(e) => report(e.message)}
      />
    </div>
  )
}
