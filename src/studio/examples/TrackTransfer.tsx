import { useState } from 'react'
import { AudioLines, Shuffle } from 'lucide-react'
import { Badge, Button, Card, Progress, Transfer } from '../../lib/Primitives.tsx'

function clock(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
const tracks = [
  { value: 'blue', label: '蓝调清晨', seconds: 180 },
  { value: 'moon', label: '月相', seconds: 227 },
  { value: 'pier', label: '码头边', seconds: 205 },
  { value: 'rain', label: '雨落', seconds: 241 },
  { value: 'wind', label: '捕风', seconds: 192 },
  { value: 'river', label: '河流', seconds: 275 },
].map((song) => ({ ...song, description: clock(song.seconds) }))
const limit = 15 * 60
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const

export default function TrackTransfer() {
  const [list, setList] = useState(['blue', 'moon'])
  const total = tracks.reduce((sum, t) => (list.includes(t.value) ? sum + t.seconds : sum), 0)
  const remaining = limit - total
  const recommended = ['blue', 'moon', 'pier', 'river']
  return (
    <Card
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        gap: 16,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <div style={row}>
        <AudioLines size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>草地音乐会</strong>
        <Badge tone={remaining < 0 ? 'warning' : 'primary'} role="status">
          {remaining < 0 ? '超时 ' : '剩余 '}
          {clock(Math.abs(remaining))}
        </Badge>
      </div>
      <Transfer
        items={tracks}
        titles={['曲库', '演出单']}
        value={list}
        onChange={setList}
        aria-label="演出曲目"
        searchable={false}
      />
      <div style={{ display: 'grid', gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <span>{list.length} 首曲目</span>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{clock(total)} / 15:00</span>
        </div>
        <Progress
          aria-label="演出时长"
          value={total}
          max={limit}
          showLabel={false}
          tone={remaining < 0 ? 'warning' : 'primary'}
        />
      </div>
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        <Button variant="secondary" disabled={!list.length} onClick={() => setList([])}>
          清空曲目
        </Button>
        <Button disabled={list.join() === recommended.join()} onClick={() => setList(recommended)}>
          <Shuffle size={15} aria-hidden />
          推荐曲目
        </Button>
      </div>
    </Card>
  )
}
