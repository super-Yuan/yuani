import { useState } from 'react'
import { FlaskRound, RotateCcw } from 'lucide-react'
import { Card, Button, PieChart, Slider } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const initial = [
  { label: '香柠檬', value: 16, color: '#e9973c' },
  { label: '橙花', value: 10, color: '#dd6684' },
  { label: '雪松', value: 8, color: '#258c80' },
  { label: '岩兰草', value: 6, color: '#7562b7' },
]
function Flacon({ amount, color }: { amount: number; color: string }) {
  const y = 74 - Math.min(44, amount * 0.5)
  return (
    <svg aria-hidden viewBox="0 0 82 88" width={76} style={{ maxWidth: '30%' }}>
      <ellipse cx="41" cy="80" rx="36" ry="4.5" fill="#b49375" opacity=".21" />
      <path fill="#a16635" d="M27 4H55V16H27Z" />
      <path fill="#c5925a" d="M31 4H47V16H31Z" />
      <path fill="#9b6634" d="M31 18H51V25H31Z" />
      <rect x="10" y="24" width="62" height="54" rx="13" fill="#fff9f2" stroke="#be9e80" strokeWidth="1.5" />
      <rect
        className="perfume-liquid"
        x="14"
        y={y}
        width="54"
        height={74 - y}
        rx="8"
        fill={color}
        opacity=".79"
      />
      <rect x="23" y="37" width="36" height="24" rx="1" fill="#fff8eb" stroke="#cfb899" />
      <circle cx="41" cy="46" r="3.8" fill="none" stroke="#8e643b" strokeWidth="1.3" />
      <path d="M35 49Q32 43 38 41M47 49Q50 43 44 41M31 55H51" fill="none" stroke="#926238" />
    </svg>
  )
}
export default function ScentPie() {
  const [notes, blend] = useState(initial)
  const [index, select] = useState(0)
  const current = notes[index],
    total = notes.reduce((sum, n) => sum + n.value, 0)
  return (
    <Card style={grid}>
      <style>{`@media(prefers-reduced-motion:no-preference){.perfume-liquid{transition:height .35s var(--yuani-ease-out),y .35s var(--yuani-ease-out),fill .4s}}`}</style>
      <div style={row}>
        <FlaskRound size={19} color="#985822" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>调香工作室</strong>
        <Button
          variant="secondary"
          onClick={() => {
            blend(initial)
            select(0)
          }}
        >
          <RotateCcw size={15} />
          重置
        </Button>
      </div>
      <PieChart
        data={notes}
        aria-label="配方比例"
        unit=" 滴"
        selected={index}
        onSelect={select}
        legend={false}
        innerRadius={0.64}
      />
      <div style={{ ...row, gap: 8, justifyContent: 'center' }} role="group" aria-label="调节香调">
        {notes.map((note, i) => (
          <Button
            key={note.label}
            variant="secondary"
            aria-pressed={index === i}
            style={{
              minWidth: 86,
              paddingInline: 10,
              borderColor: i === index ? note.color : 'var(--yuani-border)',
              backgroundColor: i === index ? note.color + '18' : undefined,
            }}
            onClick={() => select(i)}
          >
            <span aria-hidden style={{ width: 9, height: 9, background: note.color, borderRadius: 5 }} />
            {note.label}
          </Button>
        ))}
      </div>
      <div style={{ ...row, padding: 14, borderRadius: 12, background: '#fbf5ec', color: '#71472b' }}>
        <Flacon color={current.color} amount={total} />
        <div style={{ ...grid, flex: '1 1 124px', gap: 8 }}>
          <div style={row}>
            <strong style={{ marginRight: 'auto' }}>
              {current.label} · {current.value} 滴
            </strong>
            <span style={{ fontSize: 13 }} role="status">
              占 {((100 * current.value) / total).toFixed(1)}% · 共 {total} 滴
            </span>
          </div>
          <Slider
            min={1}
            max={30}
            value={current.value}
            aria-label={current.label + '用量'}
            onChange={(value) => blend(notes.map((note, i) => (i === index ? { ...note, value } : note)))}
          />
        </div>
      </div>
      <span style={muted}>点选扇区或香调，拖动滑块调整配方比例。</span>
    </Card>
  )
}
