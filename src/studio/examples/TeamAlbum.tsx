import { useState, useLayoutEffect, useRef, useMemo } from 'react'
import { Settings2, Maximize2, Images, Check, FolderOpen } from 'lucide-react'
import {
  Card,
  Button,
  Avatar,
  Badge,
  ImagePreview,
  Input,
  Select,
  Transfer,
  ColorPicker,
  DatePicker,
  Tabs,
  type DateRange,
} from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

function stem(x: number, y: number, angle: number, scale: number, color: string) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path fill="${color}" d="M0 0C-13-61-84-142 6-212C65-141 53-97 0 0Z"/><path d="M0 0Q8-117 3-181" fill="none" stroke="#fcf3aa" opacity=".62" stroke-width="2"/></g>`
}
function bloom(x: number, y: number, scale: number, light: string, shade: string) {
  const petals = Array.from(
    { length: 15 },
    (_, i) =>
      `<path transform="rotate(${i * 24}) scale(1 ${0.96 + 0.075 * Math.sin(i * 10)})" fill="${i % 3 ? light : shade}" d="M-8-14C-14-55-55-104-11-127Q-5-135 3-128C45-133 19-59 10-18Z"/>`,
  ).join('')
  const seeds = Array.from(
    { length: 43 },
    (_, n) =>
      `<circle transform="rotate(${n * 137.5})" cx="${Math.round(4.6 * Math.sqrt(n))}" r="2.5" fill="${n % 2 ? '#f28523' : '#ffe26e'}"/>`,
  ).join('')
  return `<g transform="translate(${x} ${y}) scale(${scale})">${petals}<circle r="35" fill="#ffb321"/>${seeds}</g>`
}
function print(bg: string, art: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="675" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="${bg}"/>${art}
  <g fill="#fffce8" opacity=".55">${Array.from({ length: 92 }, (_, i) => `<circle cx="${(i * 79 + 9) % 600}" cy="${(i * i * 23 + 32) % 450}" r="${i % 3 ? 1 : 2}"/>`).join('')}</g>
 </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
const albumArt = (color: string) => [
  {
    alt: '晴日雏菊',
    src: print(
      color,
      `
 <path d="M117 517Q211 311 128 266M317 487Q269 253 329 167M382 457Q516 376 499 329" fill="none" stroke="#b5db73" stroke-width="8"/>
 ${stem(245, 499, -30, 0.88, '#9ece56')}${stem(274, 492, 33, 1.1, '#0a9885')}${stem(80, 494, -39, 0.9, '#1cad82')}${stem(472, 469, 38, 0.92, '#cfdf5f')}
 ${stem(503, 193, 32, 1.1, '#16a389')}${stem(535, 142, -38, 0.72, '#c5df65')}${stem(97, 88, -50, 0.8, '#74c952')}
 ${bloom(86, 270, 0.8, '#ffe1ba', '#ffbba8')}${bloom(307, 164, 1.16, '#fffcdf', '#fff4c4')}${bloom(477, 329, 0.76, '#ffede8', '#ffccda')}
 `,
    ),
  },
  {
    alt: '黄昏花房',
    src: print(
      '#ffd3c1',
      `
 <circle cx="433" cy="108" r="73" fill="#fff8cd"/>
 <path fill="none" stroke="#086b64" stroke-width="10" d="M295 476Q322 312 174 178M323 458Q330 213 439 176"/>
 ${stem(295, 481, -57, 1.5, '#008163')}${stem(350, 484, 42, 1.36, '#35895c')}${stem(306, 436, -2, 1.1, '#83ae51')}
 <path fill="#ea484c" d="M84 78Q139 84 151 113Q176 75 192 44Q227 88 232 123L282 97Q289 233 199 235Q106 230 84 78"/>
 <path fill="#b92d59" d="M84 78Q146 79 200 225Q109 224 84 78M282 97Q236 130 199 235Q288 217 282 97"/>
 <path fill="#ef5430" d="M365 92Q418 112 421 137Q452 89 489 92L481 146Q497 124 546 115Q504 242 423 223Q365 207 365 92Z"/>
 <path fill="#feb139" d="M368 97Q458 128 423 223Q369 204 368 97"/>
 `,
    ),
  },
  {
    alt: '柠檬树下',
    src: print(
      '#f9efbc',
      `
 <path d="M-20 25Q265 4 385 188T629 288" fill="none" stroke="#23594d" stroke-width="12"/>
 ${stem(367, 184, 40, 1.38, '#146967')}${stem(295, 105, -82, 1.15, '#49965a')}${stem(544, 298, -146, 1.1, '#115858')}${stem(178, 158, -110, 1.2, '#00846e')}${stem(386, 194, 161, 1.04, '#79aa58')}
 <g transform="rotate(-25 242 269)"><ellipse cx="242" cy="269" rx="92" ry="111" fill="#ff991b"/><path d="M165 268Q144 183 223 157Q311 157 322 239Q314 331 247 345Q173 340 165 268" fill="#ffd627"/></g>
 <path fill="#f5a322" d="M418 238C359 192 411 66 510 78C598 105 554 239 470 239L444 254Z"/>
 <ellipse cx="498" cy="142" rx="53" ry="66" transform="rotate(40 498 142)" fill="#ffca1a"/>
 ${bloom(160, 91, 0.37, '#fffefa', '#ffd8cf')}${bloom(378, 325, 0.4, '#ffffff', '#ffdec6')}
 `,
    ),
  },
]
const people = ['苏禾', '顾言', '余夏', '方澄', '蓝音'].map((name, i) => ({
  name,
  value: name,
  label: name,
  key: name,
  tone: (['primary', 'success', 'warning', 'info', 'neutral'] as const)[i],
}))
const folders = [
  {
    value: 'design',
    label: '创意部',
    children: [
      { value: 'print', label: '插画集' },
      { value: 'cover', label: '封面设计' },
    ],
  },
  {
    value: 'shared',
    label: '公共空间',
    children: [
      { value: 'travel', label: '旅行记录' },
      { value: 'photo', label: '摄影集' },
    ],
  },
]
const initial = {
  name: '花间手记',
  folder: 'print',
  range: ['2026-04-05', '2026-04-12'] as DateRange | null,
  theme: '#285DEA',
  members: ['苏禾', '顾言'],
}
export default function TeamAlbum() {
  const [album, save] = useState(initial)
  const works = useMemo(() => albumArt(album.theme), [album.theme])
  const [draft, edit] = useState(initial)
  const [editing, configure] = useState(false)
  const [index, select] = useState(0)
  const [open, preview] = useState(false)
  const [section, page] = useState('details')
  const [saved, mark] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const height = useRef(0)
  const team = people.filter((p) => album.members.includes(p.value))
  const folder = folders.flatMap((x) => x.children).find((x) => x.value === album.folder)
  useLayoutEffect(() => {
    const node = content.current!
    const from = height.current
    const to = node.offsetHeight
    height.current = to
    if (!from || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = node.animate?.(
      [
        { height: from + 'px', overflow: 'clip' },
        { height: to + 'px', overflow: 'clip' },
      ],
      { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => move?.cancel()
  }, [editing, section])
  function close(commit: boolean) {
    if (commit) save({ ...draft, name: draft.name.trim() })
    configure(false)
    mark(commit)
  }
  const details = (
    <div style={{ ...stack, gap: 12 }}>
      <div className="yuani-field">
        相册名称
        <Input
          mode="autocomplete"
          aria-label="相册名称"
          maxLength={24}
          options={['花间手记', '花间漫步', '春日写生', '植物观察室']}
          value={draft.name}
          onChange={(name) => edit({ ...draft, name })}
          emptyText="可直接使用这个名字"
        />
      </div>
      <div className="album-fields">
        <div className="yuani-field">
          存放目录
          <Select
            mode="tree"
            aria-label="存放目录"
            leafOnly
            clearable={false}
            items={folders}
            value={draft.folder}
            onChange={(folder) => edit({ ...draft, folder })}
          />
        </div>
        <div className="yuani-field">
          封面色
          <ColorPicker
            aria-label="封面色"
            value={draft.theme}
            onChange={(theme) => edit({ ...draft, theme })}
          />
        </div>
      </div>
      <div className="yuani-field">
        创作日期
        <DatePicker
          type="daterange"
          aria-label="创作日期"
          value={draft.range}
          onChange={(range) => edit({ ...draft, range })}
        />
      </div>
    </div>
  )
  const members = (
    <Transfer
      aria-label="相册协作"
      titles={['可添加', '协作成员']}
      items={people}
      searchable={false}
      value={draft.members}
      onChange={(members) => edit({ ...draft, members })}
    />
  )
  return (
    <Card style={{ ...stack, containerType: 'inline-size' }}>
      <style>{`
   .album-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}
   .album-fields>div{min-width:0}
   .album-view .yuani-field{font-size:13px;gap:8px}
   .album-grid{display:grid;grid-template-columns:1.65fr 1fr;grid-template-rows:1fr 1fr;gap:6px;aspect-ratio:1.82}
   .album-grid button{position:relative;display:grid;min-width:0;min-height:0;border-radius:10px;border:0;cursor:zoom-in;overflow:hidden;padding:0;background:var(--yuani-canvas)}
   .album-grid button:first-child{grid-row:span 2}
   .album-grid button:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
   .album-grid img{position:absolute;inset:0;object-fit:cover;width:100%;height:100%}
   .album-grid span{position:absolute;display:grid;place-items:center;inset:auto 10px 10px auto;width:30px;height:30px;border-radius:8px;background:#17254080;color:white}
   @container(max-width:330px){.album-fields{grid-template-columns:minmax(0,1fr)}}
   @media(prefers-reduced-motion:no-preference){
    .album-pane{animation:album-show var(--yuani-duration-slow) var(--yuani-ease-out)}
    .album-grid img{transition:scale .48s var(--yuani-ease-out)}
    .album-grid button:hover img,.album-grid button:focus-visible img{scale:1.065}
    .album-grid button:active img{scale:1.02}
    .album-icon{transition:background-color var(--yuani-duration-slow)}
    @keyframes album-show{from{opacity:.2;translate:0 5px}}
   }
  `}</style>
      <div style={{ ...row, flexWrap: 'nowrap', gap: 20 }}>
        <Badge mode="count" count={works.length} tone="primary" aria-label="3 张插画">
          <span
            className="album-icon"
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 42,
              height: 42,
              borderRadius: 12,
              background:
                'color-mix(in srgb,' + (editing ? draft.theme : album.theme) + ' 17%, var(--yuani-surface))',
              color:
                'color-mix(in srgb,' + (editing ? draft.theme : album.theme) + ' 66%, var(--yuani-text))',
            }}
          >
            <Images size={21} aria-hidden />
          </span>
        </Badge>
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong
            style={{
              display: 'block',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              fontSize: 17,
            }}
          >
            {editing ? '相册设置' : album.name}
          </strong>
          <div style={{ ...row, gap: 5, marginTop: 3, fontSize: 12, color: 'var(--yuani-muted)' }}>
            {editing ? (
              '仅修改当前示例'
            ) : (
              <>
                <FolderOpen size={13} aria-hidden />
                {folder?.label}
                {saved && (
                  <span role="status" style={{ color: 'var(--yuani-success-text)' }}>
                    · 已保存
                  </span>
                )}
              </>
            )}
          </div>
        </div>
        <Avatar name="林沐" status="online" size={34} aria-label="相册创建者林沐，在线" />
      </div>
      <div ref={content} className="album-view">
        {editing ? (
          <div className="album-pane" key="edit" style={stack}>
            <Tabs
              variant="segmented"
              aria-label="设置分组"
              value={section}
              onChange={page}
              items={[
                { value: 'details', label: '相册信息', panel: details },
                { value: 'members', label: '协作成员', panel: members },
              ]}
            />
            <div style={row}>
              <Button variant="secondary" onClick={() => close(false)}>
                取消
              </Button>
              <Button style={{ flex: 1 }} disabled={!draft.name.trim()} onClick={() => close(true)}>
                <Check size={16} aria-hidden />
                保存设置
              </Button>
            </div>
          </div>
        ) : (
          <div className="album-pane" key="view" style={stack}>
            <div className="album-grid">
              {works.map(({ alt, src }, i) => (
                <button
                  key={alt}
                  type="button"
                  aria-label={'预览' + alt}
                  onClick={() => {
                    select(i)
                    preview(true)
                  }}
                >
                  <img src={src} alt={alt} draggable={false} />
                  {i === 0 && (
                    <span>
                      <Maximize2 size={15} aria-hidden />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div style={{ ...row, justifyContent: 'space-between' }}>
              <div style={{ ...row, gap: 9 }}>
                {team.length > 0 && <Avatar mode="group" size={30} maxCount={3} items={team} />}
                <span style={{ fontSize: 13 }}>{team.length ? team.length + ' 人协作' : '仅自己'}</span>
              </div>
              <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
                {album.range ? album.range.map((d) => d.replaceAll('-', '.')).join(' – ') : '未设置日期'}
              </span>
            </div>
            <div style={row}>
              <Button
                variant="secondary"
                style={{ flex: '1 0 auto' }}
                onClick={() => {
                  edit(album)
                  page('details')
                  configure(true)
                }}
              >
                <Settings2 size={16} aria-hidden />
                相册设置
              </Button>
              <Button style={{ flex: '1 0 auto' }} onClick={() => preview(true)}>
                <Maximize2 size={15} aria-hidden />
                查看大图
              </Button>
            </div>
          </div>
        )}
      </div>
      <ImagePreview items={works} current={index} onChange={select} open={open} onOpenChange={preview} />
    </Card>
  )
}
