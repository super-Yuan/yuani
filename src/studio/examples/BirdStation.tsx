import { useId, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bird,
  BookOpen,
  ChartGantt,
  Columns3,
  Feather,
  FileDown,
  MapPin,
  Moon,
  Sun,
  Waypoints,
  Wind,
} from 'lucide-react'
import {
  Card,
  Button,
  Segmented,
  DragLayout,
  Resizable,
  Kanban,
  GanttChart,
  Flowchart,
  MindMap,
  MarkdownEditor,
  FilePreview,
  type FlowNode,
  type FlowEdge,
  type MindNode,
} from '../../lib/Primitives.tsx'

function Crane() {
  return (
    <g>
      <path d="M -9 1 L -73 10 M -15 5 L -66 14" stroke="#213642" strokeWidth="2" strokeLinecap="round" />
      <path d="M-24 2 Q-40 -18 -43 -34 L-68 -63 Q-37 -61 -22 -43 L7 -6Z" fill="#b4d0d3" />
      <path
        d="M-47 -39 Q-60 -46 -75 -67 L-64 -62 L-65 -67 L-55 -61 L-58 -67 L-42 -55 L-29 -49Z"
        fill="#204053"
      />
      <path
        d="M-48 10 Q-26 -6 -17 -7 Q13 -17 32 -7 C47 -8 68 -16 81 -19 Q88 -27 99 -18 L94 -14 C83 -15 56 -5 31 1 Q-3 13 -29 6Z"
        fill="#fffdf0"
      />
      <path d="M11 5 Q43 -3 78 -16 L88 -19 L98 -16 Q98 -12 89 -13 Q68 -11 46 -2 Q35 3 11 5" fill="#233b49" />
      <path d="M96 -18 L124 -15 L95 -15" fill="#ab582e" />
      <path d="M82 -20 Q88 -27 97 -19 Q89 -22 82 -18" fill="#dc593f" />
      <circle cx="92" cy="-18" r="1.55" fill="#18323a" />
      <g className="nest-wing">
        <path
          d="M20 -5 C-4 -21 2 -65 -19 -74 C-42 -83 -74 -75 -100 -53 Q-56 -64 -51 -45 Q-46 -29 -29 -7 Q-4 8 20 -5"
          fill="#fffef2"
        />
        <path
          d="M-68 -71 Q-80 -72 -111 -48 L-91 -54 L-109 -43 L-85 -48 L-100 -38 L-77 -43 L-86 -34 L-67 -40 L-73 -33 L-52 -40 L-54 -32 L-39 -43 Q-51 -52 -52 -65Z"
          fill="#1d3b48"
        />
        <path
          d="M-40 -66 Q-36 -33 -13 -18 Q-29 -41 -30 -64 M-50 -57 Q-47 -35 -25 -24 Q-36 -32 -40 -56 M-24 -68 Q-15 -33 0 -23 Q-12 -41 -14 -63"
          fill="#daebe5"
        />
      </g>
    </g>
  )
}

