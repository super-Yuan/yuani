import { useState } from 'react'
import { Coffee, Bean, Timer, Thermometer, Droplets, Plus, Minus } from 'lucide-react'
import { Card, DragLayout, Button, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const tools = [
  { name: '研磨', value: '16 g', icon: Bean, fill: '#ffe3ca', ink: '#784425' },
  { name: '水温', value: '91 °C', icon: Thermometer, fill: '#fce2e6', ink: '#9c3754' },
  { name: '注水', value: '240 ml', icon: Droplets, fill: '#d6eaf9', ink: '#1c5187' },
  { name: '萃取', value: '2′ 30″', icon: Timer, fill: '#d7f1e6', ink: '#15604c' },
]
export default function KitchenLayout() {
  const [visible, arrange] = useState(tools.slice(0, 3))
  const [locked, lock] = useState(false)
  const extras = tools.filter((tool) => !visible.includes(tool))
  return (
    <Card style={stack}>
      <style>{`
      .cafe-dial{display:grid;place-items:center;gap:8px;min-height:96px;padding:12px 4px;border-radius:8px}
      @media(prefers-reduced-motion:no-preference){
        .cafe-dial{animation:cafe-open .36s var(--yuani-ease-out) backwards}
        .cafe-dial svg{transition:rotate .32s cubic-bezier(.16,.8,.24,1.24)}
        .cafe-dial:hover svg{rotate:-12deg}
        @keyframes cafe-open{from{opacity:0;translate:0 8px;scale:.92}}
      }
    `}</style>
      <div style={row}>
        <Coffee size={19} aria-hidden color="#784425" />
        <strong style={{ marginRight: 'auto' }}>手冲配方</strong>
        <label style={{ ...row, ...muted }}>
          锁定台面
          <Switch checked={locked} onChange={(e) => lock(e.currentTarget.checked)} />
        </label>
      </div>
      <DragLayout
        aria-label="咖啡操作台"
        items={visible}
        span={(item) => (visible.length % 2 === 1 && item === visible.at(-1) ? 2 : 1)}
        onChange={arrange}
        columns={2}
        minColumnWidth={98}
        rowKey={(item) => item.name}
        disabled={locked}
        empty="从下方选择工具放回台面"
        renderItem={({ name, value, icon: Icon, fill, ink }, i) => (
          <div style={{ ...stack, gap: 8 }}>
            <div className="cafe-dial" style={{ background: fill, color: ink }}>
              <Icon size={26} strokeWidth={1.7} aria-hidden />
              <strong style={{ fontSize: 18 }}>{value}</strong>
            </div>
            {locked ? (
              <span style={{ ...muted, textAlign: 'center' }}>第 {i + 1} 步</span>
            ) : (
              <Button
                variant="secondary"
                style={{ paddingInline: 4 }}
                aria-label={'收起' + name}
                onClick={() => arrange(visible.filter((item) => item.name !== name))}
              >
                <Minus size={14} aria-hidden />
                收起
              </Button>
            )}
          </div>
        )}
      />
      <div style={row}>
        <span style={muted} role="status">
          {locked
            ? visible.map((t) => t.name).join(' → ') || '台面已锁定'
            : extras.length
              ? '备用工具'
              : '已放入全部工具'}
        </span>
        {!locked &&
          extras.map((tool) => (
            <Button
              key={tool.name}
              variant="secondary"
              aria-label={'添加' + tool.name}
              onClick={() => arrange([...visible, tool])}
            >
              <Plus size={14} aria-hidden />
              {tool.name}
            </Button>
          ))}
      </div>
    </Card>
  )
}
