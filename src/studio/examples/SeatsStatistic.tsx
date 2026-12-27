import { useState } from 'react'
import { Drama, Minus, Plus, Undo2 } from 'lucide-react'
import { Button, Card, Segmented, Statistic } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const tiers = [
  { floor: '一层', sold: [1, 3, 4, 8, 9, 10, 13, 16, 17, 18, 20, 21, 23, 24] },
  { floor: '二层', sold: [1, 2, 6, 7, 9, 12, 13, 16, 18, 20, 23] },
]
export default function SeatsStatistic() {
  const [floor, choose] = useState('一层')
  const [reserved, setReserved] = useState([0, 0])
  const index = tiers.findIndex((item) => item.floor === floor)
  const seats = Array.from({ length: 24 }, (_, i) => i + 1)
  const open = seats.filter((n) => !tiers[index].sold.includes(n))
  const held = reserved[index]
  const free = open.length - held
  function reserve(count: number) {
    setReserved(reserved.map((value, i) => (i === index ? count : value)))
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .stage-seat{transition:fill .27s,stroke .27s,transform .4s var(--yuani-ease-out);transform-box:fill-box;transform-origin:center}
 .stage-seat[data-held]{transform:translateY(-1px) scale(1.08)}
 }`}</style>
      <div style={row}>
        <Drama aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>剧场余座</strong>
        <Segmented
          aria-label="选择楼层"
          options={tiers.map((item) => item.floor)}
          value={floor}
          onChange={choose}
        />
      </div>
      <svg
        role="img"
        aria-label={
          floor + '已售 ' + tiers[index].sold.length + ' 席，已留 ' + held + ' 席，余 ' + free + ' 席'
        }
        viewBox="0 0 256 124"
        width="100%"
        style={{ maxWidth: 324, justifySelf: 'center' }}
      >
        <path
          d="M29 7 Q128 44 227 7"
          fill="none"
          stroke="var(--yuani-control-border)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".6"
        />
        <text x="128" y="13" textAnchor="middle" fill="var(--yuani-muted)" fontSize="11">
          舞台
        </text>
        {seats.map((n) => {
          const col = (n - 1) % 8
          const available = open.indexOf(n)
          const taken = available < 0
          const selected = !taken && available < held
          return (
            <rect
              key={n}
              x={10 + 28 * col + (col >= 4 ? 22 : 0)}
              y={31 + Math.floor((n - 1) / 8) * 28 + (3.5 - Math.abs(3.5 - col)) * 3}
              rx={5}
              width={18}
              height={17}
              className="stage-seat"
              data-held={selected || undefined}
              stroke={taken ? 'var(--yuani-border)' : 'var(--yuani-primary)'}
              strokeWidth={1.3}
              fill={
                taken
                  ? 'var(--yuani-border)'
                  : selected
                    ? 'var(--yuani-primary)'
                    : 'var(--yuani-primary-soft)'
              }
            />
          )
        })}
      </svg>
      <div style={{ ...row, justifyContent: 'space-around', textAlign: 'center' }}>
        <Statistic title="可选" value={free} suffix="席" duration={350} />
        <Statistic
          title="已留"
          value={held}
          suffix="席"
          duration={350}
          valueStyle={{ color: 'var(--yuani-primary)' }}
        />
        <Statistic
          title="已售"
          value={tiers[index].sold.length}
          suffix="席"
          duration={350}
          valueStyle={{ color: 'var(--yuani-muted)' }}
        />
      </div>
      <div style={row}>
        <Button
          aria-label="减一席"
          disabled={!held}
          variant="secondary"
          onClick={() => reserve(held - 1)}
          style={{ padding: 10 }}
        >
          <Minus size={16} aria-hidden />
        </Button>
        <Button
          aria-label="加一席"
          disabled={!free}
          onClick={() => reserve(held + 1)}
          style={{ padding: 10 }}
        >
          <Plus size={16} aria-hidden />
        </Button>
        <Button
          disabled={!held}
          variant="secondary"
          onClick={() => reserve(0)}
          style={{ marginLeft: 'auto', paddingInline: 10 }}
        >
          <Undo2 size={15} aria-hidden />
          释放留位
        </Button>
      </div>
      <div style={muted}>优先从前排留位，切换楼层会保留选择。</div>
    </Card>
  )
}
