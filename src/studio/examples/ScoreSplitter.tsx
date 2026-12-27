import { useState } from 'react'
import { Music, SkipForward, RotateCcw } from 'lucide-react'
import { Card, Badge, Button, Splitter } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const lines = ['我沿着河岸慢慢走', '把星光装进口袋里', '远处的风推开木门', '听见熟悉的老旋律']
const melody = [
  [2, 4, 6, 5],
  [7, 5, 4, 2],
  [1, 3, 5, 7],
  [6, 4, 3, 2],
]
export default function ScoreSplitter() {
  const [measure, cue] = useState(0)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.score-note{transition:fill var(--yuani-duration-base)}.score-mark{transition:transform var(--yuani-duration-slow) var(--yuani-ease-out)}.score-line{transition:color var(--yuani-duration-base),background-color var(--yuani-duration-base)}}`}</style>
      <div style={row}>
        <Music aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>乐谱排练</strong>
        <Badge tone="primary">第 {measure + 1} / 4 小节</Badge>
      </div>
      <Splitter
        direction="vertical"
        aria-label="乐谱与歌词比例"
        defaultValue={42}
        min={28}
        max={64}
        style={{ height: 282 }}
      >
        <div
          style={{
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            borderRadius: 8,
            background: 'var(--yuani-canvas)',
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 400 98" role="img" aria-label="河岸小调，当前小节高亮">
            <rect
              className="score-mark"
              width="94"
              height="90"
              x="0"
              y="4"
              rx="10"
              fill="var(--yuani-primary-soft)"
              style={{ transform: 'translateX(' + (11 + measure * 94) + 'px)' }}
            />
            {[0, 1, 2, 3, 4].map((n) => (
              <path
                key={n}
                d={'M12 ' + (27 + n * 12) + 'H387M' + (12 + n * 94) + ' 27V75'}
                stroke="var(--yuani-control-border)"
                strokeWidth="1.2"
              />
            ))}
            {melody.map((notes, i) => (
              <g
                key={i}
                className="score-note"
                fill={measure === i ? 'var(--yuani-primary)' : 'var(--yuani-text)'}
              >
                {notes.map((note, j) => (
                  <g key={j} transform={'translate(' + (25 + i * 94 + j * 22) + ' ' + (75 - note * 6) + ')'}>
                    <ellipse rx="7" ry="5" transform="rotate(-24)" />
                    <rect width="2" height="29" x={note >= 4 ? -7 : 5} y={note >= 4 ? 0 : -29} />
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>
        <div style={{ ...stack, gap: 2 }}>
          {lines.map((text, i) => (
            <button
              key={text}
              type="button"
              aria-pressed={measure === i}
              className="score-line"
              onClick={() => cue(i)}
              style={{
                ...row,
                fontFamily: 'inherit',
                fontSize: 14,
                padding: '6px 10px',
                border: 0,
                borderRadius: 8,
                minHeight: 34,
                cursor: 'pointer',
                backgroundColor: measure === i ? 'var(--yuani-primary-soft)' : 'transparent',
                color: measure === i ? 'var(--yuani-primary)' : 'var(--yuani-muted)',
              }}
            >
              <span>0{i + 1}</span>
              {text}
            </button>
          ))}
        </div>
      </Splitter>
      <span style={muted}>拖动横线调整谱面高度，点歌词切换小节。</span>
      <div style={row}>
        <Button variant="secondary" onClick={() => cue(0)}>
          <RotateCcw aria-hidden size={14} />
          重新练习
        </Button>
        <Button style={{ marginLeft: 'auto' }} onClick={() => cue((measure + 1) % 4)}>
          <SkipForward aria-hidden size={14} />
          下一小节
        </Button>
      </div>
    </Card>
  )
}
