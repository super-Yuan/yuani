import { useState } from 'react'
import { Disc3, Heart, SkipForward } from 'lucide-react'
import { Affix, Badge, Button, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const tracks = [
  ['末班电车', '墨青', '03:27', '#854fb1'],
  ['拾贝', '阿夏', '02:45', '#f4935d'],
  ['南风过境', '时差乐队', '04:18', '#3978cb'],
  ['蓝调公园', '四次方', '03:32', '#34876b'],
  ['一页灯火', '棉花岛', '05:06', '#9a5c6b'],
  ['云中小径', '小景', '03:28', '#707ece'],
  ['满月车站', '白纸飞机', '02:57', '#435c86'],
  ['浮游日记', '一颗枣', '04:32', '#ba632f'],
]
export default function PlaylistAffix() {
  const [index, play] = useState(0)
  const [liked, like] = useState<number[]>([])
  const [pinned, stick] = useState(false)
  const favorite = liked.includes(index)
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .record-list button[aria-pressed=true] svg{animation:record-favorite .36s cubic-bezier(.17,.82,.37,1.44)}
      .record-title{animation:record-in var(--yuani-duration-slow) var(--yuani-ease-out)}
      @keyframes record-favorite{from{scale:.46}}
      @keyframes record-in{from{opacity:.15;translate:0 5px}}
    }`}</style>
      <div style={row}>
        <Disc3 size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>随身听</strong>
        <Badge tone="primary">收藏 {liked.length} 首</Badge>
      </div>
      <div
        className="record-list"
        tabIndex={0}
        role="region"
        aria-label="歌曲列表"
        style={{
          maxHeight: 328,
          overflow: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--yuani-border) transparent',
          paddingInline: 4,
          scrollPaddingBottom: 64,
          outlineColor: 'var(--yuani-primary)',
        }}
      >
        {tracks.map(([title, artist, time, fill], i) => (
          <Button
            variant="secondary"
            key={title}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => play(i)}
            style={{
              width: '100%',
              border: 0,
              padding: 10,
              justifyContent: 'start',
              gap: 12,
              marginBlock: 2,
              background: i === index ? 'var(--yuani-primary-soft)' : undefined,
            }}
          >
            <svg aria-hidden viewBox="0 0 42 42" width="40" height="40" style={{ flex: 'none' }}>
              <rect width="42" height="42" rx="8" fill={fill} />
              <circle cx="21" cy="21" r="17" fill="#192235" opacity=".68" />
              <circle cx="21" cy="21" r="15" stroke="white" fill="none" opacity=".3" />
              <path d="M8 14L16 19M28 27L33 32" stroke="white" strokeWidth="5" opacity=".19" />
              <circle cx="21" cy="21" r="7" fill={fill} />
              <circle cx="21" cy="21" r="2" fill="white" />
            </svg>
            <span style={{ ...stack, gap: 2, textAlign: 'left', marginRight: 'auto' }}>
              <strong style={{ color: i === index ? 'var(--yuani-primary)' : undefined }}>{title}</strong>
              <span style={muted}>{artist}</span>
            </span>
            {liked.includes(i) && (
              <Heart aria-label="已收藏" size={14} fill="var(--yuani-danger)" stroke="none" />
            )}
            <span style={muted}>{time}</span>
          </Button>
        ))}
        <Affix edge="bottom" onChange={stick} style={{ ...row, flexWrap: 'nowrap', padding: '12px 6px' }}>
          <div
            key={index}
            className="record-title"
            role="status"
            style={{ ...stack, marginRight: 'auto', gap: 3 }}
          >
            <span style={muted}>当前选曲</span>
            <strong>{tracks[index][0]}</strong>
          </div>
          <Button
            aria-label={favorite ? '取消收藏' : '收藏当前歌曲'}
            aria-pressed={favorite}
            variant="secondary"
            onClick={() => like(favorite ? liked.filter((n) => n !== index) : [...liked, index])}
          >
            <Heart
              size={16}
              fill={favorite ? 'var(--yuani-danger)' : 'none'}
              color={favorite ? 'var(--yuani-danger)' : undefined}
              aria-hidden
            />
          </Button>
          <Button aria-label="下一首" onClick={() => play((index + 1) % tracks.length)}>
            <SkipForward size={16} aria-hidden />
          </Button>
        </Affix>
      </div>
      <span style={{ ...muted, lineHeight: 1.65 }}>
        {pinned ? '选曲栏已固定在底部。' : '已经到达歌单末尾。'}仅演示选曲与收藏，不播放音频。
      </span>
    </Card>
  )
}
