import { useState } from 'react'
import { ShoppingBasket } from 'lucide-react'
import { Button, Card, Segmented, Statistic } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const orchard = [
  {
    name: '苹果',
    grams: 180,
    skin: '#e6535d',
    tone: 'var(--yuani-danger-soft)',
    shape: 'M28 17C16 9 5 20 10 35S24 52 28 49Q41 53 46 35C51 18 39 9 28 17Z',
  },
  {
    name: '梨子',
    grams: 230,
    skin: '#b0bf46',
    tone: 'var(--yuani-success-soft)',
    shape: 'M28 12C17 12 22 20 14 28C0 44 22 54 28 51C46 53 53 40 42 28C34 20 39 12 28 12Z',
  },
  {
    name: '橙子',
    grams: 150,
    skin: '#f79830',
    tone: 'var(--yuani-warning-soft)',
    shape: 'M28 13a19 19 0 1 1 0 38a19 19 0 1 1 0-38Z',
  },
]
export default function HarvestStatistic() {
  const [counts, setCounts] = useState([0, 0, 0])
  const [unit, choose] = useState('千克')
  const grams = orchard.reduce((sum, fruit, index) => sum + fruit.grams * counts[index], 0)
  const kilos = unit === '千克'
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .harvest-fruit svg{transition:transform .35s var(--yuani-ease-out)}
 .harvest-fruit:is(:hover,:focus-visible) svg{transform:translateY(-3px) rotate(8deg)}
 .harvest-fruit .harvest-count{animation:harvest-pop .38s cubic-bezier(.15,.96,.3,1.35)}
 @keyframes harvest-pop{from{transform:translateY(5px) scale(.85);opacity:.2}}
 }`}</style>
      <div style={row}>
        <ShoppingBasket size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>果园采收</strong>
        <Segmented aria-label="重量单位" value={unit} onChange={choose} options={['千克', '克']} />
      </div>
      <Statistic
        key={unit}
        value={kilos ? grams / 1000 : grams}
        title="果篮净重"
        precision={kilos ? 3 : 0}
        suffix={unit}
        duration={430}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 10 }}>
        {orchard.map(({ name, skin, tone, shape, grams }, index) => (
          <Button
            key={name}
            className="harvest-fruit"
            variant="secondary"
            aria-label={'采摘' + name}
            style={{
              display: 'grid',
              padding: '12px 2px',
              height: 'auto',
              minWidth: 0,
              background: tone,
              borderColor: 'transparent',
              color: 'var(--yuani-text)',
              justifyItems: 'center',
              gap: 5,
            }}
            onClick={() => setCounts(counts.map((value, i) => (i === index ? value + 1 : value)))}
          >
            <svg width="48" height="48" viewBox="0 0 56 56" aria-hidden>
              <path d={shape} fill={skin} />
              <path
                d="M28 16 Q29 8 24 5"
                fill="none"
                stroke="#784937"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path d="M28 13 Q30 1 44 5 Q39 16 28 13Z" fill="#337f50" />
              <path
                d="M16 35 Q15 30 19 27"
                fill="none"
                stroke="#fff"
                strokeLinecap="round"
                strokeWidth="4"
                opacity=".52"
              />
            </svg>
            <span>{name}</span>
            <span style={{ ...muted, fontSize: 12 }}>{grams} 克</span>
            <span
              key={counts[index]}
              className="harvest-count"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              × {counts[index]}
            </span>
          </Button>
        ))}
      </div>
      <div style={{ ...row, ...muted, justifyContent: 'space-between' }}>
        <span>点水果放入果篮</span>
        <Button variant="secondary" onClick={() => setCounts([0, 0, 0])} disabled={!grams}>
          重置采收
        </Button>
      </div>
    </Card>
  )
}
