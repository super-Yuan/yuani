import { useState } from 'react'
import { ChartBar, ChartColumn, ChartLine, Clock3 } from 'lucide-react'
import { Badge, Button, Card, DataExplorer } from '../../lib/Primitives.tsx'
import { parseDataset, type DataViewConfig } from '../../lib/tabular.ts'

const data = parseDataset(`项目,成员,工作日,工时,完成任务数
导览地图,林禾,周一,6,2
展签设计,夏青,周一,5,3
线上展厅,许言,周一,7,2
导览地图,周棠,周一,4,1
公众教育,陈澈,周一,6.5,2
导览地图,林禾,周二,5,2
展签设计,夏青,周二,6,4
线上展厅,许言,周二,6,3
公众教育,周棠,周二,5.5,2
公众教育,陈澈,周二,6,3
线上展厅,林禾,周三,4,1
导览地图,夏青,周三,7,2
线上展厅,许言,周三,6.5,1
展签设计,周棠,周三,4,3
公众教育,陈澈,周三,5.5,1
线上展厅,林禾,周四,7,3
导览地图,夏青,周四,5,2
线上展厅,许言,周四,7,4
展签设计,周棠,周四,6,3
导览地图,陈澈,周四,6,1
公众教育,林禾,周五,4.5,3
展签设计,夏青,周五,6,4
线上展厅,许言,周五,5,3
展签设计,周棠,周五,5,2
导览地图,陈澈,周五,4,3`)

const presets = [
  {
    label: '项目投入',
    icon: ChartColumn,
    view: { dimension: '项目', metric: '工时', aggregate: 'sum', chart: 'bar', order: 'source' },
  },
  {
    label: '成员工时',
    icon: ChartBar,
    view: { dimension: '成员', metric: '工时', aggregate: 'sum', chart: 'horizontal', order: 'desc' },
  },
  {
    label: '每日交付',
    icon: ChartLine,
    view: { dimension: '工作日', metric: '完成任务数', aggregate: 'sum', chart: 'line', order: 'source' },
  },
] as const

const grid = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

export default function TeamHours() {
  const [view, setView] = useState<DataViewConfig>(presets[0].view)
  const [revision, setRevision] = useState(0)
  const current = presets.find(({ view: preset }) =>
    Object.entries(preset).every(([key, value]) => view[key as keyof DataViewConfig] === value),
  )
  return (
    <div style={grid}>
      <Card style={grid}>
        <div style={row}>
          <Clock3 size={19} color="var(--yuani-primary)" aria-hidden />
          <strong style={{ marginRight: 'auto' }}>团队工时 · 策展周报</strong>
          <Badge tone="primary">5 位成员 · 5 个工作日</Badge>
        </div>
        <div
          role="group"
          aria-label="分析预设"
          style={{ ...grid, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))', gap: 8 }}
        >
          {presets.map((preset) => (
            <Button
              key={preset.label}
              variant={current === preset ? 'primary' : 'secondary'}
              aria-pressed={current === preset}
              onClick={() => {
                setView(preset.view)
                setRevision((n) => n + 1)
              }}
            >
              <preset.icon size={16} aria-hidden />
              {preset.label}
            </Button>
          ))}
        </div>
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {current?.label ?? '自定义视图'} · 每人每天一条记录。选择预设会清空筛选。
        </span>
      </Card>
      <DataExplorer key={revision} data={data} view={view} onViewChange={setView} />
    </div>
  )
}
