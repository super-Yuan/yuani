import { useRef, useMemo, useState } from 'react'
import { Waves, ArrowDown, ArrowUp } from 'lucide-react'
import { Card, Switch, Button, Table, type VirtualTableHandle } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const seaColor = (depth: number) => (depth < 300 ? '#0a8795' : depth < 2000 ? '#12699d' : '#16518a')
function Ocean({ depth }: { depth: number }) {
  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        background: seaColor(depth),
        color: 'white',
      }}
      className="sampling-ocean"
    >
      <style>{`@media(prefers-reduced-motion:no-preference){
 .sampling-ocean{transition:background .6s var(--yuani-ease-out)}
 .sampling-boat{transition:transform .6s cubic-bezier(.2,.8,.22,1.17)}
 .sampling-bubble{animation:sampling-air 3.2s ease-out infinite}
 @keyframes sampling-air{0%{translate:0 10px;opacity:0}28%{opacity:.82}100%{translate:5px -32px;opacity:0}}
 }`}</style>
      <svg
        aria-hidden
        width="100%"
        viewBox="0 0 400 140"
        preserveAspectRatio="xMaxYMid slice"
        height={118}
        style={{ display: 'block' }}
      >
        <path d="M0 15Q50-4 101 13T200 11T283 14T408 9V0H0Z" fill="#a2e5ee" />
        <path d="M238 0L125 140H173L269 0ZM285 0L197 140H211L291 0Z" opacity=".17" fill="#c0fafa" />
        <path d="M0 115L50 89L95 130L150 121L210 134L335 111L400 93V140H0Z" opacity=".38" fill="#0a3463" />
        <path d="M0 108L57 119L69 115L169 130L256 122L319 132L400 115V140H0Z" fill="#0f385d" />
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d={'M380 ' + (24 + i * 12) + 'h' + (i % 2 ? 6 : 10)}
            stroke="#bcf2ff"
            strokeLinecap="round"
            opacity=".75"
          />
        ))}
        <g
          className="sampling-boat"
          style={{ transform: 'translate(302px,' + (33 + (depth / 6000) * 63) + 'px)' }}
        >
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              className="sampling-bubble"
              style={{ animationDelay: -i + 's' }}
              cx={-47 - i * 7}
              cy={i % 2 ? 4 : -2}
              r={i + 2}
              stroke="white"
              opacity=".68"
              fill="none"
            />
          ))}
          <path d="M-40-7L-27-2V6L-40 10ZM-12-14V-24H4V-14" fill="#ff9252" />
          <rect x={-32} y={-16} rx={16} width={70} height={34} fill="#ffc459" />
          <path d="M-30 8H36Q28 18 20 18H-14Q-26 18-30 8" fill="#ef8740" />
          <circle cx={16} cy={-1} r={11} fill="#0e496b" stroke="white" strokeWidth={3} />
          <circle cx={19} cy={-4} r={3} fill="white" />
          <path d="M-19-4H-7M-19 1H-7" stroke="#7a4823" strokeWidth={2} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 16, top: 32, display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 12 }}>采样深度</span>
        <strong style={{ fontSize: 22, fontVariantNumeric: 'tabular-nums' }}>{depth} m</strong>
      </div>
    </div>
  )
}
export default function DiveTable() {
  const table = useRef<VirtualTableHandle>(null)
  const [depth, show] = useState(0)
  const [cold, filter] = useState(false)
  const samples = useMemo(
    () =>
      Array.from({ length: 6001 }, (_, metres) => ({
        metres,
        temp: Math.round((2 + 22 * Math.exp(-metres / 920)) * 10) / 10,
        bar: Math.round((1 + metres * 0.101) * 10) / 10,
      })),
    [],
  )
  const records = useMemo(() => (cold ? samples.filter((r) => r.temp <= 6) : samples), [samples, cold])
  return (
    <Card style={stack}>
      <div style={row}>
        <Waves size={18} color="#12699d" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>深海采样</strong>
        <label style={{ ...row, gap: 7, ...muted }}>
          只看低温
          <Switch
            checked={cold}
            onChange={(e) => {
              filter(e.currentTarget.checked)
              table.current?.scrollToIndex(0)
            }}
          />
        </label>
      </div>
      <Ocean depth={depth} />
      <Table
        mode="virtual"
        ref={table}
        aria-label="水下记录"
        rows={records}
        rowKey={(r) => r.metres}
        rowHeight={38}
        height={232}
        onRangeChange={(_a, _b, first) => show(first?.metres ?? 0)}
        columns={[
          { key: 'metres', title: '深度 m', render: (r) => r.metres },
          {
            key: 'temp',
            title: '水温 °C',
            align: 'right',
            render: (r) => (
              <span
                style={{
                  color: r.temp <= 6 ? 'var(--yuani-info-text)' : 'inherit',
                  fontWeight: r.temp <= 6 ? 600 : 400,
                }}
              >
                {r.temp.toFixed(1)}
              </span>
            ),
          },
          { key: 'bar', title: '压力 bar', align: 'right', render: (r) => r.bar.toFixed(1) },
        ]}
      />
      <div style={{ ...row, gap: 8 }}>
        <Button
          style={{ flex: '1 0 auto', paddingInline: 6, gap: 4, fontSize: 13 }}
          variant="secondary"
          onClick={() => {
            filter(false)
            table.current?.scrollToIndex(0)
          }}
        >
          <ArrowUp size={14} aria-hidden />
          回到海面
        </Button>
        <Button
          style={{ flex: '1 0 auto', paddingInline: 6, gap: 4, fontSize: 13 }}
          onClick={() => table.current?.scrollToKey(3000)}
        >
          <ArrowDown size={14} aria-hidden />
          下潜至 3000 米
        </Button>
      </div>
      <span style={muted}>每米一条模拟记录，低温筛选保留 6 °C 及以下的数据。</span>
    </Card>
  )
}
