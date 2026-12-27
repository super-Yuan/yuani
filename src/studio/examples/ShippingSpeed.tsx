import { useId, useState } from 'react'
import { Truck } from 'lucide-react'
import { Card, Radio } from '../../lib/Primitives.tsx'

const delivery = [
  { name: '普通配送', note: '预计 3 天内送达', fee: 0 },
  { name: '次日达', note: '预计明日送达', fee: 12 },
  { name: '当日达', note: '当前地区暂不支持', fee: 22, disabled: true },
]

export default function ShippingSpeed() {
  const group = useId()
  const [speed, choose] = useState(0)
  const fee = delivery[speed].fee

  return (
    <Card className="delivery-choice">
      <style>{`
        .delivery-choice label, .delivery-choice > div { display: flex; align-items: center; gap: 12px; }
        .delivery-choice .delivery-row { padding: 11px 10px; margin-inline: -10px; cursor: pointer;
          border-radius: var(--yuani-radius-md); }
        .delivery-choice .delivery-row:has(:enabled:not(:checked)):hover { background-color: var(--yuani-canvas); }
        .delivery-choice .delivery-row:has(:checked) { background-color: var(--yuani-primary-soft); color: var(--yuani-primary); }
        .delivery-choice .delivery-row:has(:disabled) { cursor: not-allowed; color: var(--yuani-muted); }
        .delivery-choice small { font-size: var(--yuani-text-xs); color: var(--yuani-muted); }
        .delivery-choice .delivery-row small { display: block; margin-top: 3px; }
        .delivery-choice .delivery-row > span:last-child { margin-left: auto; white-space: nowrap; }
        @media (prefers-reduced-motion: no-preference) {
          .delivery-choice label { transition: background-color var(--yuani-duration-base), color var(--yuani-duration-base); }
          .delivery-choice strong { animation: delivery-total var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes delivery-total { from { opacity: .4; translate: 0 4px } }
        }
      `}</style>
      <div style={{ marginBottom: 12 }}>
        <Truck size={19} aria-hidden color="var(--yuani-primary)" />
        <strong id={group} style={{ fontSize: 16 }}>
          配送方式
        </strong>
      </div>
      <div role="radiogroup" aria-labelledby={group} style={{ display: 'grid', gap: 2 }}>
        {delivery.map(({ name, note, fee, disabled }, i) => (
          <label key={name} className="delivery-row">
            <Radio
              name={group}
              value={name}
              checked={speed === i}
              disabled={disabled}
              aria-label={name}
              aria-describedby={group + '-' + i + ' ' + group + '-fee-' + i}
              onChange={() => choose(i)}
            />
            <span>
              {name}
              <small id={group + '-' + i}>{note}</small>
            </span>
            <span id={group + '-fee-' + i}>{fee ? '¥' + fee : '免运费'}</span>
          </label>
        ))}
      </div>
      <div
        role="status"
        style={{
          marginTop: 12,
          paddingTop: 14,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--yuani-border)',
        }}
      >
        <small>商品 ¥128 ＋ 运费 ¥{fee}</small>
        <strong key={fee} style={{ fontSize: 16 }}>
          应付 ¥{128 + fee}
        </strong>
      </div>
    </Card>
  )
}
