import { useId, useRef, useState } from 'react'
import { AtSign, Plus, X, Mail } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const domains = ['example.com', 'example.org', 'example.net']
export default function MailComplete() {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [address, type] = useState('lin@')
  const [list, update] = useState<string[]>([])
  const term = address.trim().toLowerCase()
  const name = term.split('@')[0]
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(term)
  const duplicate = list.includes(term)
  const options =
    name && !/\s/.test(name)
      ? domains
          .map((d) => name + '@' + d)
          .map((value) => ({ value, disabled: list.includes(value), icon: <AtSign size={16} aria-hidden /> }))
      : []
  return (
    <Card style={stack}>
      <style>{`
 .complete-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;background:var(--yuani-primary-soft);color:var(--yuani-primary);padding:4px 5px 4px 10px;border-radius:8px;font-size:13px;overflow-wrap:anywhere}
 .complete-chip button{display:grid;place-items:center;width:24px;height:24px;color:inherit;background:none;border:0;cursor:pointer;border-radius:5px;flex:none}
 .complete-chip button:hover{background:var(--yuani-surface)}
 .complete-chip button:focus-visible{outline:2px solid currentColor;outline-offset:1px}
 @media(prefers-reduced-motion:no-preference){.complete-chip{animation:complete-chip-in .28s var(--yuani-ease-out)}@keyframes complete-chip-in{from{scale:.94;opacity:0;translate:0 4px}}}
 `}</style>
      <div style={row}>
        <Mail size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>收件名单</strong>
        <Badge role="status" tone="primary">
          {list.length} 位收件人
        </Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>收件邮箱</label>
        <Input
          mode="autocomplete"
          ref={field}
          id={id}
          inputMode="email"
          placeholder="输入邮箱前缀"
          options={options}
          value={address}
          onChange={type}
          emptyText={!name ? '请先输入邮箱前缀' : '可继续输入其他域名'}
        />
        <div style={muted}>
          {duplicate ? '这个邮箱已添加。' : '选择建议或输入完整地址。仅在本页演示，不会发送邮件。'}
        </div>
      </div>
      {list.length > 0 && (
        <div style={row}>
          {list.map((item) => (
            <span className="complete-chip" key={item}>
              {item}
              <button
                type="button"
                aria-label={'移除 ' + item}
                onClick={() => {
                  update(list.filter((v) => v !== item))
                  field.current?.focus()
                }}
              >
                <X size={14} aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
      <Button
        disabled={!valid || duplicate}
        onClick={() => {
          update([...list, term])
          type('')
        }}
      >
        <Plus size={16} aria-hidden />
        添加收件人
      </Button>
    </Card>
  )
}
