import { useState, type Key } from 'react'
import { Music2, Armchair } from 'lucide-react'
import { Card, Table, Button, Switch, Badge, Progress } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

type Section = { name: string; seats: number; present: number; children?: Section[] }
const parts: Section[] = [
  {
    name: '弦乐',
    seats: 14,
    present: 13,
    children: [
      { name: '小提琴', seats: 10, present: 10 },
      { name: '大提琴', seats: 4, present: 3 },
    ],
  },
  {
    name: '木管',
    seats: 6,
    present: 4,
    children: [
      { name: '长笛', seats: 3, present: 3 },
      { name: '单簧管', seats: 3, present: 1 },
    ],
  },
  {
    name: '铜管',
    seats: 4,
    present: 4,
    children: [
      { name: '小号', seats: 2, present: 2 },
      { name: '圆号', seats: 2, present: 2 },
    ],
  },
]
export default function OrchestraTable() {
  const [open, expand] = useState<Key[]>(['弦乐'])
  const [only, filter] = useState(false)
  const rows = only
    ? parts
        .filter((p) => p.seats > p.present)
        .map((p) => ({ ...p, children: p.children?.filter((s) => s.seats > s.present) }))
    : parts
  const ready = parts.reduce((n, p) => n + p.present, 0)
  const total = parts.reduce((n, p) => n + p.seats, 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Music2 size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>乐团编制</strong>
        <Badge tone="primary">周六合排</Badge>
      </div>
      <div style={{ ...stack, gap: 10, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 10 }}>
        <div style={{ ...row, fontSize: 13 }}>
          <Armchair size={16} aria-hidden />
          <strong style={{ marginRight: 'auto' }}>
            到场 {ready} / {total}
          </strong>
          <span style={muted}>尚缺 {total - ready} 人</span>
        </div>
        <Progress value={ready} max={total} aria-label="全团到场率" showLabel={false} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          只看缺员
          <Switch
            checked={only}
            onChange={(e) => {
              filter(e.currentTarget.checked)
              if (e.currentTarget.checked) expand(parts.filter((p) => p.present < p.seats).map((p) => p.name))
            }}
          />
        </label>
        <Button variant="secondary" onClick={() => expand(open.length ? [] : rows.map((p) => p.name))}>
          {open.length ? '全部收起' : '全部展开'}
        </Button>
      </div>
      <Table<Section>
        mode="tree"
        aria-label="乐团出勤"
        rows={rows}
        rowKey={(r) => r.name}
        density="compact"
        expandedKeys={open}
        onExpandedChange={expand}
        columns={[
          { key: 'name', title: '声部', render: (r) => r.name },
          { key: 'seats', title: '到场 / 编制', align: 'right', render: (r) => r.present + ' / ' + r.seats },
          {
            key: 'missing',
            title: '状态',
            align: 'right',
            render: (r) =>
              r.present === r.seats ? (
                <Badge tone="success">到齐</Badge>
              ) : (
                <Badge tone="warning">缺 {r.seats - r.present}</Badge>
              ),
          },
        ]}
      />
      <span style={muted}>筛选乐器不影响各声部与全团的到场统计。</span>
    </Card>
  )
}
