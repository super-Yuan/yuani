import { useId, useState } from 'react'
import { CheckCircle2, Circle, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { Card, Input } from '../../lib/Primitives.tsx'

export default function PasswordField() {
  const id = useId()
  const [text, edit] = useState('studio26')
  const [visible, reveal] = useState(false)
  const rules = [
    { name: '至少 8 个字符', ok: text.length >= 8 },
    { name: '含有数字', ok: /[0-9]/.test(text) },
    { name: '大小写字母', ok: /[a-z]/.test(text) && /[A-Z]/.test(text) },
    { name: '含有符号', ok: /[\p{P}\p{S}]/u.test(text) },
  ]
  const count = rules.filter((rule) => rule.ok).length
  const tone = count === 4 ? 'success' : count >= 2 ? 'warning' : 'danger'
  const Toggle = visible ? EyeOff : Eye

  return (
    <Card style={{ width: '100%', display: 'grid', gap: 20 }}>
      <style>{`
        .password-reveal { position: absolute; right: 4px; display: grid; place-items: center; padding: 6px;
          border: 0; background: none; color: var(--yuani-muted); border-radius: var(--yuani-radius-sm); cursor: pointer }
        .password-reveal:hover { color: var(--yuani-primary); background: var(--yuani-primary-soft) }
        .password-reveal:focus-visible { outline: 2px solid var(--yuani-primary) }
        @media (prefers-reduced-motion: no-preference) {
          .password-rule, .password-level { transition: color var(--yuani-duration-base), background-color var(--yuani-duration-base) }
          .password-rule[data-ok] svg { animation: password-pass var(--yuani-duration-base) var(--yuani-ease-out) }
          @keyframes password-pass { from { opacity: 0; scale: .65 } }
        }
      `}</style>
      <div className="yuani-field">
        <label htmlFor={id}>示例密码</label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <LockKeyhole
            size={16}
            aria-hidden
            style={{ position: 'absolute', left: 12, pointerEvents: 'none' }}
          />
          <Input
            id={id}
            type={visible ? 'text' : 'password'}
            autoComplete="new-password"
            spellCheck={false}
            value={text}
            onChange={(e) => edit(e.target.value)}
            aria-describedby={id + '-rules'}
            style={{ paddingInline: 36 }}
          />
          <button
            className="password-reveal"
            type="button"
            aria-label={visible ? '隐藏密码' : '显示密码'}
            onClick={() => reveal(!visible)}
          >
            <Toggle size={16} aria-hidden />
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        <div role="status" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
          <span>强度提示</span>
          <strong style={{ color: text ? 'var(--yuani-' + tone + '-text)' : 'var(--yuani-muted)' }}>
            {!text ? '待输入' : ['弱', '弱', '一般', '良好', '较强'][count]} · {count} / 4
          </strong>
        </div>
        <div aria-hidden style={{ display: 'flex', gap: 6 }}>
          {rules.map((rule, i) => (
            <span
              key={rule.name}
              className="password-level"
              style={{
                flex: 1,
                height: 5,
                borderRadius: 5,
                backgroundColor: i < count ? 'var(--yuani-' + tone + ')' : 'var(--yuani-border)',
              }}
            />
          ))}
        </div>
      </div>
      <div
        id={id + '-rules'}
        style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(116px, 1fr))' }}
      >
        {rules.map(({ name, ok }) => {
          const Icon = ok ? CheckCircle2 : Circle
          return (
            <div
              key={name}
              className="password-rule"
              data-ok={ok || undefined}
              style={{
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                fontSize: 13,
                color: ok ? 'var(--yuani-success-text)' : 'var(--yuani-muted)',
              }}
            >
              <Icon size={15} role="img" aria-label={ok ? '已满足' : '未满足'} />
              {name}
            </div>
          )
        })}
      </div>
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>仅使用测试内容，请勿输入真实密码。</span>
    </Card>
  )
}
