import { useState, useRef } from 'react'
import { Palette, Check, ArrowRight, Download, ArrowLeft, MapPin, Clock3 } from 'lucide-react'
import {
  Button,
  Card,
  Input,
  Radio,
  TimePicker,
  Table,
  Masonry,
  ImageCropper,
  SignaturePad,
  type TimeRange,
  type ImageCropperHandle,
  type SignaturePadHandle,
  type SignatureStroke,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

// Four local linocut designs. Explicit pixel dimensions also make the SVGs
// usable as raster sources in a canvas without loading external artwork.
function print(height: number, paper: string, scene: string) {
  const grain = Array.from(
    { length: 120 },
    (_, i) => '<path d="M' + ((i * 97) % 79) + ' ' + ((i * i * 29) % 71) + 'l' + (1 + (i % 3)) + ' -1"/>',
  ).join('')
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="' +
        height * 3 +
        '" viewBox="0 0 400 ' +
        height +
        '"><defs><pattern id="paper" width="79" height="71" patternUnits="userSpaceOnUse"><g stroke="white" stroke-width="1.4" opacity=".42">' +
        grain +
        '</g></pattern></defs><path fill="' +
        paper +
        '" d="M0 0H400V' +
        height +
        'H0Z"/>' +
        scene +
        '<rect width="100%" height="100%" fill="url(#paper)"/></svg>',
    )
  )
}
const grainLines = Array.from(
  { length: 28 },
  (_, i) => '<path transform="translate(0 ' + i * 7 + ')" d="M-20 186Q110 126 207 200T430 133" />',
).join('')
const flower =
  '<g id="flower">' +
  Array.from(
    { length: 8 },
    (_, i) =>
      '<path fill="currentColor" transform="rotate(' +
      45 * i +
      ')" d="M0 2 Q-38 -32 -18 -61 Q0 -74 19 -57 Q34 -29 0 2"/>',
  ).join('') +
  '<circle r="17" fill="#422744"/><circle r="9" fill="#ffbc42"/></g>'
const lemon =
  '<g id="fruit"><path fill="#ffca35" d="M-62-7Q-25-68 50-33L71-30L68-10Q50 51-27 42L-67 27Z"/><path d="M-41 0Q-8 -39 44 -22 M-34 8Q-3 -27 39 -15 M-19 10Q0 -9 25 -11" fill="none" stroke="#fff3a0" stroke-width="4"/></g>'
