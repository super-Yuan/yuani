import { useRef, useState } from 'react'
import { LockKeyhole, LockKeyholeOpen, Backpack, Box } from 'lucide-react'
import { Card, Input, Button, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function LockerPin() {
  const [code, type] = useState('')
  const [open, set] = useState(false)
  const [invalid, warn] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  function unlock() {
    if (code.length !== 6) return
    if (code !== '268135') {
      warn(true)
      input.current?.focus()
      input.current?.select()
      return
    }
    type('')
    set(true)
  }
  return (
    <Card style={{ ...stack, gap: 18 }}>
      <style>{`
 .pin-locker-door{position:absolute;inset:0;background:var(--yuani-primary-soft);border:1px solid var(--yuani-border);border-radius:8px;display:grid;place-items:center;color:var(--yuani-muted);transform-origin:0 50%;font-size:12px;font-weight:600}
 .pin-locker-door[data-main]{background:var(--yuani-primary);border-color:transparent;color:var(--yuani-on-primary)}
 .pin-locker-door[data-open]{transform:perspective(360px) rotateY(-105deg)}
 .pin-locker-door::before,.pin-locker-door::after{content:'';width:20%;height:2px;background:currentColor;opacity:.35;border-radius:4px}
 @media(prefers-reduced-motion:no-preference){.pin-locker-door{transition:transform .48s var(--yuani-ease-out)}}
 `}</style>
      <div style={row}>
        <Box size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>储物柜</strong>
        <Badge role="status" tone={open ? 'success' : 'primary'}>
          {open ? '柜门已开' : 'B 12'}
        </Badge>
      </div>
      <div
        aria-hidden
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5,minmax(0,1fr))',
          gap: 6,
          padding: 12,
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        {[10, 11, 12, 13, 14].map((n) => (
          <div
            key={n}
            style={{
              position: 'relative',
              display: 'grid',
              placeItems: 'center',
              height: 80,
              borderRadius: 8,
              background: '#213752',
            }}
          >
            {n === 12 && <Backpack size={24} color="#ffbe73" />}
            <div
              className="pin-locker-door"
              data-main={n === 12 || undefined}
              data-open={(n === 12 && open) || undefined}
            >
              B{n}
            </div>
          </div>
        ))}
      </div>
      {open ? (
        <Button onClick={() => set(false)} variant="secondary">
          <LockKeyhole size={15} aria-hidden />
          关闭柜门
        </Button>
      ) : (
        <>
          <div className="yuani-field">
            取物码
            <Input
              mode="pin"
              mask
              aria-label="取物码"
              aria-invalid={invalid}
              value={code}
              autoComplete="off"
              ref={input}
              onChange={(v) => {
                type(v)
                warn(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') unlock()
              }}
            />
          </div>
          <div style={{ ...muted, color: invalid ? 'var(--yuani-danger-text)' : muted.color }} role="status">
            {invalid ? '取物码有误，请重新输入。' : '仅本地演示，请勿输入真实验证码。'} 示例码{' '}
            <strong>268135</strong>
          </div>
          <Button disabled={code.length !== 6} onClick={unlock}>
            <LockKeyholeOpen size={16} aria-hidden />
            打开柜门
          </Button>
        </>
      )}
    </Card>
  )
}
