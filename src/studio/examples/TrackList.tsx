import { useState } from 'react'
import { AudioLines, ArrowUpToLine, RotateCcw, X } from 'lucide-react'
import { List, Button, Card, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const score = [
  { title: '开场序曲', time: 208, bpm: 96, color: '#4261b0' },
  { title: '雨中慢板', time: 190, bpm: 72, color: '#397969' },
  { title: '西风圆舞曲', time: 255, bpm: 128, color: '#b45b2b' },
]
function lengthLabel(n: number) {
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
export default function TrackList() {
  const [songs, arrange] = useState(score)
  const total = songs.reduce((sum, song) => sum + song.time, 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <AudioLines size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>排练曲目</strong>
        <Badge tone="primary">共 {songs.length} 首</Badge>
      </div>
      <div style={{ ...stack, gap: 10, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <span style={muted}>预计排练时长</span>
          <strong role="status" style={{ fontVariantNumeric: 'tabular-nums', fontSize: 20 }}>
            {lengthLabel(total)}
          </strong>
        </div>
        <div style={{ display: 'flex', gap: 3, height: 34, alignItems: 'center' }} aria-hidden>
          {songs.map((song) => (
            <div
              key={song.title}
              style={{ flex: song.time, height: '100%', display: 'flex', alignItems: 'center', gap: 2 }}
            >
              {Array.from({ length: 18 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    flex: 1,
                    height: 18 + ((song.bpm * (i + 2)) % 79) + '%',
                    background: song.color,
                    borderRadius: 3,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <List
        items={songs}
        rowKey={(song) => song.title}
        aria-label="演奏顺序"
        empty="曲目已清空，可还原原始曲序。"
        renderItem={(song, i) => (
          <div style={{ ...row, gap: 6, flexWrap: 'nowrap' }}>
            <strong style={{ width: 22, fontSize: 13, color: song.color }}>0{i + 1}</strong>
            <div style={{ ...stack, gap: 3, marginRight: 'auto' }}>
              <strong>{song.title}</strong>
              <span style={muted}>
                {song.bpm} BPM · {lengthLabel(song.time)}
              </span>
            </div>
            <Button
              variant="secondary"
              disabled={i === 0}
              aria-label={'置顶' + song.title}
              style={{ padding: 8 }}
              onClick={() => arrange([song, ...songs.filter((s) => s !== song)])}
            >
              <ArrowUpToLine size={16} aria-hidden />
            </Button>
            <Button
              variant="secondary"
              aria-label={'移除' + song.title}
              style={{ padding: 8, border: 0 }}
              onClick={() => arrange(songs.filter((s) => s !== song))}
            >
              <X size={16} aria-hidden />
            </Button>
          </div>
        )}
      />
      <Button variant="secondary" disabled={songs === score} onClick={() => arrange(score)}>
        <RotateCcw size={15} aria-hidden />
        还原曲序
      </Button>
    </Card>
  )
}