const artwork = [
  {
    title: '日照金山',
    height: 326,
    src: print(
      326,
      '#ffcc8b',
      '<circle cx="258" cy="109" r="77" fill="#f45937"/><path fill="#fff1cf" d="M0 151L93 96l47 27 38-45 115 93 107-64v200H0Z"/><path fill="#c3573c" d="M0 174L178 78l-22 60 23-15-42 96H0Z"/><path fill="#326577" d="M0 103L243 231L400 103V326H0Z"/><path d="M0 153Q130 110 256 231L400 166V326H0Z" fill="#173f50"/><g fill="none" stroke="#ffe2b8" stroke-width="2.5" opacity=".76">' +
        grainLines +
        '</g><path d="M0 189L153 258L400 143V326H0Z" fill="#143746"/><g fill="#143746">' +
        Array.from(
          { length: 45 },
          (_, i) =>
            '<path transform="translate(' +
            i * 10 +
            ' ' +
            (270 - Math.abs(i * 10 - 144) * 0.43) +
            ') scale(' +
            (0.5 + ((i * i) % 13) / 11) +
            ')" d="M-12 0L-5-14H-9L-4-25H-7L0-48L7-25H4L9-14H5L12 0Z"/>',
        ).join('') +
        '</g><path d="M42 58l16 4 11 12 7-14 15-12M94 34l11 2 9 8 7-12 8-4" fill="none" stroke="#173f50" stroke-width="5"/>',
    ),
  },
  {
    title: '柠檬庭院',
    height: 238,
    src: print(
      238,
      '#fff0c7',
      '<defs>' +
        lemon +
        '</defs><path d="M-10 7Q196 68 430 27M62 24l33 94m87-80 39 156m108-160-29 109" fill="none" stroke="#155846" stroke-width="8"/><path fill="#146b5d" d="M20 1Q37 99 126 48Q97-12 20 1M56 203Q61 126 155 137Q150 209 56 203M155 28Q225 178 256 57Q240 28 155 28M203 157Q297 111 282 236Q217 213 203 157M305 69Q385 48 390 131Q330 135 305 69"/><path fill="#1d433c" d="M260 38Q342 34 333-43Q261-33 260 38M16 244Q132 157 183 249M313 241Q340 162 429 174V243" /><use href="#fruit" transform="translate(81 109) rotate(22)"/><use href="#fruit" transform="translate(180 174) rotate(-49)"/><use href="#fruit" transform="translate(298 138) rotate(-28)"/>',
    ),
  },
  {
    title: '蓝色潮汐',
    height: 326,
    src: print(
      326,
      '#acd4ef',
      '<circle cx="116" cy="105" r="68" fill="#fff6cf"/><path d="M0 182Q99 224 211 149T400 98V326H0Z" fill="#356ec7"/><path fill="#133f99" d="M0 205Q71 184 181 200T400 86V326H0Z"/><g fill="none" stroke="#f1f9ff" stroke-width="2.5">' +
        grainLines +
        '</g><path fill="#112e70" d="M0 226Q130 171 219 258T400 234V326H0Z"/><path fill="none" stroke="#719edc" stroke-width="3" d="M-5 248Q118 183 230 292M-5 264Q118 199 230 308M-5 280Q118 215 230 324M-5 296Q118 231 230 340M-5 312Q118 247 230 356"/><path d="M62 171L120 78V171M128 107L159 171H128Z" fill="#fa6b45"/><path d="M58 175H169L150 187H83ZM269 59q15-3 30 10q9-16 32-16l-32 26ZM222 87q11 0 20 8q9-13 25-12l-25 21Z" fill="#1c326a"/>',
    ),
  },
  {
    title: '春日花信',
    height: 238,
    src: print(
      238,
      '#f9d0ca',
      '<defs>' +
        flower +
        '</defs><path fill="#185444" d="M40 260Q0 129 131 184Q126 96 188 4Q211 114 146 213L289 65Q272 162 157 226Q230 183 421 160L400 238Z"/><use href="#flower" color="#eb482c" transform="translate(74 84) rotate(14) scale(1.23)"/><use href="#flower" color="#fc7a31" transform="translate(243 167) scale(.85)"/><use href="#flower" color="#c83253" transform="translate(331 68) rotate(-23) scale(1.32)"/>',
    ),
  },
]

