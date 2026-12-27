import { useState } from 'react'
import { Bold, Italic, Underline, PenLine } from 'lucide-react'
import { Card, Button, Input, Icon } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const styles = [
  ['粗体', Bold],
  ['斜体', Italic],
  ['下划线', Underline],
] as const
export default function TypeGroup() {
  const [text, edit] = useState('树影落在慢慢走的路上'),
    [active, toggle] = useState([0])
  return (
    <Card style={stack}>
      <div style={row}>
        <PenLine size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>题签排印</strong>
        <Button variant="secondary" disabled={!active.length} onClick={() => toggle([])}>
          <Icon name="refresh-cw" size={14} />
          清除格式
        </Button>
      </div>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          borderRadius: 12,
          padding: 22,
          background: '#f9efd9',
          color: '#483a27',
          minHeight: 132,
          textAlign: 'center',
        }}
      >
        <div style={{ width: 32, height: 3, background: '#ad542a' }} />
        <div
          style={{
            font: '23px/1.8 Georgia,SimSun,serif',
            overflowWrap: 'anywhere',
            letterSpacing: 2,
            fontWeight: active.includes(0) ? 750 : 400,
            fontStyle: active.includes(1) ? 'italic' : 'normal',
            textDecoration: active.includes(2) ? 'underline' : 'none',
            textUnderlineOffset: 6,
          }}
        >
          {text || '无题'}
        </div>
        <small style={{ letterSpacing: 3 }}>散步札记　·　05</small>
      </div>
      <Input
        aria-label="题签文字"
        maxLength={30}
        value={text}
        onChange={(e) => edit(e.currentTarget.value)}
      />
      <Button mode="group" block aria-label="文字格式">
        {styles.map(([label, Glyph], i) => (
          <Button
            key={label}
            style={{ paddingInline: 6, gap: 4, fontSize: 13 }}
            variant="secondary"
            aria-pressed={active.includes(i)}
            onClick={() => toggle(active.includes(i) ? active.filter((n) => n !== i) : [...active, i])}
          >
            <Icon name={Glyph} size={14} />
            {label}
          </Button>
        ))}
      </Button>
    </Card>
  )
}
