import { useState } from 'react'
import { Tag, RotateCcw, Check } from 'lucide-react'
import { Card, Resizable, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const initial = { width: 192, height: 144 }
export default function LabelResize() {
  const [size, resize] = useState(initial)
  const [saved, save] = useState(initial)
  const changed = size.width !== saved.width || size.height !== saved.height
  return (
    <Card style={{ ...stack, width: '100%', maxWidth: 460, boxSizing: 'border-box', marginInline: 'auto' }}>
      <style>{`
      .tea-print{display:grid;place-items:center;background-color:#f5eed6;color:#1c5943;height:100%;box-sizing:border-box;
        border:5px solid #f5eed6;outline:1px solid currentColor;outline-offset:-7px}
      .tea-print svg{width:90%;height:90%;min-height:0}
      .tea-desk{background-color:var(--yuani-canvas);padding:12px 6px 8px;border-radius:10px;
        background-image:radial-gradient(var(--yuani-border) 1px,transparent 1.2px);background-size:8px 8px}
      @media(prefers-reduced-motion:no-preference){
        .tea-proof{animation:tea-proof .34s var(--yuani-ease-out)}
        @keyframes tea-proof{from{opacity:.5;scale:.94;translate:0 4px}}
      }
    `}</style>
      <div style={row}>
        <Tag size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>春茶样张</strong>
        <small style={muted}>步长 8 px</small>
      </div>
      <div className="tea-desk">
        <Resizable
          aria-label="茶盒标签"
          size={size}
          onChange={({ width, height }) => resize({ width: Math.floor(width / 8) * 8, height })}
          defaultSize={initial}
          step={8}
          minWidth={144}
          minHeight={96}
          maxWidth={352}
          maxHeight={240}
        >
          <div className="tea-print">
            <svg viewBox="0 0 180 104" role="img" aria-label="青溪春茶，五十克">
              <path fill="currentColor" d="M90 37Q68 38 67 15Q88 14 90 37M93 30Q92 5 113 5Q112 25 93 30" />
              <path fill="none" stroke="currentColor" d="M8 26H57M123 26H172M8 85H172" />
              <text
                textAnchor="middle"
                fill="currentColor"
                x="90"
                y="65"
                fontSize="23"
                fontFamily="serif"
                letterSpacing="4"
              >
                青溪春茶
              </text>
              <text textAnchor="middle" fill="currentColor" x="90" y="79" fontSize="8" letterSpacing="3">
                SPRING TEA
              </text>
              <text textAnchor="middle" fill="currentColor" x="90" y="98" fontSize="9">
                高山绿茶　·　50 g
              </text>
            </svg>
          </div>
        </Resizable>
      </div>
      <div style={row}>
        <span role="status" style={{ ...muted, marginRight: 'auto' }}>
          <span
            className="tea-proof"
            style={{ display: 'inline-block' }}
            key={saved.width + '-' + saved.height}
          >
            已存 {saved.width} × {saved.height} px
          </span>
        </span>
        <div style={row}>
          <Button variant="secondary" disabled={!changed} onClick={() => resize(saved)}>
            <RotateCcw size={14} aria-hidden />
            恢复
          </Button>
          <Button disabled={!changed} onClick={() => save(size)}>
            <Check size={15} aria-hidden />
            保存样张
          </Button>
        </div>
      </div>
    </Card>
  )
}