const supplies = [
  { name: '宣纸', count: 6 },
  { name: '墨辊', count: 2 },
  { name: '椴木板', count: 3 },
]
const guide = ['选一幅版画', '裁剪封面', '安排体验', '手写落款', '邀请函已完成']
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const coverStyle = { display: 'block', width: '100%', borderRadius: 12 }
async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
export default function PrintWorkshop() {
  const [stage, setStage] = useState(0)
  const [image, select] = useState(artwork[0])
  const [title, write] = useState('周末木刻体验课')
  const [cover, setCover] = useState('')
  const [range, update] = useState<TimeRange>(['14:00', '16:30'])
  const [venue, locate] = useState('河畔工坊')
  const [kit, edit] = useState(supplies)
  const [editing, setEditing] = useState(false)
  const [ready, loaded] = useState(false)
  const [ink, sign] = useState<SignatureStroke[]>([])
  const [invitation, setInvitation] = useState('')
  const [busy, working] = useState(false)
  const [failed, report] = useState(false)
  const pad = useRef<SignaturePadHandle>(null)
  const crop = useRef<ImageCropperHandle>(null)
  const header = useRef<HTMLHeadingElement>(null)
  function go(n: number) {
    if (n === 0) loaded(false)
    report(false)
    setStage(n)
    header.current?.focus({ preventScroll: true })
  }
  const total = kit.reduce((sum, item) => sum + item.count, 0)
  const time = range.join(' – ')
  async function finish() {
    const signature = pad.current?.toDataURL()
    if (!signature) return
    working(true)
    try {
      const [art, author] = await Promise.all([loadImage(cover), loadImage(signature)])
      const canvas = document.createElement('canvas')
      canvas.width = 960
      canvas.height = 960
      const c = canvas.getContext('2d')!
      c.fillStyle = '#fff9ef'
      c.fillRect(0, 0, 960, 960)
      c.drawImage(art, 0, 0, 960, 480)
      c.fillStyle = '#b74022'
      c.font = 'bold 25px sans-serif'
      c.fillText('木  刻  版  画     /     邀  请  函', 56, 549)
      c.fillStyle = '#192d39'
      c.font = 'bold 60px serif'
      c.fillText(title.trim(), 54, 648, 846)
      c.font = '34px sans-serif'
      c.fillText(venue + '    ·    ' + time, 56, 720)
      c.fillStyle = '#c6baab'
      c.fillRect(56, 766, 848, 2)
      c.fillStyle = '#5a5250'
      c.font = '26px sans-serif'
      c.fillText('已备材料', 56, 834)
      c.fillText(kit.map((k) => k.name + ' × ' + k.count).join('   '), 56, 890, 485)
      const scale = Math.min(364 / author.width, 168 / author.height)
      c.drawImage(
        author,
        904 - author.width * scale,
        864 - (author.height * scale) / 2,
        author.width * scale,
        author.height * scale,
      )
      setInvitation(canvas.toDataURL('image/png'))
      go(4)
    } catch {
      report(true)
    } finally {
      working(false)
    }
  }
  function next() {
    if (stage === 1) {
      const data = crop.current?.toDataURL()
      if (!data) {
        report(true)
        return
      }
      setCover(data)
    }
    if (stage === 3) void finish()
    else if (stage === 4) {
      const a = document.createElement('a')
      a.href = invitation
      a.download = '版画工坊邀请函.png'
      a.click()
    } else go(stage + 1)
  }
  return (
    <Card className="print-workshop" style={stack}>
      <style>{`
 .print-workshop button{touch-action:manipulation}
 .print-workshop .print-tile {border:none;background:none;color:inherit;font:inherit;font-size:13px;display:grid;gap:7px;padding:0;width:100%;cursor:pointer;text-align:start;border-radius:10px}
 .print-tile .print-scene {overflow:hidden;border-radius:10px;position:relative;display:block}
 .print-tile img{width:100%;height:auto;display:block}
 .print-tile .print-check{display:grid;place-items:center;width:20px;height:20px;background:var(--yuani-primary);color:white;border-radius:50%;box-shadow:0 0 0 2px white;position:absolute;top:9px;right:9px;opacity:0;transform:scale(.65)}
 .print-tile[aria-pressed=true] .print-check{opacity:1;transform:scale(1)}
 .print-tile[aria-pressed=true] .print-scene{box-shadow:0 0 0 2px white,0 0 0 4px var(--yuani-primary)}
 .print-tile[aria-pressed=true] strong{color:var(--yuani-primary)}
 @media(prefers-reduced-motion:no-preference){
 .print-workshop .print-step{animation:print-lift .42s cubic-bezier(.2,.8,.2,1)}
 .print-workshop .print-step.done{animation:print-arrive .6s cubic-bezier(.2,.85,.3,1)}
 .print-tile img,.print-tile .print-check,.print-tile .print-scene{transition:transform .42s cubic-bezier(.18,.84,.2,1.14),opacity .22s,box-shadow .24s}
 .print-tile:hover img {transform:scale(1.055)}
 .print-tile:active img{transform:scale(1.015)}
 .print-track{transition:width .4s cubic-bezier(.2,.8,.2,1)}
 @keyframes print-lift{from{opacity:0;transform:translateY(10px)}}
 @keyframes print-arrive{from{opacity:0;transform:perspective(850px) rotateX(-9deg) rotate(-2deg) translateY(14px) scale(.94)}}
 }
 `}</style>
      <header style={{ ...row, gap: 9 }}>
        <Palette color="var(--yuani-primary)" size={20} aria-hidden />
        <h3 ref={header} tabIndex={-1} style={{ fontSize: 17, margin: 0, outline: 'none' }}>
          版画工坊
        </h3>
        <span style={{ ...muted, marginLeft: 'auto' }} aria-live="polite">
          {guide[stage]}
        </span>
      </header>
      <div style={{ height: 4, background: 'var(--yuani-border)', borderRadius: 8 }}>
        <div
          className="print-track"
          style={{
            background: 'var(--yuani-primary)',
            height: 4,
            width: (stage + 1) * 20 + '%',
            borderRadius: 8,
          }}
        />
      </div>
      {stage > 0 && (
        <div className="print-step" style={{ ...stack, display: stage === 1 ? 'grid' : 'none' }}>
          <ImageCropper
            ref={crop}
            src={image.src}
            alt={image.title}
            aspect={2}
            outputWidth={960}
            onReadyChange={loaded}
          />
          <Input mode="group" aria-label="活动名称" before="标题">
            <Input
              aria-label="活动标题"
              value={title}
              maxLength={14}
              onChange={(e) => write(e.currentTarget.value)}
            />
          </Input>
        </div>
      )}
      <div
        className={'print-step' + (stage === 4 ? ' done' : '')}
        key={stage}
        style={{ ...stack, display: stage === 1 ? 'none' : 'grid' }}
      >
        {stage === 0 && (
          <Masonry columns={2} gap={16}>
            {artwork.map((art, i) => (
              <button
                type="button"
                key={art.title}
                className="print-tile"
                onClick={() => select(art)}
                aria-pressed={image === art}
              >
                <span className="print-scene">
                  <img width={400} height={art.height} src={art.src} alt="" />
                  <span className="print-check">
                    <Check size={14} aria-hidden strokeWidth={3} />
                  </span>
                </span>
                <strong>
                  <span style={{ ...muted, marginRight: 7, fontSize: 11 }}>0{i + 1}</span>
                  {art.title}
                </strong>
              </button>
            ))}
          </Masonry>
        )}
        {stage === 2 && (
          <>
            <Radio
              mode="group"
              aria-label="活动场地"
              options={['河畔工坊', '山野画室']}
              value={venue}
              onChange={locate}
              variant="card"
            />
            <TimePicker
              mode="range"
              aria-label="活动时段"
              minuteStep={15}
              min="08:00"
              max="21:00"
              clearable={false}
              value={range}
              onChange={(r) => {
                if (r) update(r)
              }}
            />
            <Table
              mode="editable"
              aria-label="材料用量"
              density="compact"
              rows={kit}
              onChange={edit}
              onEditingChange={setEditing}
              rowKey={(r) => r.name}
              columns={[
                { key: 'name', title: '准备材料' },
                {
                  key: 'count',
                  title: '数量',
                  editable: true,
                  validate: (s) => (/^([1-9]|[1-9]\d)$/.test(s) ? undefined : '请输入 1 至 99 的整数'),
                },
              ]}
            />
            <Table<{ name: string; count: number }>
              mode="tree"
              aria-label="材料清单"
              density="compact"
              rows={[{ name: '材料包', count: total }]}
              getChildren={(node) => (node.name === '材料包' ? kit : undefined)}
              rowKey={(r) => r.name}
              columns={[
                { key: 'name', title: '打包清单', render: (r) => r.name },
                { key: 'count', title: '件数', render: (r) => r.count },
              ]}
            />
          </>
        )}
        {stage === 3 && (
          <>
            <img src={cover} style={coverStyle} alt={image.title + '封面'} />
            <strong style={{ fontSize: 18, overflowWrap: 'anywhere' }}>{title}</strong>
            <div style={{ ...row, ...muted, gap: 8 }}>
              <MapPin size={15} aria-hidden />
              {venue}
              <Clock3 size={15} aria-hidden />
              {time}
            </div>
            <SignaturePad
              height={120}
              aria-label="邀请函落款"
              ref={pad}
              placeholder="写下昵称，或画个小图案"
              onChange={sign}
              defaultValue={ink}
              disabled={busy}
            />
            <small style={muted}>笔迹只用于本地制图，请勿填写真实签名。</small>
          </>
        )}
        {stage === 4 && (
          <img
            src={invitation}
            style={coverStyle}
            alt={title + '，' + venue + '，' + time + '，材料 ' + total + ' 件，含手写落款'}
          />
        )}
      </div>
      {failed && <span role="alert">图片处理失败，请重试。</span>}
      <div style={{ ...row, gap: 10 }}>
        {stage === 0 ? (
          <span style={{ ...muted, marginRight: 'auto' }}>已选 · {image.title}</span>
        ) : (
          <Button disabled={busy || editing} variant="secondary" onClick={() => go(stage - 1)}>
            <ArrowLeft size={15} aria-hidden />
            上一步
          </Button>
        )}
        {stage === 4 && (
          <Button
            variant="secondary"
            onClick={() => {
              sign([])
              setInvitation('')
              setCover('')
              go(0)
            }}
          >
            再做一张
          </Button>
        )}
        <Button
          style={{ marginLeft: 'auto' }}
          disabled={
            busy || editing || (stage === 1 && (!title.trim() || !ready)) || (stage === 3 && !ink.length)
          }
          onClick={next}
        >
          {['裁剪封面', '安排体验', '手写落款', '生成邀请函', '下载邀请函'][stage]}
          {stage === 4 ? <Download size={16} aria-hidden /> : <ArrowRight size={16} aria-hidden />}
        </Button>
      </div>
    </Card>
  )
}
