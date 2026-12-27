import { useState } from 'react'
import { Button, Card, JsonViewer } from '../../lib/Primitives.tsx'

const day = { surface: '#f8faff', ink: '#1a2945', action: { default: '#285dea', hover: '#1c49c5' } }
const night = { surface: '#18243c', ink: '#e3eaff', action: { default: '#81a3ff', hover: '#b0c6ff' } }

export default function ThemeJson() {
  const [dark, toggle] = useState(false)
  const [swatch, show] = useState(day.action.default)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <strong>主题色板</strong>
        <Button
          variant="secondary"
          onClick={() => {
            toggle(!dark)
            show((dark ? day : night).action.default)
          }}
        >
          {dark ? '切到亮色' : '切到夜间'}
        </Button>
      </div>
      <JsonViewer
        value={dark ? night : day}
        searchable={false}
        onSelect={(_, value) => {
          if (typeof value === 'string') show(value)
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
        <span
          style={{
            width: 52,
            height: 32,
            borderRadius: 6,
            background: swatch,
            border: '1px solid var(--yuani-border)',
          }}
        />
        <code role="status">{swatch}</code>
        <span style={{ color: 'var(--yuani-muted)' }}>点选颜色字段预览</span>
      </div>
    </Card>
  )
}
