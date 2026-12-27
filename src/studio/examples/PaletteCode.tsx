import { useState } from 'react'
import { Palette, RotateCcw, Shuffle } from 'lucide-react'
import { CodeEditor, Card, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const daytime = { sky: '#91d7ef', sun: '#ffdd8a', hills: '#318575' }
const twilight = { sky: '#554b95', sun: '#ffc9a9', hills: '#2b315d' }
function format(p: typeof daytime) {
  return JSON.stringify(p, null, 2)
}
function parse(code: string) {
  try {
    const obj = JSON.parse(code)
    const color = (k: string) => typeof obj?.[k] === 'string' && /^#[0-9a-f]{6}$/i.test(obj[k])
    if (color('sky') && color('sun') && color('hills'))
      return { sky: obj.sky as string, sun: obj.sun as string, hills: obj.hills as string }
  } catch {
    return undefined
  }
}
export default function PaletteCode() {
  const [source, edit] = useState(format(daytime))
  const [colors, paint] = useState(daytime)
  const error = !parse(source)
  function change(text: string) {
    const parsed = parse(text)
    edit(text)
    if (parsed) paint(parsed)
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .valley-palette :is(path,circle){transition:fill .5s var(--yuani-ease-out),transform .5s var(--yuani-ease-out)}
 .valley-palette[data-night] circle{transform:translate(-14px,13px)}
 }`}</style>
      <div style={row}>
        <Palette size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>配色实验室</strong>
        <div style={{ ...row, gap: 5 }} aria-hidden>
          {Object.values(colors).map((c, i) => (
            <span
              key={i}
              style={{
                width: 19,
                height: 19,
                borderRadius: '50%',
                backgroundColor: c,
                border: '1px solid #17294222',
              }}
            />
          ))}
        </div>
      </div>
      <svg
        className="valley-palette"
        viewBox="0 0 400 116"
        width="100%"
        role="img"
        aria-label="山谷风景预览"
        data-night={colors.sky === twilight.sky || undefined}
        style={{ display: 'block', borderRadius: 10 }}
      >
        <path d="M0 0H400V116H0Z" fill={colors.sky} />
        <circle cx="281" cy="39" r="32" fill={colors.sun} />
        <path
          d="M34 26h42q-3-6-11-6q-5-9-16-1q-12-1-15 7 M302 18h62q-2-6-13-7q-14-10-23 0q-16-2-26 7"
          fill="white"
          opacity=".64"
        />
        <path d="M0 55L56 27L150 66L177 49L251 77L400 40V116H0Z" fill={colors.hills} opacity=".55" />
        <path d="M0 31Q94 70 172 65Q287 57 400 83V116H0Z" fill={colors.hills} />
        <path d="M0 87Q111 57 169 87Q209 109 305 80T400 51V116H0Z" fill="#142e50" opacity=".34" />
        <path d="M113 52L164 51V90H113Z" fill="#fff2d7" />
        <path d="M100 55L138 28L175 55Z" fill="#dc6346" />
        <path d="M124 90V65H137V90ZM145 63H157V75H145Z" fill="#343a58" />
        <path d="M0 90Q100 72 204 92T400 75V116H0Z" fill={colors.hills} />
        <path d="M0 90Q100 72 204 92T400 75V116H0Z" fill="#152744" opacity=".5" />
        <g fill="#fff8db">
          {Array.from({ length: 28 }, (_, i) => (
            <ellipse key={i} cx={(i * 29) % 400} cy={95 + ((i * i) % 24)} rx="2" ry="1.4" />
          ))}
        </g>
      </svg>
      <CodeEditor
        language="json"
        aria-label="配色参数"
        aria-invalid={error}
        value={source}
        height={144}
        onChange={change}
      />
      {error ? (
        <span role="alert" style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
          请用 JSON 为 sky、sun 和 hills 分别填写 #RRGGBB 色值。画面保留上次有效配色。
        </span>
      ) : (
        <span style={muted}>修改色值，看看天空、太阳与山丘的变化。</span>
      )}
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={() => change(format(daytime))}>
          <RotateCcw size={15} aria-hidden />
          还原配色
        </Button>
        <Button onClick={() => change(format(colors.sky === twilight.sky ? daytime : twilight))}>
          <Shuffle size={15} aria-hidden />
          切换昼夜
        </Button>
      </div>
    </Card>
  )
}
