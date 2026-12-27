import { useState } from 'react'
import { Users, RotateCcw, Crown } from 'lucide-react'
import { Card, Button, Flex, FlexItem, Typography, Segmented, Avatar } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const names = ['陈雨', '周宁', '林舟', '乔安', '池青', '田野', '李心']
const tones = ['primary', 'warning', 'info', 'success'] as const
export default function TeamFlex() {
  const [align, arrange] = useState('靠左')
  const [captain, pick] = useState(0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Users aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>分组名单</strong>
        <Typography tone="muted" variant="caption">
          徒步 A 组 · 7 人
        </Typography>
      </div>
      <Segmented
        block
        options={['靠左', '居中', '靠右']}
        value={align}
        onChange={arrange}
        aria-label="名单对齐"
      />
      <Flex
        animated
        wrap
        gap="12px 8px"
        justify={align === '居中' ? 'center' : align === '靠右' ? 'flex-end' : 'flex-start'}
        style={{ padding: 14, background: 'var(--yuani-canvas)', borderRadius: 12 }}
      >
        {names.map((name, i) => {
          const leader = captain === i
          return (
            <FlexItem key={name} order={leader ? -1 : 0}>
              <Button
                aria-label={leader ? name + '是领队' : '设' + name + '为领队'}
                aria-pressed={leader}
                variant={leader ? 'primary' : 'secondary'}
                style={{ borderRadius: 24, padding: '5px 10px 5px 5px', gap: 6 }}
                onClick={() => pick(i)}
              >
                <Avatar aria-hidden name={name} size={27} tone={tones[i % tones.length]} />
                {name}
                {leader && <Crown size={16} aria-hidden />}
              </Button>
            </FlexItem>
          )
        })}
      </Flex>
      <Typography tone="muted" variant="caption">
        点选成员担任领队，领队会排到队首。
      </Typography>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong role="status">领队 · {names[captain]}</strong>
        <Button
          variant="secondary"
          disabled={captain === 0 && align === '靠左'}
          onClick={() => {
            pick(0)
            arrange('靠左')
          }}
        >
          <RotateCcw aria-hidden size={14} />
          重置名单
        </Button>
      </div>
    </Card>
  )
}
