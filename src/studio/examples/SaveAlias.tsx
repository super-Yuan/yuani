import { useState } from 'react'
import { AtSign } from 'lucide-react'
import { Card, InlineEdit, Switch, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

export default function SaveAlias() {
  const [alias, change] = useState('lin_studio')
  const [offline, toggle] = useState(false)
  async function reserve(next: string, signal: AbortSignal) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 850)
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer)
          resolve()
        },
        { once: true },
      )
    })
    if (signal.aborted) return
    if (offline) throw Error('模拟断网，请关闭断网开关后重试。')
    if (next === 'studio') throw Error('此别名已被使用，请换一个。')
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <AtSign size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>工作室别名</strong>
        <Badge tone="info">模拟保存</Badge>
      </div>
      <div style={row}>
        <span>模拟断网</span>
        <Switch
          aria-label="模拟断网"
          checked={offline}
          onChange={(e) => toggle(e.currentTarget.checked)}
        />
      </div>
      <InlineEdit
        value={alias}
        aria-label="工作室别名"
        required
        maxLength={24}
        save={reserve}
        onChange={change}
        validate={(text) =>
          /^[a-z][a-z0-9_]*$/.test(text) ? undefined : '以小写字母开头，仅限小写字母、数字和下划线。'
        }
      />
      <small style={{ color: 'var(--yuani-muted)' }}>
        输入 studio 试试重名校验，保存时按 Esc 可取消。
      </small>
      <div
        style={{
          background: 'var(--yuani-canvas)',
          padding: 14,
          borderRadius: 10,
          overflowWrap: 'anywhere',
        }}
        role="status"
      >
        公开主页 · @{alias}
      </div>
    </Card>
  )
}
