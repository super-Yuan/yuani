import { useId, useState } from 'react'
import { Check, ShieldCheck, RotateCcw } from 'lucide-react'
import { Card, Badge, Button, Input } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function ConfirmPassword() {
  const [original, first] = useState('')
  const [confirm, second] = useState('')
  const [completed, set] = useState(false)
  const mismatch = !!original && !!confirm && original !== confirm
  const ready = !!original && original === confirm
  const id = useId()
  function submit() {
    if (ready) {
      first('')
      second('')
      set(true)
    }
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <ShieldCheck size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>二次确认</strong>
        <Badge tone={completed ? 'success' : 'neutral'}>{completed ? '已完成' : '模拟修改'}</Badge>
      </div>
      {completed ? (
        <div style={stack}>
          <div
            style={{
              ...row,
              padding: 16,
              background: 'var(--yuani-success-soft)',
              color: 'var(--yuani-success-text)',
              borderRadius: 12,
            }}
            role="status"
          >
            <Check size={18} aria-hidden />
            两次输入一致，内容已清空。
          </div>
          <Button variant="secondary" onClick={() => set(false)}>
            <RotateCcw size={16} aria-hidden />
            重新练习
          </Button>
        </div>
      ) : (
        <>
          <div style={muted}>本地演示，请勿输入真实密码。试试 Lake24。</div>
          <div className="yuani-field">
            首次输入
            <Input
              mode="password"
              autoComplete="off"
              aria-label="首次输入"
              placeholder="输入示例密码"
              value={original}
              onChange={(e) => first(e.currentTarget.value)}
            />
          </div>
          <div className="yuani-field">
            再次输入
            <Input
              mode="password"
              autoComplete="off"
              aria-label="再次输入"
              aria-invalid={mismatch}
              aria-describedby={id}
              placeholder="再次输入相同内容"
              value={confirm}
              onChange={(e) => second(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit()
              }}
            />
          </div>
          <div
            role="status"
            id={id}
            style={{
              ...muted,
              color: mismatch
                ? 'var(--yuani-danger-text)'
                : ready
                  ? 'var(--yuani-success-text)'
                  : muted.color,
            }}
          >
            {mismatch
              ? '两次输入不同，请重新核对。'
              : ready
                ? '两次输入一致'
                : '请在两处填写相同的示例密码。'}
          </div>
          <Button onClick={submit} disabled={!ready}>
            确认修改
          </Button>
        </>
      )}
    </Card>
  )
}
