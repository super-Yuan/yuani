import { BindingPreview } from 'yuani/preview'
import { useState } from 'react'
import { TransformEditor } from '../../lib/Primitives.tsx'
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
      id: 'list',
      transform: { sort: { field: '金额', direction: 'desc' }, limit: 3 },
      component: 'List',
      label: '项目进展',
      field: '项目名称',
      value: '金额',
      group: '状态',
      action: 'select' },
  ] })
export default function TransformSort() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('list')
  const [rows] = useState(data)
  return (
    <div style={frame}>
      <small>按金额由高到低展示前三项，尝试切换为升序或缩短列表。</small>
      <TransformEditor plan={plan} data={rows} selectedId={selectedId} onSelect={select} onChange={save} />
      <BindingPreview plan={plan} key={JSON.stringify(plan)} data={rows} />
    </div>
  )
}