export function Marsh({ dusk }: { dusk: boolean }) {
  const key = useId()
  const [sky, light, hill, island, lake, leaf, shade] = dusk
    ? ['#32477a', '#eeaaa0', '#a47c98', '#5d6989', '#426177', '#233857', '#112748']
    : ['#83d6d6', '#ffedbf', '#9cc6b0', '#379398', '#57b4ad', '#135861', '#0a3945']
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 600 204"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={dusk ? '薄暮的鹤群' : '晨光里的鹤群'}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={key + 'sky'} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <linearGradient id={key + 'lake'} x2="0" y2="1">
          <stop stopColor={light} />
          <stop offset=".74" stopColor={lake} />
        </linearGradient>
        <linearGradient id={key + 'mist'} x2=".85" y2=".1">
          <stop stopColor={shade} stopOpacity=".88" />
          <stop offset="1" stopColor={shade} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 0H600V130H0Z" fill={'url(#' + key + 'sky)'} />
      <circle cx="368" cy="84" r="61" fill="#fff1bf" opacity=".22" />
      <circle cx="368" cy="84" r="47" fill={dusk ? '#ffe0b0' : '#fffbd1'} />
      <g className="nest-clouds" opacity=".64" fill="#fffce4">
        <path d="M25 41Q65 38 79 31Q89 24 120 30Q151 6 176 34Q198 31 209 40H244L239 42Z M307 66Q336 65 352 61 Q390 58 420 67H305Z M459 28H530Q547 5 568 22Q589 20 608 32H495Z" />
      </g>
      <path
        d="M0 85L52 63L87 74L139 56L192 82L225 75L294 103L370 111L461 76L484 86L563 52L610 70V134H0Z"
        fill={hill}
      />
      <path d="M0 85Q92 70 179 106T324 111Q379 121 480 98L543 82L600 88V132H0Z" fill={island} />
      <path d="M0 116H600V208H0Z" fill={'url(#' + key + 'lake)'} />
      <path
        d="M0 110Q120 90 214 114L272 126L209 131L129 129L67 142L0 141Z M600 91Q543 102 464 114L419 120L549 127L600 132Z"
        fill={leaf}
      />
      <g className="nest-ripples" fill="#fff7d0">
        {Array.from({ length: 22 }, (_, i) => (
          <rect
            key={i}
            x={300 + ((i * 37) % 104)}
            y={119 + i * 3.6}
            width={12 + ((i * 17) % 43)}
            height={1 + (i % 3) * 0.6}
            rx={2}
          />
        ))}
      </g>
      <g stroke={shade} strokeWidth={2} fill="none" strokeLinecap="round">
        <path d="M168 66q8 -3 13 2q2 -7 9 -10M203 48q6 -2 10 2q2 -5 7 -5M226 65q6 -1 9 4q3 -5 8 -7" />
      </g>
      <path
        fill={leaf}
        d="M0 128Q119 141 163 172Q218 191 332 184L289 204H0Z M600 121Q574 151 493 155L525 160L392 201L600 209Z"
      />
      <g className="nest-flock">
        <g transform="translate(449 96) scale(.9)">
          <g className="nest-flight">
            <Crane />
          </g>
        </g>
        <g transform="translate(307 82) scale(.45)">
          <g className="nest-flight nest-second">
            <Crane />
          </g>
        </g>
      </g>
      <path fill={shade} d="M0 154Q86 143 178 195L311 204H0Z M388 204Q490 191 527 164Q561 145 600 151V204Z" />
      {[0, 1].map((n) => (
        <g key={n} transform={n ? 'translate(600 0) scale(-1 1)' : ''} fill={shade}>
          {Array.from({ length: 17 }, (_, i) => (
            <g
              key={i}
              transform={
                'translate(' +
                i * 5 +
                ' ' +
                (171 + (i % 6) * 6) +
                ') rotate(' +
                (((i * 13) % 46) - 18) +
                ') scale(' +
                (1 - i * 0.04) +
                ')'
              }
            >
              <path d="M0 25Q-7 -28 -2 -76Q-2 -24 4 20Q5 -36 22 -44Q9 -23 4 25Z" />
              {i % 3 === 1 && (
                <rect x="-5" y="-82" width="5" height="23" rx="3" fill={dusk ? '#f3ac85' : '#cb8843'} />
              )}
            </g>
          ))}
        </g>
      ))}
      <path d="M0 0H400V204H0Z" fill={'url(#' + key + 'mist)'} />
    </svg>
  )
}

