import { useId, useState } from 'react'
import { ArrowRight, Landmark, RotateCcw } from 'lucide-react'
import { Badge, Breadcrumb, Button, Card } from '../../lib/Primitives.tsx'

const levels = [
  ['首页', '云上博物馆', '从典藏库出发，循着釉色和器型寻找馆藏。'],
  ['典藏库', '馆藏总览', '按材质归类，陶瓷馆收录了不同窑口的作品。'],
  ['陶瓷馆', '陶瓷艺术', '瓷器烧成时的温度和气氛，影响釉面的色泽。'],
  ['宋代', '宋代青瓷', '宋代青瓷常以简练的轮廓衬托温润的釉色。'],
  ['龙泉窑', '龙泉窑', '厚润的青釉呈现出如玉的质感。'],
  ['青瓷瓶', '青瓷长颈瓶', '瓶口微撇，肩部线条圆润，釉色从浅青过渡到深碧。'],
]

export default function MuseumBreadcrumb() {
  const tint = useId()
  const last = levels.length - 1
  const [index, move] = useState(last)
  const [, title, copy] = levels[index]
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
    .ceramic-entry {display:grid;grid-template-columns:92px minmax(0,1fr);align-items:center;gap:16px;padding:16px;background:var(--yuani-canvas);border-radius:12px;container-type:inline-size}
    @container (max-width:250px){.ceramic-entry>div,.ceramic-entry>svg{grid-column:1/-1}.ceramic-entry>svg{justify-self:center}}
    @media(prefers-reduced-motion:no-preference){
      .ceramic-copy{animation:ceramic-show .34s var(--yuani-ease-out)}
      .ceramic-entry svg{transition:scale .4s var(--yuani-ease-out)}
      @keyframes ceramic-show{from{opacity:.25;translate:0 5px}}
    }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Landmark size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>数字展馆</strong>
        <Badge tone="primary">
          {index + 1} / {levels.length} 层
        </Badge>
      </div>
      <Breadcrumb
        aria-label="馆藏路径"
        items={levels.slice(0, index + 1).map(([label]) => ({ label, value: label }))}
        maxItems={3}
        onChange={(value) => move(levels.findIndex(([name]) => name === value))}
      />
      <div className="ceramic-entry">
        <svg width="92" height="116" viewBox="0 0 92 116" aria-hidden style={{ scale: 0.9 + index * 0.02 }}>
          <defs>
            <linearGradient id={tint}>
              <stop stopColor="#336d68" />
              <stop offset=".24" stopColor="#97ccbb" />
              <stop offset=".38" stopColor="#c5e0d3" />
              <stop offset=".72" stopColor="#5c998b" />
              <stop offset="1" stopColor="#285856" />
            </linearGradient>
          </defs>
          <circle cx="46" cy="56" r="44" fill="#dfede9" />
          <ellipse cx="46" cy="104" rx="39" ry="6" fill="#abc9bf" opacity=".52" />
          <path
            fill={'url(#' + tint + ')'}
            d="M30 10 Q39 21 35 40 C34 50 13 50 13 70 Q13 88 28 98 L28 103 Q46 109 64 103 L64 98 Q79 88 79 70 C79 50 58 50 57 40 Q53 21 62 10Z"
          />
          <ellipse cx="46" cy="10" rx="15" ry="3" stroke="#8ac3b3" strokeWidth="2" fill="#295955" />
          <path d="M35 43 Q46 45 57 43 M28 98 Q46 103 64 98" stroke="#47786f" fill="none" opacity=".7" />
          <path
            d="M34 54 Q21 61 21 71"
            stroke="#eafff7"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".7"
            fill="none"
          />
        </svg>
        <div aria-live="polite">
          <div key={title} className="ceramic-copy" style={{ display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: 16 }}>{title}</strong>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)', lineHeight: 1.75 }}>{copy}</span>
          </div>
        </div>
      </div>
      <Button
        variant={index === last ? 'secondary' : 'primary'}
        onClick={() => move(index === last ? 0 : index + 1)}
      >
        {index === last ? (
          <>
            <RotateCcw size={15} aria-hidden />
            从首页开始
          </>
        ) : (
          <>
            进入{levels[index + 1][0]}
            <ArrowRight size={15} aria-hidden />
          </>
        )}
      </Button>
    </Card>
  )
}
