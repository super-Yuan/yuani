import { useState } from 'react'
import { Split, RotateCcw } from 'lucide-react'
import { Card, Divider, Slider, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function CompareDivider() {
  const [position, move] = useState(48)
  return (
    <Card style={stack}>
      <div style={row}>
        <Split size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>晨昏对照</strong>
        <Button variant="secondary" onClick={() => move(48)}>
          <RotateCcw size={14} aria-hidden />
          复位
        </Button>
      </div>
      <div
        role="img"
        aria-label="山谷日出和星空的分割画面"
        style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', aspectRatio: '2' }}
      >
        {[false, true].map((night) => (
          <svg
            aria-hidden
            key={String(night)}
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: night ? 'inset(0 0 0 ' + position + '%)' : undefined,
            }}
            viewBox="0 0 420 210"
            width="100%"
          >
            <rect width="420" height="210" fill={night ? '#272663' : '#ffd798'} />
            <circle cx={night ? 310 : 100} cy="65" r={night ? 29 : 44} fill={night ? '#fff9d8' : '#ff894e'} />
            {night && (
              <>
                <circle cx="298" cy="54" r="27" fill="#272663" />
                {Array.from({ length: 25 }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 89) % 420}
                    cy={12 + ((i * 43) % 80)}
                    r={i % 3 === 1 ? 1.6 : 1}
                    fill="white"
                  />
                ))}
              </>
            )}
            <path d="M0 80L83 114L162 66L299 130L379 88L420 116V210H0" fill={night ? '#5450a0' : '#e58d66'} />
            <path d="M0 142L73 82L222 155L333 98L420 130V210H0" fill={night ? '#403c83' : '#af5361'} />
            <path
              d="M0 117L92 139L141 116L222 163L376 118L420 96V210H0"
              fill={night ? '#191b48' : '#623a4e'}
            />
            <path
              d="M203 158Q248 165 201 178T236 210H284Q182 184 228 178T203 158Z"
              fill={night ? '#9391f2' : '#f5ae7b'}
            />
          </svg>
        ))}
        <Divider
          orientation="vertical"
          style={{
            borderColor: '#fff',
            height: '100%',
            position: 'absolute',
            left: position + '%',
            top: 0,
            boxShadow: '0 0 0 1px #fff7',
          }}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span>日出 {position}%</span>
        <Divider orientation="vertical" />
        <span>星夜 {100 - position}%</span>
      </div>
      <Slider aria-label="画面分割位置" value={position} onChange={move} min={5} max={95} />
      <Button onClick={() => move(100 - position)}>交换画面占比</Button>
    </Card>
  )
}