const css = `
.nest{container:nest / inline-size}
.nest-icon{display:grid;place-items:center;color:#11685e;background:#e1f3e9;border-radius:10px;width:34px;height:34px}
.nest-habitat{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:1fr;opacity:1}
.nest-habitat[inert]{grid-template-rows:0fr;opacity:0;margin-bottom:-14px;visibility:hidden}
.nest-habitat>div{min-width:0;min-height:0;overflow:clip;overflow-clip-margin:4px}
.nest-frame.yuani-resizable{padding:0}
.nest-frame .yuani-resize-frame{box-shadow:none;border-radius:12px}
.nest-frame .yuani-resize-base{padding-bottom:10px}
.nest-scene,.nest-art{position:relative;overflow:hidden;height:100%;width:100%;color:white}
.nest-scene{background-color:#97cabe;container:marsh / size}
.nest-art:after{content:"";position:absolute;inset:0;background:linear-gradient(30deg,rgba(7,36,47,.78),transparent 52%)}
@container marsh (aspect-ratio < 5/2){.nest-flock{transform:translate(32px,8px) scale(.75)}}
@container marsh (aspect-ratio < 9/5){.nest-flock{transform:translate(68px,25px) scale(.6)}}
@container marsh (aspect-ratio < 6/5){.nest-flock{transform:translate(121px,40px) scale(.45)}}
@container marsh (aspect-ratio > 7/2){.nest-flock{transform:translate(60px,25px) scale(.8)}}
.nest-sky{display:flex;gap:6px;align-items:center;position:absolute;top:14px;left:16px;background:#112d37a3;color:white;border-radius:40px;border:1px solid #ffffff45;padding:7px 12px;font-size:12px;line-height:1.4;cursor:pointer}
.nest-sky:hover{background:#12343a}
.nest-sky:focus-visible{outline:2px solid white;outline-offset:3px}
.nest-place{position:absolute;bottom:16px;left:20px;font-size:12px;text-shadow:0 1px 4px #0e2c33}
.nest-place div{display:flex;align-items:center;gap:5px;font-size:19px;letter-spacing:.035em;font-weight:580;margin-bottom:3px}
.nest-panel,.nest-tile{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);min-width:0}
.nest-tile{font:inherit;color:inherit;gap:8px;cursor:pointer;width:100%;height:100%;text-align:start;background:none;border:0;padding:0 2px;align-content:space-between}
.nest-tile>div:first-child{min-height:36px}
.nest-tile:hover{color:var(--yuani-primary)}
.nest-tile:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:3px;border-radius:6px}
.nest-num{font-size:25px;line-height:1.25;font-weight:630;letter-spacing:-.025em;font-variant-numeric:tabular-nums}
.nest-num small{font-size:15px;color:var(--yuani-muted)}
.nest .yuani-tile:has(.nest-tile:hover){border-color:#86c4b5}
.nest .yuani-segmented[data-block=true] button{padding-inline:7px}
@container nest (max-width:390px){
 .nest .nest-icon{display:none}
 .nest .yuani-segmented[data-block=true]{flex-wrap:wrap}
 .nest .yuani-segmented[data-block=true] button{flex:1 1 27%}
 .nest .yuani-segmented[data-block=true]::before{display:none}
 .nest .yuani-segmented[data-block=true] button[aria-checked=true]{background:var(--yuani-surface);box-shadow:var(--yuani-shadow)}
 .nest-place{left:12px;bottom:12px}
 .nest-sky{left:10px;top:10px}
 .nest-place span{font-size:11px}
}
@media(prefers-reduced-motion:no-preference){
 .nest-panel,.nest-art,.nest-num{animation:nest-appear .42s var(--yuani-ease-out) both}
 .nest-habitat{transition:grid-template-rows .42s var(--yuani-ease-out),margin-bottom .42s var(--yuani-ease-out),opacity .26s,visibility .4s}
 .nest-habitat[inert] *{animation-play-state:paused}
 .nest-flight{animation:nest-drift 5s ease-in-out infinite alternate}
 .nest-second,.nest-second .nest-wing{animation-delay:-1.2s}
 .nest-wing{transform-origin:8px -2px;animation:nest-beat 3.2s ease-in-out infinite}
 .nest-ripples,.nest-clouds{animation:nest-current 4s ease-in-out infinite alternate}
 .nest-clouds{animation-duration:16s}
 .nest-sky,.nest-tile svg{transition:transform .32s var(--yuani-ease-out),background-color .22s}
 .nest-sky:active{transform:scale(.95)}
 .nest-tile:hover svg[width="14"]{transform:translateX(3px)}
 .nest-plot{stroke-dasharray:150;animation:nest-trace 1.3s var(--yuani-ease-out)}
 @keyframes nest-appear{from{opacity:0;transform:translateY(6px)}}
 @keyframes nest-trace{from{stroke-dashoffset:150}}
 @keyframes nest-current{to{transform:translateX(13px);opacity:.58}}
 @keyframes nest-drift{from{transform:translate(-7px,4px)}to{transform:translate(8px,-4px)}}
 @keyframes nest-beat{0%,68%,100%{transform:rotate(-3deg)}32%{transform:rotate(-13deg) scaleY(.76)}}
}`

