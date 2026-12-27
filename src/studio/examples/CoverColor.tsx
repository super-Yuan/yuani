import { useState } from 'react'
import { Palette, RotateCcw } from 'lucide-react'
import { Button, Card, ColorPicker } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const themes = ['#3057B9', '#9060DF', '#177379', '#9F3D74', '#974030', '#224158', '#145B4F', '#442473']
export default function CoverColor() {
  const [color, setColor] = useState(themes[0])
  return (
    <Card style={stack}>
      <div style={row}>
        <Palette size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>专辑封面</strong>
        <Button variant="secondary" disabled={color === themes[0]} onClick={() => setColor(themes[0])}>
          <RotateCcw size={15} aria-hidden />
          还原
        </Button>
      </div>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .color-cover{transition:background-color .48s var(--yuani-ease-out)}
      .color-cover-sun{animation:color-sun-rise .52s var(--yuani-ease-out)}
      @keyframes color-sun-rise{from{translate:0 10px;opacity:.55}}
    }
  `}</style>
      <div
        className="color-cover"
        style={{
          position: 'relative',
          isolation: 'isolate',
          overflow: 'hidden',
          borderRadius: 12,
          color: 'white',
          backgroundColor: color,
        }}
      >
        <svg
          viewBox="0 0 400 166"
          style={{ display: 'block', width: '100%' }}
          role="img"
          aria-label="日落与海浪"
        >
          <circle className="color-cover-sun" key={color} cx="301" cy="72" r="49" fill="#ffdb82" />
          <path d="M0 80Q115 112 184 92T400 85V166H0Z" fill="#f4f9ff" fillOpacity=".4" />
          <path d="M0 112Q100 73 210 109T400 89V166H0Z" fill="#91ffeb" fillOpacity=".64" />
          <path d="M0 129Q120 86 206 127T400 102V166H0Z" fill="#1d3570" fillOpacity=".58" />
          <path d="M0 154Q118 111 200 145T400 120V166H0Z" fill="#17284e" fillOpacity=".76" />
          <g stroke="#fff9d4" strokeLinecap="round" opacity=".85">
            <path d="M269 92h67m-61 5h47m-52 5h51m-42 6h40m-32 6h22" />
            <path d="M184 42q10-6 16 3 4-10 14-9m2-14q6-3 12 3 2-7 10-6" fill="none" strokeWidth="2" />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(100deg,#10234aaa,transparent 77%)',
            padding: '6%',
          }}
        >
          <div style={{ fontSize: 10, letterSpacing: 2 }}>WAVE / 03</div>
          <div
            style={{ fontWeight: 650, letterSpacing: 3, fontSize: 'clamp(18px,4vw,28px)', marginTop: '1%' }}
          >
            海风来信
          </div>
        </div>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <span style={{ fontSize: 13 }}>封面主色</span>
        <ColorPicker aria-label="封面主色" presets={themes} value={color} onChange={setColor} />
      </div>
    </Card>
  )
}
