import { useMemo, useState } from 'react'
import { Film, Heart } from 'lucide-react'
import { Card, Button, Switch, Table } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

function Scene({ frame }: { frame: number }) {
  const turn = Math.sin(frame / 18)
  return (
    <svg
      aria-hidden
      width="100%"
      style={{ display: 'block', maxWidth: 88, borderRadius: 6 }}
      viewBox="0 0 90 42"
    >
      <rect width={90} height={42} fill={frame % 100 < 50 ? '#f9ce98' : '#d8c0d9'} />
      <circle cx={49 + turn * 32} cy={15 - Math.cos(frame / 18) * 6} r={10} fill="#fff5c4" />
      <path d="M0 13L17 20L35 16L54 27L78 10L90 15V42H0Z" fill="#cd6f61" />
      <path d="M0 28L24 14L61 30L90 21V42H0Z" fill="#77425a" />
      <path d="M0 32Q33 28 53 35L90 30V42H0Z" fill="#222f55" />
      <path d="M4 37H78" stroke="#df9e7f" strokeWidth=".7" />
      <g transform={'translate(' + (((frame * 4) % 94) - 6) + ' 36)'}>
        <rect x={-6} y={-5} width={13} height={4} rx={1} fill="#f6f3da" />
        <circle r={1.5} cx={-3} />
        <circle r={1.5} cx={4} />
      </g>
    </svg>
  )
}
function timecode(frame: number) {
  const n = frame - 1
  return [Math.floor(n / 1440), Math.floor(n / 24) % 60, n % 24]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}
export default function FrameTable() {
  const [saved, update] = useState<number[]>([])
  const [only, filter] = useState(false)
  const frames = useMemo(() => Array.from({ length: 10000 }, (_, i) => i + 1), [])
  const selected = useMemo(() => new Set(saved), [saved])
  const rows = useMemo(
    () => (only ? frames.filter((f) => selected.has(f)) : frames),
    [frames, only, selected],
  )
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .film-like[aria-pressed=true] svg{animation:film-pulse .42s var(--yuani-ease-out)}
 @keyframes film-pulse{0%{scale:.7}50%{scale:1.18;rotate:-8deg}}
 }`}</style>
      <div style={row}>
        <Film size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>胶片索引</strong>
        <label style={{ ...row, ...muted, gap: 6 }}>
          只看收藏
          <Switch checked={only} onChange={(e) => filter(e.currentTarget.checked)} />
        </label>
      </div>
      <div style={{ ...row, justifyContent: 'space-between', ...muted }}>
        <span>追光 · 24 帧/秒</span>
        <span role="status">已收藏 {saved.length} 帧</span>
      </div>
      <Table
        mode="virtual"
        aria-label="影片分帧"
        height={314}
        rowHeight={54}
        rows={rows}
        rowKey={(n) => n}
        empty="还没有收藏，关闭筛选后试试爱心按钮。"
        columns={[
          { key: 'scene', title: '画面', width: '35%', render: (f) => <Scene frame={f} /> },
          {
            key: 'time',
            title: '时间码',
            width: '41%',
            render: (f) => <span style={{ fontFamily: 'monospace' }}>{timecode(f)}</span>,
          },
          {
            key: 'like',
            title: '收藏',
            align: 'center',
            render: (f) => {
              const liked = selected.has(f)
              return (
                <Button
                  className="film-like"
                  variant="secondary"
                  aria-label={(liked ? '取消' : '') + '收藏第 ' + f + ' 帧'}
                  aria-pressed={liked}
                  style={{
                    padding: 0,
                    minHeight: 30,
                    width: 32,
                    color: liked ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
                    border: 'none',
                    background: liked ? 'var(--yuani-danger-soft)' : 'transparent',
                  }}
                  onClick={() => update(liked ? saved.filter((x) => x !== f) : [...saved, f])}
                >
                  <Heart size={16} aria-hidden fill={liked ? 'currentColor' : 'none'} />
                </Button>
              )
            },
          },
        ]}
      />
      <span style={muted}>在 10,000 帧模拟胶片中挑选画面。时间码依次表示分、秒和帧。</span>
    </Card>
  )
}
