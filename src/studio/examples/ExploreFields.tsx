import { useState } from 'react'
import { FieldExplorer, Button } from '../../lib/Primitives.tsx'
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
    options: [],
  })),
  columns: data.columns,
  filters: [],
  actions: ['detail'],
  rowAction: 'select',
  analytics: false,
  bindings: [
    {
      id: 'teams',
      component: 'Tabs',
      label: '部门切换',
      field: '部门',
      action: 'filter',
      target: 'table',
      span: 12,
    },
    {
      id: 'details',
      component: 'Descriptions',
      label: '项目明细',
      field: '项目名称',
      value: '金额',
      action: 'select',
    },
    {
      id: 'list',
      component: 'List',
      label: '项目进展',
      field: '项目名称',
      value: '金额',
      group: '状态',
      action: 'select',
    },
  ],
})
export default function ExploreFields() {
  const plan = initial
  const [selectedId, select] = useState('teams')
  const [sample, show] = useState(true)
  return (
    <div style={frame}>
      <Button variant="secondary" onClick={() => show(!sample)}>
        {sample ? '清空样本' : '恢复样本'}
      </Button>
      <FieldExplorer
        plan={plan}
        data={sample ? data : { ...data, rows: [] }}
        selectedId={selectedId}
        onSelect={select}
      />
      <small>切换上方组件或字段，核对非空种类和空值数。</small>
    </div>
  )
}
