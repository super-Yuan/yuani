import { useState } from 'react'
import { KeyRound, CircleCheck, CircleDashed, RotateCcw } from 'lucide-react'
import { Card, Badge, Input, Button, Progress } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function CreatePassword() {
  const [text, write] = useState('')
  const [done, finish] = useState(false)
  const rules = [
    { name: '至少 8 个字符', valid: text.length >= 8 },
    { name: '包含英文字母', valid: /[a-z]/i.test(text) },
    { name: '包含数字', valid: /\d/.test(text) },
  ]
  const passed = done ? 3 : rules.filter((r) => r.valid).length
  return (
    <Card style={stack}>
      <div style={row}>
        <KeyRound size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>口令检查</strong>
        <Badge tone={passed === 3 ? 'success' : 'primary'} role="status">
          {done ? '练习完成' : passed + ' / 3 项'}
        </Badge>
      </div>
      {!done && (
        <div className="yuani-field">
          练习口令
          <Input
            mode="password"
            aria-label="练习口令"
            placeholder="例如 Pine2026"
            autoComplete="off"
            value={text}
            onChange={(e) => write(e.currentTarget.value)}
          />
        </div>
      )}
      <div style={{ ...stack, background: 'var(--yuani-canvas)', borderRadius: 12, padding: 16, gap: 12 }}>
        <Progress
          value={passed}
          max={3}
          tone={passed === 3 ? 'success' : 'primary'}
          showLabel={false}
          aria-label="满足规则数"
        />
        {rules.map(({ name, valid }) => {
          const pass = valid || done
          const Icon = pass ? CircleCheck : CircleDashed
          return (
            <div
              key={name}
              style={{
                ...row,
                fontSize: 13,
                color: pass ? 'var(--yuani-success-text)' : 'var(--yuani-muted)',
              }}
            >
              <Icon size={16} aria-hidden />
              {name}
              <span style={{ marginLeft: 'auto' }}>{pass ? '通过' : '待完成'}</span>
            </div>
          )
        })}
      </div>
      <div style={muted}>
        {done ? '已清空练习口令，未保存任何内容。' : '仅本地演示格式检查，请勿使用真实密码。'}
      </div>
      {done ? (
        <Button variant="secondary" onClick={() => finish(false)}>
          <RotateCcw size={16} aria-hidden />
          再练一次
        </Button>
      ) : (
        <Button
          disabled={passed !== 3}
          onClick={() => {
            write('')
            finish(true)
          }}
        >
          完成练习
        </Button>
      )}
    </Card>
  )
}