const tabs = ['观测台', '看板', '排期', '路线', '图鉴', '手记']
const columns = [
  { id: '待办', title: '待办', color: '#db9457' },
  { id: '在途', title: '在途', color: '#387ac5' },
  { id: '完成', title: '完成', color: '#169580' },
]
const tasks = [
  {
    id: 'watch',
    title: '鸟群计数',
    start: '2027-03-16',
    duration: 3,
    column: '待办',
    owner: '于野',
    color: '#297d9b',
  },
  {
    id: 'water',
    title: '潮位测量',
    start: '2027-03-14',
    duration: 3,
    column: '在途',
    owner: '林晓',
    color: '#308678',
  },
  {
    id: 'trail',
    title: '栈道巡护',
    start: '2027-03-13',
    duration: 2,
    column: '完成',
    owner: '沈溪',
    color: '#ba683e',
  },
  {
    id: 'share',
    title: '整理影像',
    start: '2027-03-18',
    duration: 2,
    column: '待办',
    owner: '林晓',
    color: '#8466ac',
  },
]
const route: FlowNode[] = [
  { id: 'base', label: '南湾站', x: 64, y: 96, kind: 'start' },
  { id: 'shoal', label: '浅滩', x: 232, y: 40, icon: <Wind size={15} /> },
  { id: 'hide', label: '观鸟屋', x: 232, y: 152, icon: <Bird size={15} /> },
  { id: 'tower', label: '北岸塔', x: 400, y: 96, kind: 'end' },
]
const connections: FlowEdge[] = [
  { from: 'base', to: 'shoal' },
  { from: 'base', to: 'hide' },
  { from: 'hide', to: 'tower' },
  { from: 'shoal', to: 'tower' },
]
const tree: MindNode = {
  id: 'root',
  label: '南湾湿地',
  children: [
    {
      id: 'wader',
      label: '涉禽',
      children: [
        { id: 'crane', label: '丹顶鹤' },
        { id: 'egret', label: '白鹭' },
      ],
    },
    {
      id: 'duck',
      label: '游禽',
      color: '#c0793d',
      children: [
        { id: 'goose', label: '鸿雁' },
        { id: 'swan', label: '小天鹅' },
      ],
    },
  ],
}
const groups = ['观察记录', '巡护任务', '沿岸路线', '观察手记']
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const style = {
  '--yuani-primary': '#096961',
  '--yuani-primary-hover': '#08554e',
  '--yuani-primary-soft': '#e6f5ef',
  display: 'grid',
  gap: 14,
  gridTemplateColumns: 'minmax(0,1fr)',
  padding: 'clamp(12px,3cqi,22px)',
} as const
function date(s: string) {
  return s.slice(5).replace('-', '/')
}
const initial = '## 南湾的清晨\n\n鹤群从**北岸塔**的方向飞入，低低掠过水面。\n\n> 退潮后再去浅滩复查。'
const hints = [
  '拖动卡片标题调整布局，拉动风景下沿改变取景高度。',
  '拖动任务卡片切换状态，日期会保留。',
  '拖动任务条改日期，拉动右端调整工期。',
  '移动站点，或选中起点后点「连线」再选终点。',
  '选择鸟种记录一次目击，数量和时间会写进手记。',
  '编辑手记，打开简报核对并下载全部记录。',
]
function MiniBird({ count }: { count: number }) {
  return (
    <div style={{ ...row, gap: 5 }}>
      <span className="nest-num" key={count}>
        {count}
      </span>
      <span style={muted}>只</span>
      <svg viewBox="0 0 104 40" width="46%" aria-label="观测趋势" style={{ marginLeft: 'auto' }}>
        <path d="M2 31Q13 32 18 28T33 24T49 26T66 15T87 17L101 6V40H2Z" fill="#d8f2ec" />
        <path
          className="nest-plot"
          d="M2 31Q13 32 18 28T33 24T49 26T66 15T87 17L101 6"
          stroke="#138277"
          strokeWidth={2.7}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="101" cy="6" r="3" fill="#138277" />
      </svg>
    </div>
  )
}

