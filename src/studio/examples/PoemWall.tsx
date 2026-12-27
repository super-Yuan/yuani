import { useState } from 'react'
import { Feather, ChevronDown } from 'lucide-react'
import { Masonry, Card, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const verses = [
  [
    '雨后',
    '伞收起时，\n树还在下雨。',
    '水滴从一片叶子，\n跳到另一片，\n再落进我的衣领。',
    '#e2f2ed',
    '#236054',
  ],
  [
    '晚风',
    '屋檐下的铃，\n把风切成了\n细小的银片。',
    '我坐在台阶上，\n等它们落满整个黄昏。',
    '#f9eae3',
    '#884633',
  ],
  [
    '潮汐',
    '浪头在沙滩上，\n一遍遍练习\n写你的名字。',
    '涨潮以前，\n我们已经读懂了\n所有空白。',
    '#e4edfa',
    '#2a4b79',
  ],
  ['新月', '夜晚缝上了一颗\n弯弯的纽扣。', '星星们躲进了\n深蓝色的衣袋。', '#efe9f9', '#63468c'],
]
export default function PoemWall() {
  const [open, toggle] = useState<string[]>([])
  const [cols, setCols] = useState('双栏')
  return (
    <Card style={stack}>
      <style>{`
 .poem-slip{color:inherit;width:100%;text-align:left;white-space:pre-line;padding:clamp(10px,3vw,17px);border:0;border-radius:12px;font:14px/1.95 serif;cursor:pointer}
 .poem-slip .poem-last{display:grid;grid-template-rows:0fr;opacity:0}
 .poem-slip[aria-expanded=true] .poem-last{grid-template-rows:1fr;opacity:1}
 .poem-slip[aria-expanded=true] svg{transform:rotate(180deg)}
 @media(prefers-reduced-motion:no-preference){
 .poem-slip,.poem-slip svg{transition:transform .3s var(--yuani-ease-out)}
 .poem-slip:hover{transform:translateY(-2px)}
 .poem-slip .poem-last{transition:opacity .3s var(--yuani-ease-out)}
 }
 `}</style>
      <div style={row}>
        <Feather size={18} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>四季诗笺</strong>
        <Segmented aria-label="排版" options={['单栏', '双栏']} value={cols} onChange={setCols} />
      </div>
      <Masonry columns={cols === '双栏' ? 2 : 1}>
        {verses.map(([title, first, last, bg, ink]) => {
          const show = open.includes(title)
          return (
            <button
              type="button"
              aria-label={title}
              aria-expanded={show}
              key={title}
              className="poem-slip"
              style={{ background: bg, color: ink }}
              onClick={() => toggle(show ? open.filter((v) => v !== title) : [...open, title])}
            >
              <strong style={{ ...row, justifyContent: 'space-between', fontSize: 16, marginBottom: 10 }}>
                {title}
                <ChevronDown size={15} aria-hidden />
              </strong>
              {first}
              <span className="poem-last" aria-hidden={!show}>
                <span style={{ overflow: 'hidden' }}>{last}</span>
              </span>
            </button>
          )
        })}
      </Masonry>
    </Card>
  )
}
