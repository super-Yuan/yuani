import { useId, useRef, useState } from 'react'
import { Check, Layers } from 'lucide-react'
import { Button, Card, Input } from '../../lib/Primitives.tsx'

export default function WorkspaceName() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [saved, save] = useState('产品体验组')
  const [name, edit] = useState(saved)
  const [touched, touch] = useState(false)
  const [done, finish] = useState(false)
  const trimmed = name.trim()
  const error = !trimmed ? '请输入空间名称' : trimmed.length < 2 ? '名称至少需要 2 个字符' : ''
  const invalid = touched && !!error
  const dirty = name !== saved

  return (
    <Card style={{ width: '100%' }}>
      <form
        noValidate
        style={{ display: 'grid', gap: 20 }}
        onSubmit={(event) => {
          event.preventDefault()
          touch(true)
          if (error) return input.current?.focus()
          edit(trimmed)
          save(trimmed)
          finish(true)
        }}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Layers
            aria-hidden
            size={21}
            style={{
              boxSizing: 'content-box',
              padding: 10,
              flex: 'none',
              borderRadius: 'var(--yuani-radius-md)',
              color: 'var(--yuani-primary)',
              background: 'var(--yuani-primary-soft)',
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>当前空间</div>
            <strong style={{ fontSize: 16, overflowWrap: 'anywhere' }}>{saved}</strong>
          </div>
        </div>
        <div className="yuani-field">
          <div className="yuani-field-heading">
            <label htmlFor={id}>空间名称</label>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)', fontVariantNumeric: 'tabular-nums' }}>
              {name.length} / 20
            </span>
          </div>
          <Input
            id={id}
            ref={input}
            required
            maxLength={20}
            value={name}
            aria-invalid={invalid}
            aria-describedby={id + '-hint'}
            onBlur={() => touch(true)}
            onChange={(e) => {
              edit(e.target.value)
              finish(false)
            }}
          />
          <span id={id + '-hint'}>
            {invalid ? (
              <span role="alert">{error}</span>
            ) : (
              <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--yuani-muted)' }}>
                2–20 个字符，自动去掉首尾空格。
              </span>
            )}
          </span>
        </div>
        <div
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', gap: 8, flexWrap: 'wrap' }}
        >
          <span
            role="status"
            style={{ color: 'var(--yuani-success-text)', marginRight: 'auto', fontSize: 13 }}
          >
            {done && (
              <>
                <Check aria-hidden size={16} style={{ verticalAlign: '-3px' }} /> 已保存
              </>
            )}
          </span>
          <Button
            variant="secondary"
            disabled={!dirty}
            onClick={() => {
              edit(saved)
              touch(false)
              input.current?.focus()
            }}
          >
            撤销
          </Button>
          <Button type="submit" disabled={!dirty}>
            保存名称
          </Button>
        </div>
      </form>
    </Card>
  )
}
