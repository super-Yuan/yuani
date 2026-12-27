import { useState } from 'react'
import { Backpack, ClipboardCheck, RotateCcw } from 'lucide-react'
import { Affix, Badge, Button, Card, Checkbox } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const groups = [
  ['衣物与防晒', ['遮阳帽', '防晒霜', '防风外套', '运动鞋']],
  ['饮食与补给', ['水壶', '坚果', '能量棒']],
  ['随身装备', ['充电宝', '头灯', '登山杖']],
] as const
const all = groups.flatMap(([, items]) => [...items])

export default function PackingAffix() {
  const [packed, pack] = useState<string[]>(['遮阳帽', '水壶'])
  const complete = packed.length === all.length
  return (
    <Card style={stack}>
      <div style={row}>
        <Backpack size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>行囊清单</strong>
        <Badge tone={complete ? 'success' : 'neutral'}>{complete ? '可以出发' : '周末徒步'}</Badge>
      </div>
      <div
        role="region"
        tabIndex={0}
        aria-label="打包清单"
        style={{
          maxHeight: 350,
          overflow: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--yuani-border) transparent',
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
          padding: 8,
          outlineColor: 'var(--yuani-primary)',
          scrollPaddingTop: 84,
        }}
      >
        <Affix offset={8} style={{ ...row, justifyContent: 'space-between', padding: 12, borderRadius: 10 }}>
          <div role="status" style={row}>
            <ClipboardCheck
              size={18}
              aria-hidden
              color={complete ? 'var(--yuani-success-text)' : 'var(--yuani-primary)'}
            />
            <strong>
              {packed.length} / {all.length}
            </strong>
          </div>
          <Button variant={complete ? 'secondary' : 'primary'} onClick={() => pack(complete ? [] : all)}>
            {complete && <RotateCcw size={14} aria-hidden />}
            {complete ? '重置清单' : '全部装好'}
          </Button>
        </Affix>
        {groups.map(([name, items]) => (
          <div role="group" aria-label={name} key={name} style={{ padding: '16px 12px 4px' }}>
            <div style={{ ...row, justifyContent: 'space-between', marginBottom: 8 }}>
              <strong>{name}</strong>
              <span style={muted}>
                {items.filter((item) => packed.includes(item)).length} / {items.length}
              </span>
            </div>
            {items.map((item) => {
              const checked = packed.includes(item)
              return (
                <label key={item} style={{ ...row, minHeight: 40, cursor: 'pointer', gap: 12 }}>
                  <Checkbox
                    checked={checked}
                    onChange={() => pack(checked ? packed.filter((v) => v !== item) : [...packed, item])}
                  />
                  <span
                    style={{
                      color: checked ? 'var(--yuani-muted)' : undefined,
                      textDecoration: checked ? 'line-through' : undefined,
                    }}
                  >
                    {item}
                  </span>
                </label>
              )
            })}
          </div>
        ))}
      </div>
      <span style={muted}>滚动时，清单统计栏与顶部保留 8 像素间距。</span>
    </Card>
  )
}
