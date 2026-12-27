import { useRef, useState } from 'react'
import { Languages, MapPin } from 'lucide-react'
import { Button, Card, VideoPlayer, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

import { moonlight } from '../../demo/media.ts'

const parts = [
  ['星月', '月亮升起，湖面亮了起来。', 'Moonrise lights up the lake.'],
  ['远帆', '小船借着晚风驶向远山。', 'A boat drifts toward the hills.'],
  ['流萤', '林间亮起星星点点的灯。', 'Fireflies glow in the pines.'],
]
export default function LakeFilm() {
  const ref = useRef<HTMLVideoElement>(null)
  const [lang, translate] = useState('中文')
  const [current, mark] = useState(0)
  const captions = parts.map((line, i) => ({
    start: i * 4,
    end: (i + 1) * 4,
    text: line[lang === '中文' ? 1 : 2],
  }))
  return (
    <Card style={stack}>
      <div style={row}>
        <Languages size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>双语短片</strong>
        <Segmented aria-label="字幕语言" options={['中文', '英语']} value={lang} onChange={translate} />
      </div>
      <VideoPlayer
        ref={ref}
        {...moonlight}
        subtitle="湖边手记 · 三个章节"
        captions={captions}
        onTimeUpdate={(t) => mark(Math.min(2, Math.floor(t / 4)))}
      />
      <div style={{ ...stack, gap: 8 }}>
        {parts.map(([title], i) => (
          <Button
            key={title}
            variant="secondary"
            aria-pressed={i === current}
            onClick={() => {
              ref.current!.currentTime = i * 4
              mark(i)
            }}
            style={{
              justifyContent: 'flex-start',
              borderColor: i === current ? 'var(--yuani-primary)' : 'var(--yuani-border)',
              background: i === current ? 'var(--yuani-primary-soft)' : undefined,
              color: i === current ? 'var(--yuani-primary)' : undefined,
            }}
          >
            <MapPin size={15} aria-hidden />
            {title}
            <span style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>
              00:0{i * 4}
            </span>
          </Button>
        ))}
      </div>
    </Card>
  )
}
