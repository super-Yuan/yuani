import { useRef, useState } from 'react'
import { Camera, Images } from 'lucide-react'
import {
  Button,
  Card,
  ImageCropper,
  Link,
  Segmented,
  Typography,
  type ImageCropperHandle,
} from '../../lib/Primitives.tsx'

const colors = {
  暖阳: ['#ffdda2', '#eb8d4e', '#d6946b', '#bc6950', '#449c9d', '#216768', '#183e46'],
  晴空: ['#aedfee', '#fff0a9', '#6ea5be', '#5b7ca9', '#3c9ab6', '#427c66', '#1b4056'],
  晚霞: ['#ffb599', '#ffeea5', '#c77487', '#855787', '#67699e', '#54386b', '#28233e'],
}
type Theme = keyof typeof colors
function coastline(theme: Theme) {
  const [sky, sun, far, near, sea, grass, ink] = colors[theme]
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1800" height="810" viewBox="0 0 600 270">
    <rect width="600" height="270" fill="${sky}"/>
    <circle cx="241" cy="90" r="47" fill="${sun}"/>
    <path fill="#fff7e2" opacity=".78" d="M0 47H102L131 51H0ZM74 32H193L216 36H66ZM435 70H533L528 73H394ZM183 83H275L230 86H153Z"/>
    <path fill="${far}" d="M0 84L84 62L162 119L205 102L284 138L372 86L446 117L528 53L600 102V175H0Z"/>
    <path fill="${near}" d="M0 82L75 106L118 97L227 146L305 115L381 135L460 92L515 111L600 62V162H0Z"/>
    <path fill="${sea}" d="M0 147H600V270H0Z"/>
    <g fill="#ffefbf" opacity=".87">
      <path d="M193 148H281L246 151H201ZM204 158H252L274 160H217ZM188 168H260L230 170H187ZM211 176H277L261 179H203ZM191 192H251L211 195H191ZM237 202H275L264 205H231ZM177 219H223L210 221H165Z"/>
      <path d="M68 167H144L111 170H56ZM43 217H118L84 219H43ZM159 192H133L85 194H146ZM496 207H585L566 210H483Z"/>
    </g>
    <g fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round">
      <path d="M156 64Q165 62 169 72Q171 63 181 62M186 52Q193 51 196 57Q198 49 205 49M122 57Q128 56 131 61Q133 55 139 55"/>
    </g>
    <path d="M315 155L323 68H348L356 155Z" fill="#fff5d9"/>
    <path d="M341 68H348L356 155H340Z" fill="#e1b087"/>
    <path fill="#d64529" d="M322 82H349L351 98H320ZM319 114H352L353 130H317ZM315 46L336 29L356 46Z"/>
    <path d="M323 46H349V64H323Z" fill="#fff7a6"/>
    <path fill="${ink}" d="M321 46H325V62H332V46H336V62H347V46H351V62H357V69H313V62H321ZM328 138H337V155H328ZM335 23H337V32H335Z"/>
    <path fill="#ffebc2" d="M357 131H413V158H357Z"/>
    <path fill="#c64227" d="M350 132L368 116H402L421 132Z"/>
    <path fill="${ink}" d="M364 139H371V147H364ZM377 139H384V147H377ZM391 139H402V160H391Z"/>
    <path fill="${ink}" d="M600 123L443 148L305 151L249 210L360 221L315 270H600Z"/>
    <path fill="${grass}" d="M600 115L443 145L309 147L262 182L344 172L394 189L478 150L600 148Z"/>
    <path fill="${grass}" d="M0 213L66 210L100 240L144 244L179 270H0Z"/>
    <path fill="${ink}" id="pine" d="M451 70L440 101H445L433 124H439L426 147H472L460 124H468L456 101H461Z"/>
    <use href="#pine" x="31" y="6"/><use href="#pine" x="78" y="-18"/>
    <use href="#pine" x="-430" y="70"/><use href="#pine" x="-388" y="81"/>
    <path fill="#fff1d1" d="M142 154V187H120ZM146 163L161 187H146Z"/>
    <path fill="${ink}" d="M114 191H167L158 198H123Z"/>
  </svg>`)
  )
}
const scenes = { 暖阳: coastline('暖阳'), 晴空: coastline('晴空'), 晚霞: coastline('晚霞') }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0, 1fr)' }

export default function PrintCrop() {
  const crop = useRef<ImageCropperHandle>(null)
  const sequence = useRef(0)
  const [theme, setTheme] = useState<Theme>('暖阳')
  const [ready, setReady] = useState(false)
  const [prints, setPrints] = useState<{ id: number; name: string; data: string }[]>([])
  function save() {
    const data = crop.current?.toDataURL()
    if (!data) return
    const id = ++sequence.current
    setPrints([{ id, name: theme + ' · ' + id, data }, ...prints].slice(0, 3))
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Images size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>版画取景</strong>
        <Typography variant="caption" tone="muted">
          海角灯塔 · 4∶3
        </Typography>
      </div>
      <Segmented
        block
        aria-label="版画光色"
        value={theme}
        onChange={(v) => setTheme(v as Theme)}
        options={Object.keys(colors)}
      />
      <ImageCropper
        ref={crop}
        src={scenes[theme]}
        alt={theme + '海岸'}
        aspect={4 / 3}
        outputWidth={800}
        onReadyChange={setReady}
      />
      <div style={row}>
        <Button style={{ flexGrow: 1 }} disabled={!ready} onClick={save}>
          <Camera size={16} aria-hidden />
          保存选区
        </Button>
        <Button variant="secondary" disabled={!prints.length} onClick={() => setPrints([])}>
          清空画廊
        </Button>
      </div>
      <Typography variant="caption" tone="muted" role="status">
        {prints.length
          ? '已保存 ' + prints[0].name + '，点击缩略图下载。'
          : '拖动寻找远帆或灯塔，画廊保留最近 3 张版画。'}
      </Typography>
      {!!prints.length && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {prints.map((print) => (
            <Link
              key={print.id}
              aria-label={'下载' + print.name}
              href={print.data}
              download={print.name + '.png'}
              style={{ display: 'grid', gap: 6, textAlign: 'center', fontSize: 12 }}
            >
              <img
                src={print.data}
                alt=""
                style={{ width: '100%', borderRadius: 6 }}
                onLoad={(e) => {
                  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    e.currentTarget.animate?.(
                      [
                        { opacity: 0, transform: 'translateY(-8px) scale(.92)' },
                        { opacity: 1, transform: 'none' },
                      ],
                      { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
                    )
                  }
                }}
              />
              {print.name}
            </Link>
          ))}
        </div>
      )}
    </Card>
  )
}
