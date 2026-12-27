import { useState } from 'react'
import { Heart, Images } from 'lucide-react'
import { Masonry, Card, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const places = [
  ['松林', 152, '山野', '#ffe2bf', '#49806e', '#1c514d'],
  ['潮间带', 106, '海岸', '#b8ddf1', '#428aba', '#06517b'],
  ['赤霞峰', 164, '山野', '#f8d2b9', '#cd7951', '#863e39'],
  ['月亮湾', 116, '海岸', '#8e98d9', '#515590', '#283365'],
  ['云雾岭', 132, '山野', '#ecdcfa', '#a886bc', '#5c4779'],
  ['落日港', 142, '海岸', '#ffceab', '#df7159', '#89324a'],
] as const
export default function PostcardWall() {
  const [filter, choose] = useState('全部')
  const [liked, like] = useState<string[]>([])
  const list = places.filter(
    ([name, , kind]) => filter === '全部' || filter === kind || (filter === '收藏' && liked.includes(name)),
  )
  return (
    <Card style={stack}>
      <style>{`
 .travel-print{position:relative;display:grid;width:100%;border:0;border-radius:12px;overflow:hidden;padding:0;cursor:pointer;background:none;color:white;font:inherit}
 .travel-print strong{position:absolute;inset:auto auto 10px 12px;text-shadow:0 1px 4px #142343}
 .travel-print .heart{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:28px;height:28px;background:white;border-radius:50%;color:#445166}
 .travel-print[aria-pressed=true] .heart{color:#d63956}
 @media(prefers-reduced-motion:no-preference){
 .travel-print svg{transition:transform .4s var(--yuani-ease-out)}
 .travel-print:hover>svg{transform:scale(1.07)}
 .travel-print[aria-pressed=true] .heart{animation:heart-bloom .36s var(--yuani-ease-out)}
 @keyframes heart-bloom{0%{transform:scale(.85)}50%{transform:scale(1.18)}}
 }
 `}</style>
      <div style={row}>
        <Images size={18} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>风景收藏册</strong>
        <span aria-live="polite" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          已收藏 {liked.length} 张
        </span>
      </div>
      <Segmented
        aria-label="画片分类"
        block
        options={['全部', '山野', '海岸', '收藏']}
        value={filter}
        onChange={choose}
      />
      <Masonry columns={2}>
        {list.map(([name, h, kind, sky, mid, dark]) => {
          const saved = liked.includes(name),
            sea = kind === '海岸'
          return (
            <button
              type="button"
              key={name}
              aria-pressed={saved}
              className="travel-print"
              onClick={() => like(saved ? liked.filter((n) => n !== name) : [...liked, name])}
            >
              <svg width="100%" viewBox={'0 0 200 ' + h} aria-hidden>
                <rect width="200" height={h} fill={sky} />
                <circle cx={h % 3 === 0 ? 66 : 129} cy={h * 0.35} r={h * 0.22} fill="#fff2c7" />
                <path
                  d="M14 32h47m-31-5h20m111 18h34"
                  stroke="white"
                  opacity=".76"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <g transform={'translate(0 ' + (h - 100) + ')'}>
                  <path
                    fill={mid}
                    d={sea ? 'M0 45Q65 56 116 41T210 30V100H0Z' : 'M0 54L66-3L100 29L146 4L210 47V100H0Z'}
                  />
                  <path
                    fill={dark}
                    d={sea ? 'M0 55Q70 33 139 62T210 55V100H0Z' : 'M0 6L113 68L200 13V100H0Z'}
                  />
                  {sea ? (
                    <>
                      <path
                        stroke="#fff2ce"
                        opacity=".9"
                        d="M0 61Q70 39 139 68T210 61M0 66Q70 44 139 73T210 66"
                        fill="none"
                      />
                      <path fill="#fff5d6" d="M87 41H99V14ZM101 41H109L101 24ZM85 43H111L106 48H89Z" />
                    </>
                  ) : (
                    Array.from({ length: 12 }, (_, i) => (
                      <path
                        key={i}
                        fill={dark}
                        transform={'translate(' + i * 18 + ' ' + (65 - Math.abs(i * 18 - 116) * 0.48) + ')'}
                        d="M-10 8L0-21L10 8Z"
                      />
                    ))
                  )}
                </g>
              </svg>
              <strong>{name}</strong>
              <span className="heart">
                <Heart size={15} aria-hidden fill={saved ? 'currentColor' : 'none'} />
              </span>
            </button>
          )
        })}
      </Masonry>
      {!list.length && (
        <span role="status" style={{ justifySelf: 'center', color: 'var(--yuani-muted)' }}>
          点选一张风景，把它收进相册。
        </span>
      )}
    </Card>
  )
}
