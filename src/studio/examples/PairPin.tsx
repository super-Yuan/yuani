import { useState } from 'react'
import { Smartphone, Monitor, Projector, Link2, Unlink } from 'lucide-react'
import { Card, Button, Input, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const devices = [
  { label: '客厅电视', code: '4728', icon: Monitor },
  { label: '投影仪', code: '5382', icon: Projector },
]
export default function PairPin() {
  const [selected, pick] = useState(devices[0].label)
  const [code, change] = useState('')
  const [paired, set] = useState(false)
  const { label, code: sample, icon: Screen } = devices.find((d) => d.label === selected)!
  const failed = !paired && code.length === 4
  return (
    <Card style={stack}>
      <style>{`
 .pair-pin-line{flex:1;height:4px;max-width:110px;border-radius:6px;background:var(--yuani-border);overflow:hidden}
 .pair-pin-line>div{height:100%;background:var(--yuani-primary);border-radius:6px;transform-origin:left}
 @media(prefers-reduced-motion:no-preference){
 .pair-pin-line>div{transition:transform .32s var(--yuani-ease-out),background-color .32s}
 .pair-pin-unit{transition:color .36s,scale .36s var(--yuani-ease-out)}
 }
 `}</style>
      <div style={row}>
        <Link2 size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>设备配对</strong>
      </div>
      <Segmented
        aria-label="目标设备"
        block
        options={devices.map((d) => d.label)}
        value={selected}
        onChange={(v) => {
          pick(v)
          change('')
          set(false)
        }}
      />
      <div
        style={{
          ...row,
          background: 'var(--yuani-canvas)',
          padding: '20px 16px',
          justifyContent: 'center',
          borderRadius: 12,
        }}
      >
        <Smartphone size={34} aria-hidden color="var(--yuani-primary)" />
        <div className="pair-pin-line">
          <div
            style={{
              transform: 'scaleX(' + (paired ? 1 : code.length / 4) + ')',
              background: paired ? 'var(--yuani-success)' : failed ? 'var(--yuani-danger)' : undefined,
            }}
          />
        </div>
        <Screen
          className="pair-pin-unit"
          size={36}
          aria-hidden
          style={{
            color: paired ? 'var(--yuani-success-text)' : 'var(--yuani-control-border)',
            scale: paired ? '1.1' : '1',
          }}
        />
      </div>
      {paired ? (
        <>
          <strong role="status" style={{ color: 'var(--yuani-success-text)', textAlign: 'center' }}>
            {label}已模拟连接
          </strong>
          <Button variant="secondary" onClick={() => set(false)}>
            <Unlink size={16} aria-hidden />
            断开连接
          </Button>
        </>
      ) : (
        <>
          <div className="yuani-field" style={{ justifyItems: 'center' }}>
            设备配对码
            <Input
              mode="pin"
              key={label}
              aria-label="设备配对码"
              aria-invalid={failed}
              length={4}
              autoComplete="off"
              value={code}
              onChange={change}
              onComplete={(v) => {
                if (v === sample) {
                  change('')
                  set(true)
                }
              }}
            />
          </div>
          <div
            role="status"
            style={{
              ...muted,
              textAlign: 'center',
              color: failed ? 'var(--yuani-danger-text)' : muted.color,
            }}
          >
            {failed ? '配对码不符，请重试。' : label + '示例码 '}
            <strong>{sample}</strong>
          </div>
          <div style={{ ...muted, textAlign: 'center', fontSize: 12 }}>仅本地演示，请勿输入真实验证码。</div>
        </>
      )}
    </Card>
  )
}
