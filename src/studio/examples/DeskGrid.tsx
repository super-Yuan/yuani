import { useState } from 'react'
import { ChartNoAxesCombined, Maximize2 } from 'lucide-react'
import { Card, Grid, GridItem, Button, Space, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const panels = [
  { title: '阅读', data: [21, 13, 34, 12, 36, 19, 26], color: 'var(--yuani-primary)' },
  { title: '练琴', data: [12, 22, 14, 7, 10, 16, 18], color: 'var(--yuani-success-text)' },
  { title: '绘画', data: [18, 7, 14, 19, 30, 5, 24], color: 'var(--yuani-warning-text)' },
]
export default function DeskGrid() {
  const [focus, pick] = useState(0),
    [day, choose] = useState(6)
  const order = [focus, ...[0, 1, 2].filter((n) => n !== focus)]
  return (
    <Card style={stack}>
      <div style={row}>
        <ChartNoAxesCombined size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>专注面板</strong>
        <Typography variant="caption" tone="muted">
          本周 · 周{'一二三四五六日'[day]}
        </Typography>
      </div>
      <Grid columns={2} animated gap={12}>
        {order.map((index, i) => {
          const panel = panels[index]
          return (
            <GridItem
              key={panel.title}
              span={i ? 1 : 2}
              style={{ ...stack, padding: 12, borderRadius: 12, background: 'var(--yuani-canvas)' }}
            >
              <Space justify="space-between" size="xs" style={{ fontSize: 13 }}>
                <strong>{panel.title}</strong>
                <span style={{ color: panel.color, fontWeight: 680 }}>{panel.data[day]} 分钟</span>
              </Space>
              <div style={{ display: 'flex', alignItems: 'end', height: i ? 44 : 82, gap: i ? 4 : 8 }}>
                {panel.data.map((n, j) => (
                  <span
                    key={j}
                    style={{
                      flex: 1,
                      background: panel.color,
                      opacity: j === day ? 1 : 0.3,
                      height: (n / 36) * 100 + '%',
                      borderRadius: 4,
                    }}
                  />
                ))}
              </div>
              {i ? (
                <Button
                  aria-label={'突出显示' + panel.title}
                  style={{ paddingInline: 6 }}
                  variant="secondary"
                  onClick={() => pick(index)}
                >
                  <Maximize2 aria-hidden size={14} />
                  放大
                </Button>
              ) : (
                <Grid columns={7} gap={2}>
                  {[...'一二三四五六日'].map((d, j) => (
                    <Button
                      key={j}
                      aria-label={'周' + d}
                      aria-pressed={day === j}
                      style={{ padding: 0, height: 30, minHeight: 0 }}
                      variant={day === j ? 'primary' : 'secondary'}
                      onClick={() => choose(j)}
                    >
                      {d}
                    </Button>
                  ))}
                </Grid>
              )}
            </GridItem>
          )
        })}
      </Grid>
      <Typography variant="caption" role="status" tone="muted">
        本日共专注 {panels.reduce((total, item) => total + item.data[day], 0)} 分钟，当前展开
        {panels[focus].title}。
      </Typography>
    </Card>
  )
}
