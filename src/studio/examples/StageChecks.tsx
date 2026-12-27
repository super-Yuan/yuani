import { useState } from 'react'
import { Music2, AudioLines, ArrowLeft, ChevronRight, Mic2, Guitar, Piano, Drum } from 'lucide-react'
import { Badge, Button, Card, Checkbox, List, Statistic, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const songs = [
  { value: '初晴', minutes: 4, description: '木吉他 · 4 分钟', icon: <Guitar size={20} /> },
  { value: '云端', minutes: 3, description: '钢琴 · 3 分钟', icon: <Piano size={20} /> },
  { value: '落潮', minutes: 5, description: '人声 · 5 分钟', icon: <Mic2 size={20} /> },
  { value: '归途', minutes: 4, description: '打击乐 · 4 分钟', icon: <Drum size={20} /> },
]
export default function StageChecks() {
  const [setlist, choose] = useState(['初晴'])
  const [rehearsal, rehearse] = useState(false)
  const [index, cue] = useState(0)
  const chosen = songs.filter((song) => setlist.includes(song.value))
  return (
    <Card style={stack}>
      <div style={row}>
        <Music2 aria-hidden color="var(--yuani-primary)" size={19} />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>演出选曲</strong>
        <Badge tone="primary">{setlist.length} / 3 首</Badge>
      </div>
      <div style={{ ...row, padding: '12px 16px', borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <span style={{ flexGrow: 1 }}>
          <Typography strong>草坪音乐会</Typography>
          <Typography variant="caption" tone="muted">
            {rehearsal ? '排练中 · 第 ' + (index + 1) + ' 首' : '最多选择三首'}
          </Typography>
        </span>
        <Statistic
          aria-label="总时长"
          value={chosen.reduce((sum, s) => sum + s.minutes, 0)}
          suffix="分钟"
          duration={360}
          valueStyle={{ fontSize: 21 }}
        />
      </div>
      {rehearsal ? (
        <>
          <List
            size="small"
            items={chosen}
            rowKey={(song) => song.value}
            renderItem={(song, i) => (
              <Button
                style={{ width: '100%', padding: '12px 14px' }}
                aria-pressed={index === i}
                variant={index === i ? 'primary' : 'secondary'}
                onClick={() => cue(i)}
              >
                {index === i ? <AudioLines size={18} aria-hidden /> : song.icon}
                <span style={{ marginRight: 'auto' }}>{song.value}</span>
                {song.minutes} 分钟
              </Button>
            )}
          />
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <Button variant="secondary" onClick={() => rehearse(false)}>
              <ArrowLeft size={14} aria-hidden />
              继续编辑
            </Button>
            <Button onClick={() => (index === chosen.length - 1 ? rehearse(false) : cue(index + 1))}>
              {index === chosen.length - 1 ? '结束排练' : '下一首'}
              <ChevronRight size={14} aria-hidden />
            </Button>
          </div>
        </>
      ) : (
        <>
          <Checkbox
            mode="group"
            aria-label="选择演出曲目"
            options={songs}
            direction="vertical"
            value={setlist}
            maxCount={3}
            onChange={choose}
          />
          <Button
            disabled={!setlist.length}
            onClick={() => {
              cue(0)
              rehearse(true)
            }}
          >
            <AudioLines size={16} aria-hidden />
            排练曲单
          </Button>
        </>
      )}
    </Card>
  )
}
