import { useState } from 'react'
import { Clock3, Minus, Plus, RotateCcw } from 'lucide-react'
import { Card, Button, Flex, FlexItem, Typography, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const defaults = [20, 15, 10]
const labels = ['阅读', '练琴', '散步']
const colors = ['var(--yuani-primary)', 'var(--yuani-success)', 'var(--yuani-chart-3)']
export default function PlanFlex() {
  const [minutes, plan] = useState(defaults)
  const free = 60 - minutes.reduce((sum, n) => sum + n, 0)
  function change(index: number, delta: number) {
    plan(minutes.map((n, i) => (i === index ? n + delta : n)))
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Clock3 size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>时间分配</strong>
        <Badge tone={free ? 'primary' : 'success'} role="status">
          {free ? '剩余 ' + free + ' 分钟' : '已排满'}
        </Badge>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Typography tone="muted" variant="caption">
            19:00
          </Typography>
          <Typography tone="muted" variant="caption">
            20:00
          </Typography>
        </div>
        <Flex
          animated
          aria-hidden
          style={{ height: 32, borderRadius: 8, overflow: 'hidden', background: 'var(--yuani-border)' }}
        >
          {[...minutes, free].map((amount, i) => (
            <FlexItem
              key={i}
              grow={amount}
              basis={0}
              style={{ background: colors[i] ?? 'var(--yuani-border)' }}
            />
          ))}
        </Flex>
      </div>
      {labels.map((name, i) => (
        <Flex key={name} gap={6} align="center" wrap>
          <FlexItem grow={1}>
            <span
              style={{
                display: 'inline-block',
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: colors[i],
                marginRight: 8,
              }}
            />
            {name}
          </FlexItem>
          <Button
            variant="secondary"
            aria-label={'减少' + name + '时间'}
            disabled={!minutes[i]}
            style={{ width: 34, paddingInline: 0 }}
            onClick={() => change(i, -5)}
          >
            <Minus aria-hidden size={15} />
          </Button>
          <span style={{ minWidth: 52, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            {minutes[i]} 分钟
          </span>
          <Button
            variant="secondary"
            aria-label={'增加' + name + '时间'}
            disabled={!free}
            style={{ width: 34, paddingInline: 0 }}
            onClick={() => change(i, 5)}
          >
            <Plus aria-hidden size={15} />
          </Button>
        </Flex>
      ))}
      <Flex gap={12} align="center" wrap justify="space-between">
        <Typography tone="muted" variant="caption">
          每次调整 5 分钟
        </Typography>
        <Button
          variant="secondary"
          disabled={minutes.every((n, i) => n === defaults[i])}
          onClick={() => plan(defaults)}
        >
          <RotateCcw size={14} aria-hidden />
          还原分配
        </Button>
      </Flex>
    </Card>
  )
}
