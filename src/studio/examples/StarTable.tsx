import { useRef, useMemo, useState } from 'react'
import { Telescope, ChevronsDown, ChevronsUp } from 'lucide-react'
import {
  Card,
  Badge,
  Button,
  Table,
  type VirtualTableHandle,
  type TableColumn,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const regions = ['天琴', '天鹰', '白鸟', '小熊', '飞马', '仙后', '猎户', '双子']
const tones = ['#4d75cc', '#e8a144', '#55a08e', '#b68ca7']
const code = (id: number) => 'S' + String(id).padStart(5, '0')
type Star = { id: number; region: string; magnitude: number }
const columns: TableColumn<Star>[] = [
  {
    key: 'id',
    title: '星号',
    width: '37%',
    render: (r) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{code(r.id)}</span>,
    sort: (a, b) => a.id - b.id,
  },
  {
    key: 'region',
    title: '天区',
    width: '34%',
    render: (r) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span style={{ height: 7, width: 7, borderRadius: '50%', background: tones[r.id % 4] }} />
        {r.region}
      </span>
    ),
  },
  {
    key: 'magnitude',
    title: '星等',
    align: 'right',
    render: (r) => r.magnitude.toFixed(2),
    sort: (a, b) => a.magnitude - b.magnitude,
  },
]
function NightSky({ sector }: { sector: number }) {
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 12,
        background: '#152650',
        color: 'white',
      }}
    >
      <style>{`@media(prefers-reduced-motion:no-preference){
 .survey-stars{transition:transform .8s cubic-bezier(.2,.8,.2,1)}
 .survey-ray{stroke-dasharray:250;animation:survey-chart 1s var(--yuani-ease-out)}
 @keyframes survey-chart{from{stroke-dashoffset:250}}
 }`}</style>
      <svg
        aria-hidden
        width="100%"
        height="102"
        viewBox="0 0 400 102"
        preserveAspectRatio="xMaxYMid slice"
        style={{ display: 'block' }}
      >
        <path d="M74 102L344 0H425L205 102Z" fill="#253967" />
        <path d="M82 102L334 0H370L182 102Z" fill="#334679" />
        <g
          className="survey-stars"
          style={{ transformOrigin: '302px 56px', transform: 'rotate(' + sector * 10 + 'deg)' }}
        >
          {Array.from({ length: 150 }, (_, i) => (
            <circle
              key={i}
              cx={120 + ((i * 71) % 310)}
              cy={((i * i * 19) % 200) - 55}
              r={0.4 + (i % 4) * 0.3}
              fill={i % 5 ? '#abc2fa' : 'white'}
            />
          ))}
        </g>
        <circle cx={301} cy={54} r={67} stroke="#88afe5" fill="none" opacity=".35" />
        <circle cx={301} cy={54} r={55} stroke="#88afe5" strokeDasharray="1 5" fill="none" opacity=".65" />
        <path
          className="survey-ray"
          d="M211 68L247 52L288 24L308 62L348 48L378 70"
          stroke="#93c9fe"
          strokeWidth="1.5"
          fill="none"
        />
        {[
          [211, 68],
          [247, 52],
          [288, 24],
          [308, 62],
          [348, 48],
          [378, 70],
        ].map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <circle r={10} fill="#a9d9ff" opacity=".25" />
            <path d="M0 -9Q1-1 9 0Q1 1 0 9Q-1 1 -9 0Q-1-1 0 -9" fill="#faf7db" />
          </g>
        ))}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: '0 auto 0 0',
          width: '58%',
          display: 'grid',
          alignContent: 'center',
          gap: 5,
          paddingLeft: 16,
          background: 'linear-gradient(90deg,#152650 40%,transparent)',
        }}
      >
        <span style={{ fontSize: 12, color: '#c9d9ff' }}>当前天区</span>
        <strong style={{ fontSize: 20, letterSpacing: 2 }}>{regions[sector]}</strong>
      </div>
    </div>
  )
}
export default function StarTable() {
  const table = useRef<VirtualTableHandle>(null)
  const [sector, show] = useState(0)
  const rows = useMemo(
    () =>
      Array.from({ length: 30000 }, (_, index) => ({
        id: index + 1,
        region: regions[Math.floor(index / 1000) % regions.length],
        magnitude: ((index * 1423 + 157) % 923) / 100,
      })),
    [],
  )
  return (
    <Card style={stack}>
      <div style={row}>
        <Telescope aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>巡天星表</strong>
        <Badge tone="primary">30,000 条</Badge>
      </div>
      <NightSky sector={sector} />
      <Table
        mode="virtual"
        ref={table}
        aria-label="巡天记录"
        rows={rows}
        rowKey={(r) => r.id}
        columns={columns}
        rowHeight={40}
        height={242}
        onRangeChange={(_start, _end, first) => {
          if (first) show(regions.indexOf(first.region))
        }}
      />
      <div style={{ ...row, gap: 8 }}>
        <Button
          variant="secondary"
          style={{ flex: 1, paddingInline: 6 }}
          onClick={() => table.current?.scrollToIndex(0)}
        >
          <ChevronsUp size={15} aria-hidden />
          回到首行
        </Button>
        <Button style={{ flex: 1, paddingInline: 6 }} onClick={() => table.current?.scrollToKey(30000)}>
          <ChevronsDown size={15} aria-hidden />
          最后一颗
        </Button>
      </div>
      <span style={muted}>模拟观测数据。点击星等可按亮度排序，星等越小越亮。</span>
    </Card>
  )
}
