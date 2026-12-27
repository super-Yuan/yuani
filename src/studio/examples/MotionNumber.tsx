import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, RotateCcw, Wallet } from 'lucide-react'
import { Button, Card, Motion, Switch } from '../../lib/Primitives.tsx'

const opening = 1286040

export default function MotionNumber() {
  const [cents, change] = useState(opening)
  const [grouping, group] = useState(true)
  const [decimals, fraction] = useState(true)
  const [run, restart] = useState(0)
  const precision = decimals ? 2 : 0
  return (
    <Card className="ym-number">
      <style>{`
        .ym-number { display:grid; grid-template-columns:minmax(0,1fr); gap:16px; container-type:inline-size; }
        .ym-number-panel { border-radius:var(--yuani-radius-lg); padding:20px 16px; min-width:0;
          background:linear-gradient(125deg,var(--yuani-primary-soft),var(--yuani-canvas)); }
        .ym-number-panel header, .ym-number-panel footer, .ym-number label { display:flex;
          align-items:center; flex-wrap:wrap; gap:8px; font-size:13px; }
        .ym-number-panel header svg { color:var(--yuani-primary); }
        .ym-number-panel header span { margin-left:auto; color:var(--yuani-muted); font-size:12px; }
        .ym-number-value { margin-block:16px; display:flex; font-weight:650;
          font-size:clamp(18px,10cqi,36px); font-variant-numeric:tabular-nums; line-height:1.2; }
        .ym-number-panel footer { color:var(--yuani-muted); font-variant-numeric:tabular-nums; }
        .ym-number-actions { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .ym-number-actions button { min-width:0; padding:0 8px; }
        .ym-number label { justify-content:space-between; cursor:pointer; }
        @container (max-width:245px) { .ym-number-actions { grid-template-columns:1fr; } }
      `}</style>
      <div className="ym-number-panel">
        <header>
          <Wallet size={17} aria-hidden />
          <strong>账户余额</strong>
          <span>CNY</span>
        </header>
        <Motion
          className="ym-number-value"
          style={{ color: cents < 0 ? 'var(--yuani-danger-text)' : 'var(--yuani-text)' }}
          value={cents / 100}
          precision={precision}
          grouping={grouping}
          duration={620}
          replayKey={run}
        />
        <footer>
          <span>本次净变动</span>
          <strong>
            {cents > opening ? '+' : ''}
            {((cents - opening) / 100).toFixed(2)}
          </strong>
        </footer>
      </div>
      <div className="ym-number-actions">
        <Button
          className="ym-number-add"
          icon={<ArrowDownLeft size={16} aria-hidden />}
          aria-label="入账 1,280.50"
          disabled={cents > 99999999 - 128050}
          onClick={() => change((current) => current + 128050)}
        >
          入账
        </Button>
        <Button
          className="ym-number-refund"
          variant="secondary"
          icon={<ArrowUpRight size={16} aria-hidden />}
          aria-label="发起退款 15,000"
          disabled={cents < -99999999 + 1500000}
          onClick={() => change((current) => current - 1500000)}
        >
          发起退款
        </Button>
      </div>
      <label>
        千位分组
        <Switch checked={grouping} onChange={(event) => group(event.target.checked)} />
      </label>
      <label>
        保留两位小数
        <Switch checked={decimals} onChange={(event) => fraction(event.target.checked)} />
      </label>
      <Button
        variant="secondary"
        className="ym-number-reset"
        icon={<RotateCcw size={16} aria-hidden />}
        onClick={() => {
          change(opening)
          restart(run + 1)
        }}
      >
        恢复初始余额
      </Button>
    </Card>
  )
}
