import { useState, useRef } from 'react'
import { Bookmark, BookmarkPlus, X, Play } from 'lucide-react'
import { Card, AudioPlayer, Button } from '../../lib/Primitives.tsx'
import { music } from '../../demo/media.ts'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const initial = [3, 8]
const duration = 12
const stamp = (n: number) => n.toFixed(1) + ' 秒'
export default function SoundMarks() {
  const audio = useRef<HTMLAudioElement>(null)
  const [marks, setMarks] = useState(initial)
  const [time, tick] = useState(0)
  const [message, inform] = useState('点击书签，从标记处开始播放。')
  const song = music[2]
  function add() {
    const mark = Math.min(duration - 0.1, Math.round((audio.current?.currentTime ?? time) * 10) / 10)
    if (marks.includes(mark)) {
      inform('已标记过这个位置。')
      return
    }
    setMarks([...marks, mark].sort((a, b) => a - b))
    inform('已在 ' + stamp(mark) + ' 添加书签。')
  }
  async function recall(mark: number) {
    const el = audio.current
    if (!el) return
    try {
      el.currentTime = mark
      await el.play()
      inform('正在回听 ' + stamp(mark) + ' 处的片段。')
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') inform('播放失败，请再试一次。')
    }
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .sound-flag{animation:sound-flag-in .36s cubic-bezier(.16,.78,.23,1.2)}
 .sound-time{transition:left .25s linear}
 .sound-wave{transition:background-color .18s var(--yuani-ease-out)}
 @keyframes sound-flag-in{from{opacity:0;translate:0 -6px;scale:.94}}
 }`}</style>
      <div style={row}>
        <Bookmark size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>声音书签</strong>
        <span style={muted}>{marks.length} 个标记</span>
      </div>
      <div aria-hidden style={{ background: '#eef3ff', borderRadius: 10, padding: '16px 15px 10px' }}>
        <div style={{ display: 'flex', position: 'relative', alignItems: 'center', height: 76, gap: 2 }}>
          {Array.from({ length: 54 }, (_, i) => (
            <span
              key={i}
              className="sound-wave"
              style={{
                flex: 1,
                height: 7 + Math.abs(Math.sin(i * 0.6) * Math.sin(i * 0.09)) * 34,
                borderRadius: 4,
                backgroundColor: i / 54 < time / duration ? '#355cd8' : '#aebde7',
              }}
            />
          ))}
          <span
            className="sound-time"
            style={{
              position: 'absolute',
              left: Math.min((time / duration) * 100, 100) + '%',
              height: 52,
              width: 2,
              background: '#315bc5',
            }}
          />
          {marks.map((mark) => (
            <span
              key={mark}
              className="sound-flag"
              style={{
                position: 'absolute',
                top: -5,
                left: (mark / duration) * 100 + '%',
                transform: 'translateX(-50%)',
                display: 'grid',
                justifyItems: 'center',
              }}
            >
              <Bookmark size={15} color="#9d4624" fill="#f4a260" />
              <span style={{ borderLeft: '1px dashed #a15b31', height: 52 }} />
            </span>
          ))}
        </div>
        <div style={{ ...row, justifyContent: 'space-between', color: '#415985', fontSize: 12 }}>
          {[0, 3, 6, 9, 12].map((t) => (
            <span key={t}>{t}s</span>
          ))}
        </div>
      </div>
      <AudioPlayer
        ref={audio}
        title={song.title}
        src={song.src}
        onTimeUpdate={tick}
        artwork={<Bookmark size={23} />}
        subtitle="片段回听"
      />
      <div style={{ ...row, gap: 6 }}>
        {marks.map((mark) => (
          <span
            key={mark}
            className="sound-flag"
            style={{ ...row, gap: 0, background: 'var(--yuani-canvas)', borderRadius: 8 }}
          >
            <Button
              variant="secondary"
              style={{ background: 'transparent', border: 'none', padding: '4px 8px', fontSize: 13 }}
              aria-label={'回听 ' + stamp(mark)}
              onClick={() => void recall(mark)}
            >
              <Play size={13} aria-hidden />
              {stamp(mark)}
            </Button>
            <Button
              variant="secondary"
              style={{ background: 'transparent', border: 'none', padding: '4px 9px' }}
              aria-label={'移除 ' + stamp(mark)}
              onClick={() => {
                setMarks(marks.filter((n) => n !== mark))
                inform('已移除 ' + stamp(mark) + ' 处的书签。')
              }}
            >
              <X size={14} aria-hidden />
            </Button>
          </span>
        ))}
        {!marks.length && <span style={muted}>还没有书签</span>}
      </div>
      <span role="status" style={muted}>
        {message}
      </span>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          disabled={!marks.length}
          onClick={() => {
            setMarks([])
            inform('全部书签已清空。')
          }}
        >
          清空书签
        </Button>
        <Button onClick={add}>
          <BookmarkPlus size={15} aria-hidden />
          添加书签
        </Button>
      </div>
    </Card>
  )
}