export default function BirdStation() {
  const [section, visit] = useState('观测台')
  const [dusk, setDusk] = useState(false)
  const [rect, resize] = useState({ width: 900, height: 174 })
  const [cards, reorder] = useState(groups)
  const [work, plan] = useState(tasks)
  const [nodes, move] = useState(route)
  const [edges, link] = useState(connections)
  const [selected, choose] = useState('crane')
  const [folded, fold] = useState<string[]>([])
  const [seen, record] = useState({ crane: 16, egret: 28, goose: 19, swan: 9 })
  const [note, write] = useState(initial)
  const [preview, show] = useState(false)
  const done = work.filter((t) => t.column === '完成').length
  const species = tree.children!.flatMap((group) => group.children!)
  const total = Object.values(seen).reduce((a, b) => a + b, 0)
  const current = species.find((item) => item.id === selected)
  const time = dusk ? '17:40' : '06:20'
  const station = (id: string) => route.find((node) => node.id === id)?.label
  const brief = [
    '# 南湾湿地 · 候鸟观察简报',
    '2027 年 3 月 13–20 日 · 第 08 期',
    note.trim(),
    '### 目击记录 · 共 ' + total + ' 只',
    species.map((s) => '- ' + s.label + ' · ' + seen[s.id as keyof typeof seen] + ' 只').join('\n'),
    '### 巡护任务 · 已完成 ' + done + ' / ' + work.length,
    '| 任务 | 组员 | 开始 | 工期 | 状态 |\n| --- | --- | --- | --- | --- |\n' +
      work
        .map((t) => '| ' + [t.title, t.owner, date(t.start), t.duration + ' 天', t.column].join(' | ') + ' |')
        .join('\n'),
    '### 沿岸路线',
    edges.map((e) => '- ' + station(e.from) + ' → ' + station(e.to)).join('\n') || '暂无路线',
  ].join('\n\n')
  function add(delta: number) {
    if (!current) return
    const id = current.id as keyof typeof seen
    record({ ...seen, [id]: seen[id] + delta })
    write(note.trimEnd() + '\n\n- ' + time + ' · ' + current.label + ' +' + delta + ' 只')
  }
  function tile(name: string) {
    const i = groups.indexOf(name)
    return (
      <button type="button" className="nest-tile" onClick={() => visit(tabs[[4, 1, 3, 5][i]])}>
        {i === 0 ? (
          <MiniBird count={total} />
        ) : i === 1 ? (
          <div style={row}>
            <span className="nest-num">
              {done} <small>/ {work.length}</small>
            </span>
            <div style={{ flex: 1, display: 'flex', gap: 4, minWidth: 36 }}>
              {work.map((t, k) => (
                <span
                  key={t.id}
                  style={{
                    flex: 1,
                    height: 9,
                    borderRadius: 6,
                    background: k < done ? '#0a867a' : '#e5efee',
                  }}
                />
              ))}
            </div>
          </div>
        ) : i === 2 ? (
          <div style={row}>
            <Waypoints size={21} color="#c17234" />
            <strong>{edges.length} 段连线</strong>
          </div>
        ) : (
          <div style={row}>
            <BookOpen size={20} color="#586dc6" />
            <strong>{note.trim().length} 字符</strong>
          </div>
        )}
        <div style={{ ...row, ...muted, fontSize: 12, justifyContent: 'space-between' }}>
          <span>
            {
              [
                '4 种水鸟',
                done === work.length
                  ? '全部完成'
                  : work.filter((t) => t.column === '待办').length + ' 项待办',
                '南湾站 → 北岸塔',
                '编辑记录',
              ][i]
            }
          </span>
          <ArrowRight size={14} />
        </div>
      </button>
    )
  }
  const overview = section === '观测台' && !preview
  return (
    <Card className="nest" style={style}>
      <style>{css}</style>
      <div style={row}>
        <span className="nest-icon">
          <Feather size={19} />
        </span>
        <strong style={{ marginRight: 'auto', fontSize: 17, letterSpacing: '-.02em' }}>候鸟观察站</strong>
        <Button onClick={() => show(!preview)} variant={preview ? 'secondary' : 'primary'}>
          {preview ? (
            <>
              <ArrowLeft size={15} />
              返回
            </>
          ) : (
            <>
              <FileDown size={15} />
              简报
            </>
          )}
        </Button>
      </div>
      <div className="nest-habitat" inert={!overview}>
        <div>
          <Resizable
            aria-label="湿地风景"
            axis="y"
            minHeight={128}
            maxHeight={298}
            showSize={false}
            defaultSize={{ width: 900, height: 174 }}
            size={rect}
            onChange={({ height }) => resize({ width: 900, height })}
            className="nest-frame"
          >
            <div className="nest-scene">
              <div key={time} className="nest-art">
                <Marsh dusk={dusk} />
              </div>
              <button className="nest-sky" type="button" onClick={() => setDusk(!dusk)} title="切换观测时段">
                {dusk ? <Moon size={15} /> : <Sun size={16} />}
                {dusk ? '日暮' : '清晨'} · {time}
              </button>
              <div className="nest-place">
                <div>
                  <MapPin size={15} /> 南湾湿地
                </div>
                <span>春季迁徙期 · 03/13 – 03/20</span>
              </div>
            </div>
          </Resizable>
        </div>
      </div>
      {!preview && (
        <Segmented options={tabs} block value={section} onChange={visit} aria-label="观察站分区" />
      )}
      <div className="nest-panel" key={preview ? '预览' : section}>
        {preview ? (
          <FilePreview height={438} file={{ name: '南湾观察简报.md', content: brief }} />
        ) : (
          <>
            {!overview && (
              <div style={row}>
                {section === '看板' ? (
                  <Columns3 size={17} />
                ) : section === '排期' ? (
                  <ChartGantt size={17} />
                ) : section === '路线' ? (
                  <Waypoints size={17} />
                ) : section === '图鉴' ? (
                  <Bird size={17} />
                ) : (
                  <BookOpen size={17} />
                )}
                <strong style={{ marginRight: 'auto' }}>
                  {['', '巡护任务', '三月排期', '沿岸路线', '观察图鉴', '观察手记'][tabs.indexOf(section)]}
                </strong>
                <span style={muted}>
                  {section === '图鉴'
                    ? '累计 ' + total + ' 只'
                    : section === '路线'
                      ? edges.length + ' 段连线'
                      : section === '手记'
                        ? '本期记录'
                        : '已完成 ' + done + ' / ' + work.length}
                </span>
              </div>
            )}
            {overview && (
              <DragLayout
                aria-label="观测卡片"
                items={cards}
                onChange={reorder}
                rowKey={(n) => n}
                rowLabel={(n) => n}
                columns={2}
                minColumnWidth={134}
                renderItem={tile}
              />
            )}
            {section === '看板' && (
              <Kanban
                aria-label="巡护看板"
                columns={columns}
                cards={work}
                onChange={plan}
                renderCard={(task) => (
                  <div style={{ display: 'grid', gap: 6 }}>
                    <strong>{task.title}</strong>
                    <span style={{ ...muted, fontSize: 12 }}>
                      {task.owner} · {date(task.start)} 起
                    </span>
                  </div>
                )}
              />
            )}
            {section === '排期' && (
              <GanttChart
                aria-label="巡护排期"
                tasks={work.map((t) => ({
                  ...t,
                  progress: t.column === '完成' ? 100 : t.column === '在途' ? 50 : 0,
                }))}
                onChange={plan}
                startDate="2027-03-13"
                days={8}
                dayWidth={44}
                markerDate="2027-03-14"
              />
            )}
            {section === '路线' && (
              <>
                <Flowchart
                  aria-label="巡护路线"
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={move}
                  onEdgesChange={link}
                  height={260}
                />
                <Button
                  variant="secondary"
                  style={{ justifySelf: 'end' }}
                  onClick={() => {
                    move(route)
                    link(connections)
                  }}
                >
                  还原路线
                </Button>
              </>
            )}
            {section === '图鉴' && (
              <>
                <MindMap
                  aria-label="水鸟分类"
                  height={292}
                  selected={selected}
                  onSelect={choose}
                  root={tree}
                  collapsed={folded}
                  onCollapsedChange={fold}
                />
                <div style={row} aria-live="polite">
                  {current ? (
                    <>
                      <strong style={{ marginRight: 'auto' }}>
                        {current.label} · {seen[current.id as keyof typeof seen]} 只
                      </strong>
                      <Button variant="secondary" onClick={() => add(1)}>
                        + 1 只
                      </Button>
                      <Button onClick={() => add(5)}>+ 5 只</Button>
                    </>
                  ) : (
                    <span>展开分支，选择一个鸟种。</span>
                  )}
                </div>
              </>
            )}
            {section === '手记' && (
              <>
                <MarkdownEditor aria-label="观察手记" value={note} onChange={write} height={254} />
                <span style={muted}>
                  {done} 项任务已完成 · 图鉴已记录 {total} 只水鸟，将随手记一起导出。
                </span>
              </>
            )}
            <div style={{ ...muted, fontSize: 12, lineHeight: 1.8 }}>{hints[tabs.indexOf(section)]}</div>
          </>
        )}
      </div>
    </Card>
  )
}
