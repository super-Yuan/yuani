import { useId, useState } from 'react'
import { Route, RotateCcw, MapPin } from 'lucide-react'
import { Card, Input, Select, Button, Statistic, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const factor = 1.609344
const loop = 25

function RiverTrail({ km }: { km: number }) {
  const amount = Math.min(1, km / loop)
  const trail = 'M26 76C76 97 88 15 146 34S211 110 266 72S311 13 374 35'
  return (
    <svg aria-hidden viewBox="0 0 400 112" width="100%" style={{ display: 'block', borderRadius: 12 }}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.river-trail-line{transition:stroke-dashoffset var(--yuani-duration-slow) var(--yuani-ease-out)}}'
        }
      </style>
      <path d="M0 0H400V112H0Z" fill="#e5f0dc" />
      <path d="M0 21L58 0H118L0 64ZM212 0H254L173 112H120ZM324 112L400 88V112Z" fill="#cde8c8" />
      <path d="M211 -20Q226 21 206 39C170 75 257 62 221 126" stroke="#9cd5e9" strokeWidth="29" fill="none" />
      <path d="M211 -20Q226 21 206 39C170 75 257 62 221 126" stroke="#bfe6ef" strokeWidth="3" fill="none" />
      {[30, 51, 278, 303, 352, 376].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' ' + [17, 23, 10, 76, 60, 68][i] + ')'}>
          <path d="M0 5v19" stroke="#8a9565" strokeWidth={3} />
          <path d="M0 0L-9 18H9Z" fill="#6fa783" />
          <path d="M0 0V18H9Z" fill="#529371" />
        </g>
      ))}
      <g fill="none" strokeLinecap="round">
        <path d={trail} stroke="white" strokeWidth={12} />
        <path d={trail} stroke="#93b4ad" strokeWidth={4} strokeDasharray="1 8" />
        <path
          className="river-trail-line"
          d={trail}
          stroke="var(--yuani-primary)"
          strokeWidth={6}
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - amount}
        />
      </g>
      <circle cx="26" cy="76" r={8} fill="var(--yuani-primary)" stroke="white" strokeWidth="3" />
      <circle
        cx="374"
        cy="35"
        r={8}
        fill={amount === 1 ? 'var(--yuani-primary)' : '#327c57'}
        stroke="white"
        strokeWidth="3"
      />
    </svg>
  )
}
export default function DistanceGroup() {
  const [text, change] = useState('12.5')
  const [unit, choose] = useState('km')
  const metric = unit === 'km'
  const valid = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) && Number(text) <= 99999
  const value = valid ? Number(text) : 0
  const km = metric ? value : value * factor
  const other = metric ? value / factor : km
  const note = useId()
  return (
    <Card style={stack}>
      <div style={row}>
        <Route aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>里程换算</strong>
        <Badge tone="success">沿河步道</Badge>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <RiverTrail km={km} />
        <div style={{ ...muted, ...row, justifyContent: 'space-between' }}>
          <span>西岸码头</span>
          <span>{loop} 公里 · 东湖</span>
        </div>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <Input mode="group" aria-label="步道里程" before={<MapPin size={16} aria-hidden />}>
          <Input
            inputMode="decimal"
            value={text}
            aria-label="里程"
            aria-invalid={!valid}
            aria-describedby={valid ? undefined : note}
            onChange={(e) => change(e.currentTarget.value)}
          />
          <Select aria-label="距离单位" value={unit} onChange={(e) => choose(e.currentTarget.value)}>
            <option value="km">公里</option>
            <option value="mi">英里</option>
          </Select>
        </Input>
        {!valid && (
          <span id={note} role="alert" style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
            请输入 0 到 99999 之间的里程
          </span>
        )}
      </div>
      <div
        style={{
          ...row,
          background: 'var(--yuani-primary-soft)',
          padding: 14,
          borderRadius: 10,
          justifyContent: 'space-between',
        }}
      >
        {valid ? (
          <Statistic
            title="换算结果"
            value={other}
            suffix={metric ? '英里' : '公里'}
            precision={3}
            valueStyle={{ color: 'var(--yuani-primary)', fontSize: 24 }}
          />
        ) : (
          <span style={muted}>等待输入有效里程</span>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            change('12.5')
            choose('km')
          }}
        >
          <RotateCcw size={15} aria-hidden />
          重置里程
        </Button>
      </div>
      <div style={muted}>1 英里等于 1.609344 公里，地图最多显示全程 25 公里。</div>
    </Card>
  )
}
