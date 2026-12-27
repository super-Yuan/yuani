import { useId, useRef, useState } from 'react'
import { AtSign, RotateCcw, Globe2 } from 'lucide-react'
import { Card, Input, Button, Avatar, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const first = 'qinglan'
const rules = '以小写字母开头，使用 3 至 16 位小写字母、数字或下划线。'
const pattern = /^[a-z][a-z0-9_]{2,15}$/

function Cover() {
  return (
    <svg aria-hidden viewBox="0 0 400 89" width="100%" style={{ display: 'block' }}>
      <path fill="#fbd5c7" d="M0 0H400V89H0Z" />
      <circle cx="268" cy="47" r="34" fill="#fff5ce" />
      <path fill="#ce92a1" d="M0 17Q31 12 86 38T158 43T220 58L340 42L400 25V89H0Z" />
      <path fill="#977a9e" d="M0 27Q63 34 128 54T251 62T400 39V89H0Z" />
      <path fill="#75678f" d="M0 59H400V89H0Z" />
      <path
        fill="none"
        stroke="#f3b9bc"
        strokeLinecap="round"
        strokeWidth="2.5"
        d="M210 60h103m-59 5h50m-83 4h65m-50 4h37m-16 5h50m-15 -7h15m-63 10h33m-16 5h33"
      />
      <path
        d="M108 17q6 0 10 6q4 -8 12 -7m2 15q4 0 7 4q2 -5 9 -5"
        stroke="#735776"
        fill="none"
        strokeWidth={2}
      />
    </svg>
  )
}
export default function HandleGroup() {
  const [draft, write] = useState(first)
  const [name, preview] = useState(first)
  const [checked, mark] = useState(false)
  const valid = pattern.test(draft)
  const failed = checked && !valid
  const note = useId()
  const field = useRef<HTMLInputElement>(null)
  function check() {
    mark(true)
    if (valid) preview(draft)
    else field.current?.focus()
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Globe2 aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>个人主页</strong>
        <Badge tone={checked && valid ? 'success' : 'neutral'}>
          {checked && valid ? '格式正确' : '本地预览'}
        </Badge>
      </div>
      <div style={{ background: 'var(--yuani-canvas)', borderRadius: 12, overflow: 'hidden' }}>
        <Cover />
        <div style={{ ...stack, gap: 6, padding: '0 16px 16px' }}>
          <Avatar
            name={name}
            size={54}
            style={{ marginTop: -24, boxShadow: '0 0 0 3px var(--yuani-canvas)' }}
          />
          <div role="status" style={{ ...stack, gap: 4, overflowWrap: 'anywhere' }}>
            <strong style={{ fontSize: 16 }}>@{name}</strong>
            <span style={muted}>https://example.com/@{name}</span>
          </div>
        </div>
      </div>
      <div style={{ ...stack, gap: 10 }}>
        <strong>公开短名</strong>
        <Input mode="group" aria-label="编辑主页短名" before={<AtSign size={16} aria-hidden />}>
          <Input
            ref={field}
            aria-label="公开短名"
            value={draft}
            aria-describedby={note}
            aria-invalid={failed}
            autoCapitalize="off"
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => {
              write(e.currentTarget.value)
              mark(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                check()
              }
            }}
          />
          <Button onClick={check}>检查格式</Button>
        </Input>
        <span
          id={note}
          role={failed ? 'alert' : undefined}
          style={{ ...muted, color: failed ? 'var(--yuani-danger-text)' : muted.color }}
        >
          {failed ? '短名格式不符。' : ''}
          {rules}
        </span>
      </div>
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 140px' }}>检查通过后更新预览。</span>
        <Button
          variant="secondary"
          onClick={() => {
            write(first)
            preview(first)
            mark(false)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          还原短名
        </Button>
      </div>
    </Card>
  )
}
