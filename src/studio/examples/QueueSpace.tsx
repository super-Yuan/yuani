import { useState } from 'react'
import { Film, ArrowUp, RotateCcw } from 'lucide-react'
import { Card, Space, Button, Segmented, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const films = ['漫长的雨季', '跳岛来信', '灯塔以北']
const colors = ['#cbdcf8', '#ffd7ad', '#c7eede']
export default function QueueSpace() {
  const [queue, reorder] = useState(films),
    [mode, layout] = useState('列表')
  const grid = mode === '横排'
  return (
    <Card style={stack}>
      <div style={row}>
        <Film size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>观影队列</strong>
        <Segmented aria-label="排列方向" options={['列表', '横排']} value={mode} onChange={layout} />
      </div>
      <Space animated direction={grid ? 'horizontal' : 'vertical'} size="md" align="stretch">
        {queue.map((film, i) => {
          const j = films.indexOf(film)
          return (
            <div
              key={film}
              style={{
                display: 'flex',
                flexDirection: grid ? 'column' : 'row',
                alignItems: 'center',
                flexWrap: 'nowrap',
                flex: grid ? '1 1 82px' : undefined,
                padding: 12,
                gap: 10,
                borderRadius: 12,
                background: 'var(--yuani-canvas)',
              }}
            >
              <svg aria-hidden width={grid ? 62 : 44} viewBox="0 0 60 72" style={{ borderRadius: 5 }}>
                <rect width="60" height="72" fill={colors[j]} />
                <circle cx={17 + 12 * j} cy={20 + 7 * j} r={13 + 3 * j} fill="#fff9df" />
                <path d={'M0 52L' + (36 - j * 12) + ' 27L60 55V72H0'} fill="#305679" />
                <path d="M0 44L60 67V72H0" fill="#133653" />
              </svg>
              <strong
                style={{
                  flex: grid ? '1 0 auto' : '1 1 0',
                  minWidth: 0,
                  textAlign: grid ? 'center' : 'left',
                }}
              >
                {film}
              </strong>
              <Button
                aria-label={'置顶' + film}
                variant="secondary"
                disabled={!i}
                onClick={() => reorder([film, ...queue.filter((t) => t !== film)])}
              >
                <ArrowUp aria-hidden size={14} />
                {i ? '置顶' : '首选'}
              </Button>
            </div>
          )
        })}
      </Space>
      <Space justify="space-between">
        <Typography variant="caption" tone="muted" role="status">
          先看《{queue[0]}》
        </Typography>
        <Button variant="secondary" onClick={() => reorder(films)}>
          <RotateCcw size={15} aria-hidden />
          还原顺序
        </Button>
      </Space>
    </Card>
  )
}
