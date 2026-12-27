import { useState, useMemo, useRef } from 'react'
import { Trees, Sunrise, Waves } from 'lucide-react'
import {
  Icon,
  Link,
  Button,
  Checkbox,
  Input,
  DatePicker,
  List,
  InfiniteScroll,
  Card,
  Typography,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const places = [
  '白桦林',
  '星野湖',
  '松风谷',
  '青石峡',
  '落霞湾',
  '云杉岭',
  '月牙泉',
  '溪桥',
  '萤火村',
  '山桃坡',
  '小鹿原',
  '霜叶岛',
]
const stations = Array.from({ length: 1200 }, (_, index) => ({
  name:
    places[index % places.length] +
    (index < places.length ? '' : ' ' + String(Math.floor(index / places.length) + 1).padStart(2, '0')) +
    '站',
  code: 'Y' + String(index + 1).padStart(4, '0'),
  scene: index % 3,
}))
type Station = (typeof stations)[number]
const colors = [
  ['#ffdf9f', '#e89f60', '#95ad83', '#34796e', '#164e48', '#adddd3'],
  ['#c8e9fc', '#94c4e2', '#6ca0bf', '#406d98', '#184770', '#9ad5df'],
  ['#fad7cb', '#e79388', '#ae88a1', '#735c87', '#3f355e', '#c0acca'],
]
function Railway({ scene }: { scene: number }) {
  const [sky, far, mid, near, ink, lake] = colors[scene]
  return (
    <svg
      viewBox="0 0 420 148"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      width="100%"
      height="100%"
      style={{ display: 'block' }}
    >
      <rect fill={sky} width="420" height="148" />
      <circle cx="284" cy="44" r="32" fill="#fff7d6" />
      <g fill="none" stroke="#fff9de" opacity=".9" strokeWidth="3" strokeLinecap="round">
        <path d="M24 26h56m-29-7h60M305 30h64m-52 7h30M173 39h44" />
      </g>
      <path d="M0 76L74 12L141 59L190 32L260 72L317 41L375 63L420 26V115H0Z" fill={far} />
      <path d="M18 63L74 12L127 49L83 31L72 38L59 32Z" fill="#fffbdf" opacity=".82" />
      <path d="M0 28L98 67L168 48L260 92L336 39L420 60V111H0Z" fill={mid} />
      <path d="M0 66L62 48L181 89L225 99L337 81L420 23V116H0Z" fill={near} />
      <path fill={lake} d="M0 95H420V148H0Z" />
      <g stroke="#fff4ce" strokeLinecap="round">
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={'M' + (74 + ((i * 37) % 294)) + ' ' + (106 + ((i * 17) % 40)) + 'h' + (8 + ((i * 7) % 32))}
          />
        ))}
      </g>
      <g stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M225 19q6 -1 9 4q2 -6 8 -6M243 30q4 -2 8 2q1 -5 6 -5M200 27q6 -2 8 3q2 -5 7 -5" />
      </g>
      <g fill="#674339">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path
            key={i}
            transform={'translate(' + i * 64 + ' 0)'}
            d="M0 93H64V139H59V126A27 23 0 0 0 5 126V139H0Z"
          />
        ))}
      </g>
      <path d="M0 91H420" stroke="#483638" strokeWidth="6" />
      <g className="local-train">
        {[0, 1, 2].map((i) => (
          <g transform={'translate(' + (82 + i * 70) + ' 65)'} key={i}>
            <rect width="68" height="24" rx="4" fill="#cb3f25" />
            <path fill="#fff2d2" d="M0 4H68V17H0Z" />
            <path d="M1 2H67M5 24H63" stroke="#372f35" strokeWidth="3" />
            {[0, 1, 2, 3, 4].map((j) => (
              <rect x={5 + j * 12} key={j} y="6" width="9" height="8" rx={1.5} fill="#294253" />
            ))}
            <circle cx="10" cy="24" r="3" fill="#27343c" />
            <circle cx="55" cy="24" r="3" fill="#27343c" />
          </g>
        ))}
        <path fill="#263844" d="M292 87V59H316V67H334V57H342V69H347L352 88Z" />
        <path fill="#f55b32" d="M289 57H318V62H289ZM292 79H350V85H292Z" />
        <path fill="#ffda95" d="M298 65H309V74H298Z" />
        {[301, 318, 335].map((x) => (
          <circle key={x} cx={x} cy="87" r={6} fill="#332f33" stroke="#ebaa55" strokeWidth={2} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={i}
            cx={338 - i * 10}
            cy={50 - i * 4}
            rx={4 + i * 1.6}
            ry={3 + i}
            fill="#fff"
            opacity={0.82 - i * 0.11}
          />
        ))}
      </g>
      <path fill={ink} d="M0 67L51 84L95 132L180 148H0ZM420 62L373 116L301 148H420Z" />
      {[8, 32, 52, 75, 352, 377, 391, 413].map((x, i) => (
        <path
          fill={ink}
          key={x}
          transform={
            'translate(' + x + ' 134) scale(' + [1.52, 1.24, 0.8, 0.56, 0.48, 0.9, 1.26, 1.48][i] + ')'
          }
          d="M0-76L-12-45L-7-46L-18-24L-11-26L-25 0H25L11-26L18-24L7-46L12-45Z"
        />
      ))}
    </svg>
  )
}
export default function ValleyTrain() {
  const [stage, go] = useState(0),
    [station, choose] = useState(stations[0]),
    [recommended, switchView] = useState(false)
  const [search, find] = useState(''),
    [limit, extend] = useState(5)
  const [time, change] = useState('2027-05-16T09:30'),
    [people, invite] = useState(['小满']),
    [wishes, adjust] = useState(['靠窗'])
  const guest = useRef<HTMLInputElement>(null)
  const [message, warn] = useState('')
  const filtered = useMemo(
    () => stations.filter((s) => (s.name + s.code).toLowerCase().includes(search.trim().toLowerCase())),
    [search],
  )
  const plan = [
    '山野列车 · 旅行计划',
    '云港站 → ' + station.name,
    '出发时间　' + time.replace('T', ' '),
    '同行人　' + (people.join('、') || '独自出发'),
    '偏好　' + (wishes.join('、') || '不限'),
    '仅作行程规划，不是乘车凭证。',
  ].join('\n')
  function stationRow(option: Station) {
    const selected = option.code === station.code
    return (
      <Button
        className="valley-stop"
        variant="secondary"
        aria-pressed={selected}
        aria-label={'选择' + option.name}
        onClick={() => choose(option)}
      >
        <Icon name={[Trees, Waves, Sunrise][option.scene]} size={18} color={colors[option.scene][4]} />
        <span style={{ flex: 1, textAlign: 'left' }}>{option.name}</span>
        <small style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 400 }}>{option.code}</small>
        {selected ? <Icon name="check" size={15} /> : <span style={{ width: 15 }} />}
      </Button>
    )
  }
  function next() {
    if (stage === 1 && guest.current?.value.trim()) {
      warn('请先按回车添加同行人，或清空输入。')
      guest.current.focus()
      return
    }
    warn('')
    go(stage + 1)
  }
  return (
    <Card style={{ ...stack, gap: 14 }}>
      <style>{`
 .valley-stop.yuani-button{width:calc(100% - 8px);margin:4px;display:flex;border-color:transparent;min-height:40px;gap:8px;padding-inline:10px;box-shadow:none}
 .valley-stop[aria-pressed=true]{background:var(--yuani-primary-soft);color:var(--yuani-primary)}
 .valley-stop:focus-visible{outline-offset:-2px}
 @media(prefers-reduced-motion:no-preference){
 @keyframes valley-enter{from{opacity:0;translate:0 6px}}
 @keyframes train-arrive{from{translate:-210px 0}}
 .valley-detail{animation:valley-enter .36s var(--yuani-ease-out)}
 .local-train{animation:train-arrive 1.15s cubic-bezier(.18,.78,.19,1)}
 }
 `}</style>
      <div style={{ ...row, gap: 8 }}>
        <Icon name="train-front" size={20} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 17, marginRight: 'auto' }}>山野列车</strong>
        <Typography tone="muted" variant="caption">
          {['选择车站', '安排出发', '旅行计划'][stage]}　0{stage + 1} / 03
        </Typography>
      </div>
      <div
        style={{
          width: '100%',
          aspectRatio: '2.55',
          maxHeight: stage === 1 ? 100 : 138,
          borderRadius: 12,
          overflow: 'hidden',
          background: colors[station.scene][0],
        }}
      >
        <Railway key={station.code} scene={station.scene} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between', gap: 6 }}>
        <strong>云港站</strong>
        <div style={{ display: 'flex', alignItems: 'center', color: 'var(--yuani-muted)', flex: 1 }}>
          <span style={{ flex: 1, borderTop: '1px dashed var(--yuani-control-border)' }} />
          <Icon name="arrow-right" size={16} />
        </div>
        <strong role="status">{station.name}</strong>
      </div>
      <div key={stage} className="valley-detail" style={{ ...stack, gap: 12 }}>
        {stage === 0 ? (
          <>
            <Button mode="group" block aria-label="选站方式">
              {['全部车站', '沿线推荐'].map((text, i) => (
                <Button
                  key={text}
                  variant="secondary"
                  aria-pressed={recommended === !!i}
                  onClick={() => switchView(!!i)}
                >
                  {text}
                </Button>
              ))}
            </Button>
            {recommended ? (
              <InfiniteScroll
                aria-label="推荐车站"
                height={154}
                threshold={24}
                hasMore={limit < places.length}
                endMessage="已看完沿线 12 站"
                onLoadMore={async () => {
                  await new Promise((resolve) => setTimeout(resolve, 540))
                  extend((v) => Math.min(places.length, v + 5))
                }}
              >
                {stations.slice(0, limit).map((s) => (
                  <div key={s.code} style={{ height: 48, display: 'grid' }}>
                    {stationRow(s)}
                  </div>
                ))}
              </InfiniteScroll>
            ) : (
              <>
                <Input
                  mode="search"
                  aria-label="搜索车站"
                  placeholder="1,200 站 · 搜名称或编号"
                  value={search}
                  onChange={find}
                  onSearch={() => {
                    if (filtered.length) choose(filtered[0])
                  }}
                />
                <List
                  mode="virtual"
                  key={search}
                  aria-label="全部车站"
                  items={filtered}
                  height={148}
                  itemHeight={48}
                  rowKey={(item) => item.code}
                  renderItem={stationRow}
                  empty="没有匹配的车站，换个关键词试试。"
                />
              </>
            )}
          </>
        ) : stage === 1 ? (
          <>
            <div className="yuani-field">
              出发时间
              <DatePicker
                type="datetime"
                aria-label="出发时间"
                minuteStep={15}
                value={time}
                onChange={change}
              />
            </div>
            <div className="yuani-field">
              同行人 · 回车添加
              <Input
                mode="tags"
                ref={guest}
                aria-label="同行人"
                maxCount={4}
                maxLength={8}
                placeholder="姓名选填"
                value={people}
                onChange={(v) => {
                  invite(v)
                  warn('')
                }}
              />
            </div>
            <div className="yuani-field">
              乘车偏好
              <Checkbox
                mode="group"
                aria-label="乘车偏好"
                options={['靠窗', '安静区', '带单车']}
                value={wishes}
                onChange={adjust}
              />
            </div>
            {message && (
              <Typography role="alert" tone="danger" variant="caption">
                {message}
              </Typography>
            )}
          </>
        ) : (
          <>
            <div
              style={{
                ...stack,
                background: '#fff6de',
                borderRadius: 10,
                padding: 18,
                color: '#47321d',
                gap: 10,
              }}
            >
              <strong style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Icon name="calendar-days" size={17} />
                {time.replace('T', '　')}
              </strong>
              <div style={{ borderTop: '1px dashed #bd995e', paddingTop: 10, overflowWrap: 'anywhere' }}>
                同行人　{people.join('、') || '独自出发'}
              </div>
              <div>偏好　{wishes.join('、') || '不限'}</div>
              <small>仅供行程规划，不可用于乘车。</small>
            </div>
            <div style={{ textAlign: 'center', padding: 6 }}>
              <Link
                href={'data:text/plain;charset=utf-8,' + encodeURIComponent(plan)}
                download="山野列车旅行计划.txt"
                underline="always"
              >
                <Icon name="download" size={15} /> 下载旅行计划
              </Link>
            </div>
          </>
        )}
        <div style={{ ...row, gap: 8 }}>
          {stage > 0 && (
            <Button
              variant="secondary"
              style={{ flexGrow: 1 }}
              onClick={() => {
                go(stage - 1)
                warn('')
              }}
            >
              {stage === 1 ? '返回选站' : '修改计划'}
            </Button>
          )}
          {stage < 2 ? (
            <Button style={{ flexGrow: 1 }} disabled={stage === 1 && !time} onClick={next}>
              {stage === 0 ? '安排出发' : '生成计划'}
              <Icon name="arrow-right" size={15} />
            </Button>
          ) : (
            <Button
              style={{ flexGrow: 1 }}
              onClick={() => {
                go(0)
                find('')
                switchView(false)
              }}
            >
              重选车站
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
