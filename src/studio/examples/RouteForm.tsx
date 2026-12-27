import { useState } from 'react'
import { Bike, Clock3, MapPin } from 'lucide-react'
import { Form, FormField, Select, Card, Button, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const stops = [
  { label: '南门广场', x: 42, y: 98, km: 0 },
  { label: '荷塘', x: 148, y: 62, km: 1.8 },
  { label: '水杉林', x: 274, y: 90, km: 4.2 },
  { label: '白塔', x: 373, y: 38, km: 5.5 },
]
export default function RouteForm() {
  const [plan, show] = useState<{ from: number; to: number }>()
  const from = plan?.from ?? 0,
    to = plan?.to ?? 3
  const track = stops.slice(Math.min(from, to), Math.max(from, to) + 1)
  if (from > to) track.reverse()
  const length = Math.abs(stops[from].km - stops[to].km)
  const options = stops.map(({ label }, i) => (
    <option key={label} value={i}>
      {label}
    </option>
  ))
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
   .ride-path{animation:ride-trace .75s var(--yuani-ease-out)}
   .ride-details{animation:ride-appear .4s var(--yuani-ease-out)}
   @keyframes ride-trace {from{stroke-dashoffset:1}}
   @keyframes ride-appear{from{opacity:.2;translate:0 6px}}
 }`}</style>
      <div style={row}>
        <Bike aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>骑行计划</strong>
        <Badge tone="primary">环湖绿道</Badge>
      </div>
      <svg viewBox="0 0 420 142" width="100%" aria-hidden style={{ borderRadius: 12, background: '#e1f1dd' }}>
        <path
          d="M0 31L68 29L104 0H0ZM232 95Q210 60 235 33L256 0H198L190 67ZM322 142V96L379 59L420 105V142"
          fill="#bcdfbb"
        />
        <path
          d="M84 142Q75 119 137 104T215 123Q244 148 305 142T420 113V142ZM88 0Q140 58 171 23T240 0H420V6Q312 33 271 26T207 35Q123 75 57 0"
          fill="#9fdbf1"
        />
        <path
          d="M0 64L65 67L128 27M62 71L65 142M204 0L173 100M275 62L310 0M325 80L420 116"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
        />
        <path d="M0 112L42 98L148 62L274 90L373 38L420 14" fill="none" stroke="#fff" strokeWidth="16" />
        <polyline
          fill="none"
          points={stops.map((s) => s.x + ',' + s.y).join(' ')}
          stroke="#94b6b3"
          strokeWidth="5"
          strokeDasharray="6 5"
        />
        {plan && (
          <polyline
            className="ride-path"
            points={track.map((s) => s.x + ',' + s.y).join(' ')}
            fill="none"
            stroke="var(--yuani-primary)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
          />
        )}
        {stops.map(({ label, x, y }, i) => (
          <g key={label} transform={'translate(' + x + ' ' + y + ')'}>
            <circle
              fill="#fff"
              stroke={plan && track.includes(stops[i]) ? 'var(--yuani-primary)' : '#456966'}
              strokeWidth="4"
              r="8"
            />
            <text
              textAnchor="middle"
              y={i % 2 ? 30 : -17}
              fontSize="15"
              fill="#163d40"
              stroke="#f8fffa"
              strokeWidth="4"
              paintOrder="stroke"
              fontWeight="600"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
      {!plan ? (
        <Form
          aria-label="骑行计划"
          layout="horizontal"
          validate={(data) => ({
            to: data.get('from') === data.get('to') ? '终点不能与起点相同。' : undefined,
          })}
          onFinish={(data) => show({ from: Number(data.get('from')), to: Number(data.get('to')) })}
        >
          <FormField name="from" label="起点">
            <Select defaultValue="0">{options}</Select>
          </FormField>
          <FormField name="to" label="终点">
            <Select defaultValue="3">{options}</Select>
          </FormField>
          <div style={row}>
            <Button type="reset" variant="secondary">
              重置
            </Button>
            <Button type="submit" style={{ flex: '1 0 auto' }}>
              生成路线
            </Button>
          </div>
        </Form>
      ) : (
        <>
          <div className="ride-details" style={stack} role="status">
            <strong>{track.map((x) => x.label).join(' → ')}</strong>
            <div style={{ ...row, color: 'var(--yuani-muted)' }}>
              <MapPin size={16} aria-hidden />
              {Number(length.toFixed(1))} 公里
              <Clock3 size={16} aria-hidden />约 {Math.round(length * 5)} 分钟
            </div>
          </div>
          <Button variant="secondary" onClick={() => show(undefined)}>
            重新规划
          </Button>
        </>
      )}
    </Card>
  )
}
