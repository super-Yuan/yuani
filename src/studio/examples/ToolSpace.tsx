import { useState } from 'react'
import { Bold, Italic, Underline, Type } from 'lucide-react'
import { Card, Typography, Space, Button, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function ToolSpace() {
  const [justify, align] = useState('左侧'),
    [active, toggle] = useState(['加粗'])
  return (
    <Card style={stack}>
      <div style={row}>
        <Type size={18} aria-hidden color="var(--yuani-primary)" />
        <strong>编辑工具栏</strong>
      </div>
      <Segmented
        block
        aria-label="工具位置"
        options={['左侧', '居中', '右侧']}
        value={justify}
        onChange={align}
      />
      <Space
        animated
        justify={justify === '左侧' ? 'start' : justify === '居中' ? 'center' : 'end'}
        style={{ background: 'var(--yuani-canvas)', borderRadius: 12, padding: 12 }}
      >
        {(
          [
            ['加粗', Bold],
            ['斜体', Italic],
            ['下划线', Underline],
          ] as const
        ).map(([name, Icon]) => (
          <Button
            key={name}
            variant={active.includes(name) ? 'primary' : 'secondary'}
            aria-pressed={active.includes(name)}
            aria-label={name}
            onClick={() =>
              toggle(active.includes(name) ? active.filter((x) => x !== name) : [...active, name])
            }
          >
            <Icon size={15} aria-hidden />
          </Button>
        ))}
      </Space>
      <Typography
        style={{
          fontSize: 20,
          lineHeight: 1.9,
          letterSpacing: '0.08em',
          fontStyle: active.includes('斜体') ? 'italic' : 'normal',
          textDecoration: active.includes('下划线') ? 'underline' : 'none',
          textUnderlineOffset: 5,
          textAlign: 'center',
          paddingBlock: 20,
        }}
        strong={active.includes('加粗')}
      >
        山路朝南，春风向北。
      </Typography>
      <Space justify="space-between">
        <Typography variant="caption" tone="muted">
          {active.join(' · ') || '常规'}
        </Typography>
        <Button variant="secondary" disabled={!active.length} onClick={() => toggle([])}>
          清除格式
        </Button>
      </Space>
    </Card>
  )
}
