import { useState } from 'react'
import { Disc3, Heart } from 'lucide-react'
import { Card, Button, Segmented, Flex, FlexItem, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const albums = [
  { title: '蓝调', artist: '谢青', cover: '#6297f8', ink: '#122b5b', sun: '#ffecbe' },
  { title: '回声', artist: '鹿鸣', cover: '#f7bd81', ink: '#773e54', sun: '#fff2c6' },
  { title: '月台', artist: '原野', cover: '#71c9b4', ink: '#133f49', sun: '#eafeae' },
]
export default function ShelfFlex() {
  const [layout, arrange] = useState('正向')
  const [index, choose] = useState(1)
  const [favorites, save] = useState<number[]>([])
  const selected = albums[index]
  const liked = favorites.includes(index)
  const vertical = layout === '纵向'
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .shelf-flex-disc{transition:translate .36s var(--yuani-ease-out)}
 .shelf-flex-picked{transform-origin:59px 44px;animation:shelf-flex-spin 10s linear infinite}
 @keyframes shelf-flex-spin{to{rotate:360deg}}
 }`}</style>
      <div style={row}>
        <Disc3 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>唱片架</strong>
        <Typography variant="caption" tone="muted">
          喜欢 {favorites.length} 张
        </Typography>
      </div>
      <Segmented
        aria-label="排列方向"
        block
        options={['正向', '反向', '纵向']}
        value={layout}
        onChange={arrange}
      />
      <Flex
        animated
        gap={8}
        direction={vertical ? 'column' : layout === '反向' ? 'row-reverse' : 'row'}
        align="center"
      >
        {albums.map(({ title, ink, sun, cover }, i) => {
          const picked = index === i
          return (
            <FlexItem
              key={title}
              grow={picked ? 1.35 : 1}
              basis={vertical ? 'auto' : 0}
              style={vertical ? { width: '100%' } : undefined}
            >
              <Button
                aria-label={'选择' + title}
                aria-pressed={picked}
                variant="secondary"
                onClick={() => choose(i)}
                style={{
                  flexDirection: vertical ? 'row' : 'column',
                  gap: 8,
                  width: '100%',
                  padding: 6,
                  background: picked ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
                  borderColor: picked ? 'var(--yuani-primary)' : 'transparent',
                  color: picked ? 'var(--yuani-primary)' : 'var(--yuani-text)',
                }}
              >
                <svg aria-hidden width={vertical ? 62 : '100%'} viewBox="0 0 114 88">
                  <g className="shelf-flex-disc" style={{ translate: picked ? '14px 0' : '0px 0' }}>
                    <g className={picked ? 'shelf-flex-picked' : ''}>
                      <circle cx="59" cy="44" r="39" fill="#152338" />
                      {[19, 24, 29, 34].map((r) => (
                        <circle key={r} cx="59" cy="44" r={r} fill="none" stroke="#4b5979" />
                      ))}
                      <path d="M59 44L70 7Q78 9 86 16ZM59 44L48 81Q40 79 32 72Z" fill="white" opacity=".22" />
                      <circle cx="59" cy="44" r="14" fill={cover} />
                      <circle cx="59" cy="44" r="4" fill={ink} />
                    </g>
                  </g>
                  <rect x="2" y="4" width="70" height="80" rx="4" fill={cover} />
                  <circle cx={22 + i * 9} cy="29" r={13 + i * 3} fill={sun} />
                  <path
                    fill={ink}
                    d={
                      i === 0
                        ? 'M2 59L39 34L72 64V84H2Z'
                        : i === 1
                          ? 'M2 62Q37 18 72 62V84H2Z'
                          : 'M2 84V47L40 59L72 42V84Z'
                    }
                  />
                  <path stroke={cover} strokeWidth="2" fill="none" d="M10 67H64M10 73H45" />
                </svg>
                {title}
              </Button>
            </FlexItem>
          )
        })}
      </Flex>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Typography role="status" strong>
          {selected.artist} · {selected.title}
        </Typography>
        <Button
          variant={liked ? 'primary' : 'secondary'}
          aria-pressed={liked}
          onClick={() => save(liked ? favorites.filter((n) => n !== index) : [...favorites, index])}
        >
          <Heart size={15} fill={liked ? 'currentColor' : 'none'} aria-hidden />
          {liked ? '已喜欢' : '喜欢'}
        </Button>
      </div>
    </Card>
  )
}
