import { useState } from 'react'
import { TransformEditor, Button } from '../../lib/Primitives.tsx'
import { parsePagePlan, planPage } from '../../lib/pagePlan.ts'
import { parseDataset } from '../../lib/tabular.ts'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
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
      id: 'list',
      transform: { sort: { field: '金额', direction: 'asc' }, limit: 2 },
      component: 'List',
      label: '项目进展',
      field: '项目名称',
      value: '金额',
      group: '状态',
      action: 'select',
    },
  ],
})
export default function TransformCompare() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('list')
  const [previous, remember] = useState(initial)
  return (
    <div style={frame}>
      <div style={row}>
        <Button
          variant="secondary"
          disabled={plan === previous}
          onClick={() => {
            save(previous)
            remember(plan)
          }}
        >
          对照上版
        </Button>
        <span>原表共 {data.rows.length} 行</span>
      </div>
      <TransformEditor
        plan={plan}
        data={data}
        selectedId={selectedId}
        onSelect={select}
        onChange={(next) => {
          remember(plan)
          save(next)
        }}
      />
      <div style={row}>
        {data.rows.map((r) => (
          <span key={r[0]}>
            {r[0]} · {r[4]}
          </span>
        ))}
      </div>
      <small>上方预览按配置排序，原表保持导入顺序。</small>
    </div>
  )
}
