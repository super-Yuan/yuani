import { useId, useState } from 'react'
import { Heart, Images } from 'lucide-react'
import { Button, Card, Pagination } from '../../lib/Primitives.tsx'

const landscapes = [
  {
    title: '远山初晴',
    sky: '#a3d6ff',
    haze: '#fff0cb',
    sun: 308,
    far: '#9bbad4',
    mid: '#568bb3',
    near: '#214e76',
    ridge: 'M0 105 78 53 103 64 148 31 235 94 322 71 420 120',
    front: 'M0 74 Q86 71 205 130 T420 104',
  },
  {
    title: '风过沙丘',
    sky: '#ffa98e',
    haze: '#ffe9ae',
    sun: 110,
    far: '#edac6c',
    mid: '#cd6e48',
    near: '#893f41',
    ridge: 'M0 88 Q67 119 178 80 T420 80',
    front: 'M0 130 Q122 160 269 99 T420 81',
  },
  {
    title: '海岛月色',
    sky: '#354581',
    haze: '#b9a7ee',
    sun: 229,
    far: '#8577bf',
    mid: '#514d94',
    near: '#242756',
    ridge: 'M0 61 Q90 73 165 115 L247 115 Q337 107 420 70',
    front: 'M0 116 Q94 116 154 140 L420 140',
  },
  {
    title: '林中晨雾',
    sky: '#90d7d5',
    haze: '#fef5ca',
    sun: 155,
    far: '#91c7bb',
    mid: '#4e9c8a',
    near: '#175b56',
    ridge: 'M0 48 94 111 191 93 290 54 420 105',
    front: 'M0 135 Q104 116 244 132 T420 76',
  },
]

export default function PhotoPages() {
  const id = useId()
  const [page, change] = useState(1)
  const [saved, save] = useState<number[]>([])
  const current = landscapes[page - 1]
  const liked = saved.includes(page)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      .landscape-shot {width:100%;display:block;border-radius:10px}
      @media (prefers-reduced-motion:no-preference){
        .landscape-shot {animation:landscape-in .42s var(--yuani-ease-out)}
        @keyframes landscape-in{from{opacity:.5;scale:1.04}}
        .landscape-like[aria-pressed=true] svg{animation:landscape-pop .38s var(--yuani-ease-out)}
        @keyframes landscape-pop{0%{scale:.75} 45%{scale:1.35}}
      }
    `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Images size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>风景图集</strong>
        <Button
          className="landscape-like"
          variant="secondary"
          aria-label="收藏当前插画"
          aria-pressed={liked}
          style={{ fontSize: 13, minHeight: 32 }}
          onClick={() => save(liked ? saved.filter((i) => i !== page) : [...saved, page])}
        >
          <Heart
            size={15}
            aria-hidden
            color={liked ? 'var(--yuani-danger-text)' : 'currentColor'}
            fill={liked ? 'currentColor' : 'none'}
          />
          {liked ? '已收藏' : '收藏'}
        </Button>
      </div>
      <div id={id} style={{ overflow: 'hidden', borderRadius: 10 }}>
        <svg
          key={page}
          role="img"
          aria-label={current.title}
          viewBox="0 0 420 166"
          className="landscape-shot"
        >
          <defs>
            <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={current.sky} />
              <stop offset=".72" stopColor={current.haze} />
            </linearGradient>
          </defs>
          <rect width="420" height="166" fill={'url(#' + id + 'sky)'} />
          <circle cx={current.sun} cy={59} r={27} fill="#fff7dc" />
          <path d={current.ridge + ' V166H0Z'} fill={current.far} />
          <path d={current.front + ' V166H0Z'} fill={current.mid} />
          <path d="M0 124Q68 107 183 151 T420 118V166H0Z" fill={current.near} />
          <path
            d="M52 49q5 -1 10 4q5 -6 10 -6M71 36q4 -1 8 4q2 -4 8 -5"
            fill="none"
            stroke={current.near}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <strong role="status">{current.title}</strong>
        <Pagination
          aria-label="插画分页"
          aria-controls={id}
          style={{ width: 164 }}
          total={landscapes.length}
          pageSize={1}
          page={page}
          onChange={change}
          compact
        />
      </div>
    </Card>
  )
}
