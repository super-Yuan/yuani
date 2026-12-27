import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { FolderOpen, Clapperboard, Film } from 'lucide-react'
import { Button, Card, VideoPlayer, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

import { moonlight, crossing } from '../../demo/media.ts'
type Clip = { title: string; src: string }
export default function FilmShelf() {
  const [local, load] = useState<Clip>()
  const [selected, choose] = useState(0)
  const [positions, setPositions] = useState<Record<number, { at: number; total: number }>>({})
  const [error, warn] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const clips = local ? [moonlight, crossing, local] : [moonlight, crossing]
  const active = clips[selected]
  const media = useRef<HTMLVideoElement>(null)
  useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local.src)
    },
    [local],
  )
  useLayoutEffect(() => {
    const el = media.current!
    const at = positions[selected]?.at ?? 0
    function resume() {
      if (at > 0 && at < el.duration - 0.1) el.currentTime = at
    }
    if (el.readyState >= 1) resume()
    else el.addEventListener('loadedmetadata', resume, { once: true })
    return () => el.removeEventListener('loadedmetadata', resume)
  }, [active])
  return (
    <Card style={stack}>
      <div style={row}>
        <Clapperboard size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>随身影院</strong>
        <Button variant="secondary" onClick={() => file.current?.click()}>
          <FolderOpen size={16} aria-hidden />
          导入视频
        </Button>
        <input
          type="file"
          hidden
          aria-label="选择本地视频"
          ref={file}
          accept="video/*"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0]
            e.currentTarget.value = ''
            if (!f) return
            if (!f.type.startsWith('video/')) {
              warn(true)
              return
            }
            warn(false)
            load({ title: f.name, src: URL.createObjectURL(f) })
            choose(2)
            setPositions((p) => ({ ...p, 2: { at: 0, total: 0 } }))
          }}
        />
      </div>
      <VideoPlayer
        ref={media}
        {...active}
        onTimeUpdate={(at) => {
          const total = media.current?.duration
          if (total && Number.isFinite(total)) setPositions((old) => ({ ...old, [selected]: { at, total } }))
        }}
      />
      {error && <span role="alert">请选择浏览器支持的视频文件。</span>}
      <div style={{ ...stack, gap: 10 }}>
        {clips.map((clip, i) => {
          const saved = positions[i]
          const percent = saved?.total ? Math.round((100 * saved.at) / saved.total) : 0
          return (
            <Button
              key={i}
              aria-label={clip.title}
              variant="secondary"
              aria-pressed={selected === i}
              onClick={() => choose(i)}
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr) auto',
                padding: '10px 12px',
                textAlign: 'start',
                borderColor: selected === i ? 'var(--yuani-primary)' : 'var(--yuani-border)',
              }}
            >
              <Film size={16} aria-hidden color={selected === i ? 'var(--yuani-primary)' : 'currentColor'} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {clip.title}
              </span>
              <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{percent}%</span>
              <span style={{ gridColumn: '1/-1' }}>
                <Progress value={percent} showLabel={false} aria-label="观看进度" />
              </span>
            </Button>
          )
        })}
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        切换影片会保留本次进度。导入的视频仅在浏览器内播放。
      </span>
    </Card>
  )
}
