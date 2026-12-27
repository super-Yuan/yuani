import { useState, useRef, useEffect } from 'react'
import { PanelsTopLeft, ArrowLeftRight } from 'lucide-react'
import { Card, Grid, GridItem, Space, Button, Typography, Slider } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function ViewportGrid() {
  const [width, resize] = useState(380)
  const box = useRef<HTMLDivElement>(null)
  const [actual, measure] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => measure(Math.floor(entry.contentRect.width)))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <Card style={stack}>
      <div style={row}>
        <PanelsTopLeft aria-hidden size={17} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>容器实验室</strong>
        <span role="status">
          {actual}px · {actual >= 320 ? '双列' : '单列'}
        </span>
      </div>
      <div ref={box} style={{ maxWidth: '100%', width, justifySelf: 'center', position: 'relative' }}>
        <Grid animated columns={{ base: 1, sm: 2 }} gap={8}>
          <GridItem
            span={2}
            style={{ background: 'var(--yuani-primary)', color: 'white', padding: 12, borderRadius: 8 }}
          >
            城市漫游指南
          </GridItem>
          {['老街地图', '建筑图鉴', '散步路线', '本周活动'].map((name, i) => (
            <GridItem
              key={name}
              style={{
                background: ['#dceaff', '#ffeac9', '#d8f6ed', '#e8e6ff'][i],
                color: '#233451',
                borderRadius: 8,
                padding: '16px 12px',
              }}
            >
              {name}
            </GridItem>
          ))}
        </Grid>
      </div>
      <Space justify="space-between">
        <strong>目标宽度 {width}px</strong>
        <Button variant="secondary" onClick={() => resize(width >= 320 ? 248 : 400)}>
          <ArrowLeftRight aria-hidden size={16} />
          {width >= 320 ? '收窄' : '加宽'}
        </Button>
      </Space>
      <Slider aria-label="目标宽度" min={200} max={416} step={4} value={width} onChange={resize} />
      <Typography variant="caption" tone="muted">
        实际宽度达到 320px 后分为两列，标题始终铺满。预览宽度受外层容器限制。
      </Typography>
    </Card>
  )
}
