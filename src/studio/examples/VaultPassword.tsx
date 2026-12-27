import { useState } from 'react'
import { BookLock, LockKeyhole, UnlockKeyhole } from 'lucide-react'
import { Card, Badge, Input, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function VaultPassword() {
  const [open, set] = useState(false)
  const [password, type] = useState('')
  const [invalid, warn] = useState(false)
  function unlock() {
    if (!password) return
    if (password !== 'Cloud12') {
      warn(true)
      return
    }
    type('')
    set(true)
  }
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
  .vault-password-entry{animation:vault-password-unfold .38s var(--yuani-ease-out)}
  @keyframes vault-password-unfold{from{opacity:0;translate:0 6px}}
  .vault-password-light{transition:fill .62s var(--yuani-ease-out)}
 }
 `}</style>
      <div style={row}>
        <BookLock size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>山居手记</strong>
        <Badge tone={open ? 'success' : 'neutral'}>{open ? '已解锁' : '已锁定'}</Badge>
      </div>
      <svg viewBox="0 0 420 122" aria-hidden width="100%" style={{ borderRadius: 12 }}>
        <rect width="420" height="122" fill="#19376a" />
        <circle cx="78" cy="42" r="33" fill="#ffc76c" opacity=".16" />
        <circle cx="78" cy="42" r="22" fill="#ffefc9" />
        {Array.from({ length: 54 }, (_, i) => (
          <circle
            key={i}
            fill="#fff5c7"
            cx={(i * 79) % 418}
            cy={4 + ((i * i * 12) % 59)}
            r={i % 3 ? 0.65 : 1}
            opacity=".8"
          />
        ))}
        <path d="m0 86 42-30 40 12 62-41 47 34 30-13 28 21 56-25 35 16 45-38 35 20v80H0Z" fill="#4066ad" />
        <path d="m105 52 39-25 31 23-35-12 5 9-14-5ZM351 51l34-29 35 20-32-9-8 8 1-8Z" fill="#99bce9" />
        <path d="M0 78Q87 56 174 84T420 62V122H0Z" fill="#90add7" />
        <path d="M0 111Q152 63 420 100V122H0Z" fill="#d2e4f8" />
        <g fill="#0f2453">
          {[25, 48, 12, 183, 207, 346, 369, 408, 388].map((x, i) => (
            <path
              key={x}
              d="M0 -65 -12 -30 -6 -33 -21 -5 -9 -8 -18 2H18L9 -8 21 -5 6 -33 12 -30Z"
              transform={
                'translate(' + x + ' ' + (92 + (i % 3) * 7) + ') scale(' + (0.65 + (i % 4) * 0.17) + ')'
              }
            />
          ))}
        </g>
        <path d="M243 66h70v32h-70Z" fill="#2a366b" />
        <path d="m234 69 43-31 46 31Z" fill="#f7cc95" />
        <path d="M242 68h71l-36-24Z" fill="#c56855" />
        <path
          d="M251 75h12v13h-12Zm42 0h12v13h-12Zm-21 0h12v23h-12Z"
          fill={open ? '#ffdf7e' : '#122557'}
          className="vault-password-light"
        />
        <path d="M278 98Q244 101 230 122h85Q310 101 278 98Z" opacity={open ? 0.65 : 0} fill="#ffdf7e" />
      </svg>
      {open ? (
        <div className="vault-password-entry" style={stack}>
          <strong>冬至 · 初雪</strong>
          <div style={{ ...muted, lineHeight: 1.9 }}>
            木屋亮起第一盏灯的时候，屋檐的雪正好落到我的围巾上。
          </div>
          <Button variant="secondary" onClick={() => set(false)}>
            <LockKeyhole size={16} aria-hidden />
            锁定手记
          </Button>
        </div>
      ) : (
        <>
          <div className="yuani-field">
            手记密码
            <Input
              mode="password"
              aria-label="手记密码"
              autoComplete="off"
              placeholder="输入示例密码"
              value={password}
              aria-invalid={invalid}
              onChange={(e) => {
                type(e.currentTarget.value)
                warn(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) unlock()
              }}
            />
          </div>
          <div role="status" style={{ ...muted, color: invalid ? 'var(--yuani-danger-text)' : muted.color }}>
            {invalid ? '密码不符，请检查大小写。' : '仅本地演示，请勿输入真实密码。'} 试试{' '}
            <strong>Cloud12</strong>
          </div>
          <Button onClick={unlock} disabled={!password}>
            <UnlockKeyhole size={16} aria-hidden />
            解锁手记
          </Button>
        </>
      )}
    </Card>
  )
}
