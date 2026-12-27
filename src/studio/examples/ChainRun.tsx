import { BindingPreview } from 'yuani/preview'
import { useState } from 'react'
import { ActionChain } from '../../lib/Primitives.tsx'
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
    options: [] })),
  columns: data.columns,
  filters: [],
  actions: ['detail'],
  rowAction: 'select',
  analytics: false,
  bindings: [
    {
      id: 'teams',
      chain: [
        { action: 'select', target: 'details' },
        { action: 'filter', field: '状态', target: 'list' },
        { action: 'notify', target: 'page', message: '项目明细已同步' },
      ],
      component: 'Tabs',
      label: '部门切换',
      field: '部门',
      action: 'filter',
      target: 'table',
      span: 12 },
    {
      id: 'details',
      component: 'Descriptions',
      label: '项目明细',
      field: '项目名称',
      value: '金额',
      action: 'select' },
    {
      id: 'list',
      component: 'List',
      label: '项目进展',
      field: '项目名称',
      value: '金额',
      group: '状态',
      action: 'select' },
  ] })
export default function ChainRun() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('teams')
  const [rows] = useState(data)
  const [events, log] = useState<string[]>([])
  return (
    <div style={frame}>
      <small>点击部门切换，主表按部门筛选，项目明细定位到该部门的第一条记录，项目进展按同一状态筛选。</small>
      <ActionChain plan={plan} data={rows} selectedId={selectedId} onSelect={select} onChange={save} />
      <div role="log" style={row}>
        {events.length ? events.map((e, i) => <span key={i}>{e}</span>) : '等待触发'}
      </div>
      <BindingPreview
        key={JSON.stringify(plan)}
        plan={plan}
        data={rows}
        onAssemblyEvent={(e) => log((old) => [...old.slice(-5), e.target + ' · ' + e.message])}
      />
    </div>
  )
}
