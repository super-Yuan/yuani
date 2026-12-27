import { useId, useState } from 'react'
import { TrainFront, ArrowRight } from 'lucide-react'
import { Card, Descriptions, Button, Radio, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const trips = [
  ['08:32', '09:24', 'G7301', '03 车 06A'],
  ['14:10', '15:04', 'G7309', '08 车 12F'],
]
export default function TrainDescriptions() {
  const [chosen, set] = useState(0),
    [draft, edit] = useState<number | null>(null)
  const [start, end, no, seat] = trips[draft ?? chosen]
  const id = useId()
  return (
    <Card style={stack}>
      <div style={row}>
        <TrainFront size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>周末列车</strong>
        <Badge tone={draft == null ? 'success' : 'warning'}>{draft == null ? '行程已选' : '待确认'}</Badge>
      </div>
      <div
        style={{
          ...row,
          flexWrap: 'nowrap',
          justifyContent: 'space-between',
          background: 'var(--yuani-primary-soft)',
          padding: 16,
          borderRadius: 12,
        }}
      >
        <div>
          <strong style={{ fontSize: 22 }}>{start}</strong>
          <div>上海虹桥</div>
        </div>
        <ArrowRight color="var(--yuani-primary)" size={22} aria-hidden />
        <div style={{ textAlign: 'right' }}>
          <strong style={{ fontSize: 22 }}>{end}</strong>
          <div>杭州东</div>
        </div>
      </div>
      <Descriptions
        key={no}
        items={[
          { label: '列车', value: no },
          { label: '席别', value: '二等座' },
          { label: '日期', value: '12 月 26 日' },
          { label: '座号', value: seat },
          { label: '备注', value: '车次与座位仅供演示', span: 2 },
        ]}
      />
      {draft === null ? (
        <Button onClick={() => edit(chosen)}>更换车次</Button>
      ) : (
        <>
          <div role="radiogroup" aria-label="出发时间" style={row}>
            {trips.map(([time], i) => (
              <label key={time} style={{ ...row, gap: 8, cursor: 'pointer' }}>
                <Radio name={id} value={time} checked={draft === i} onChange={() => edit(i)} />
                {time} 出发
              </label>
            ))}
          </div>
          <div style={row}>
            <Button variant="secondary" onClick={() => edit(null)}>
              取消
            </Button>
            <Button
              style={{ flex: 1 }}
              disabled={chosen === draft}
              onClick={() => {
                set(draft)
                edit(null)
              }}
            >
              确认更换
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}
