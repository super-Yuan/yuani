import { useState, useEffect, useLayoutEffect, useRef, useId } from 'react'
import { ArrowRight, Check, Download, Mail, Stamp } from 'lucide-react'
import { Card, Button, Input, Calendar, Popover, Alert, Spinner } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
export const stamps = [
  {
    city: '厦门',
    spot: '鼓浪屿',
    sky: '#ffbb8d',
    haze: '#ffecd0',
    sea: '#27aaad',
    deep: '#105479',
    accent: '#ed603e',
  },
  {
    city: '青岛',
    spot: '小麦岛',
    sky: '#83ccf4',
    haze: '#ffefd2',
    sea: '#3397cf',
    deep: '#26428a',
    accent: '#e85747',
  },
  {
    city: '大连',
    spot: '星海湾',
    sky: '#a09ae7',
    haze: '#ffc1ae',
    sea: '#737bc3',
    deep: '#323566',
    accent: '#a63359',
  },
]
const greeting = '风从海面吹来，替我向你问好。'
const marks = { '2026-12-21': '冬至', '2026-12-31': '跨年夜', '2027-01-01': '元旦' }

export function Seaside({
  stamp,
  date,
  note,
}: {
  stamp: (typeof stamps)[number]
  date: string
  note?: string
}) {
  const uid = useId()
  const { city, sky, haze, sea, deep, accent } = stamp
  const lines = note?.split('\n').flatMap((line) => line.match(/.{1,19}/gu) ?? ['']) ?? []
  const h = lines.length ? 238 + lines.length * 27 : 164
  return (
    <svg
      key={city}
      className="sea-print"
      width="100%"
      viewBox={'0 0 420 ' + h}
      role="img"
      aria-label={city + ' · ' + stamp.spot + ' ' + date + (note ? '，' + note : '')}
      style={{ display: 'block', borderRadius: 12 }}
      fontFamily="sans-serif"
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".68" stopColor={haze} />
        </linearGradient>
      </defs>
      <rect width="420" height={h} fill="#fff8ec" />
      <rect width="420" height="164" fill={'url(#' + uid + ')'} />
      <circle cx="158" cy="80" r="38" fill="#fffad7" />
      <path d="M0 41H58L41 44H0ZM126 56H203L224 59H141ZM79 67H143L125 69H75Z" fill="#fff" opacity=".6" />
      <path d="M0 92Q44 69 93 92T203 84T310 89T420 75V111H0" fill={sea} opacity=".36" />
      <path d="M0 95H420V164H0Z" fill={sea} />
      <path
        d="M92 96H233L177 100L193 103L115 105L167 108L146 113L189 116H122L140 112L111 108L142 103L117 100ZM135 120H175L145 124Z"
        fill={haze}
      />
      <path d="M0 79L34 85L54 96L80 101L96 111H0Z" fill={deep} opacity=".8" />
      <g className="sea-sail">
        <path d="M228 69V111H201ZM232 81L249 110H232Z" fill="#fffaf0" />
        <path d="M197 113H253L244 120H205Z" fill={deep} />
        <path d="M228 67L213 71L228 74Z" fill={accent} />
      </g>
      <path d="M0 120Q51 112 124 128T248 126T420 116V164H0Z" fill={deep} opacity=".44" />
      <path
        d="M0 127Q65 119 135 136T255 136T420 121M40 145H79M172 152H212M63 117H79M196 125H215M23 151H39"
        stroke="#fff"
        strokeWidth="2"
        fill="none"
        opacity=".78"
        strokeLinecap="round"
      />
      <path
        d="M0 164V152Q51 133 108 148T221 154L251 148L280 129L322 123L358 102L389 100L420 84V164Z"
        fill={deep}
      />
      <path d="M290 128L322 116L351 110L377 117L345 123L318 136L273 144Z" fill="#fff" opacity=".25" />
      <path d="M314 117L323 40H343L352 117Z" fill="#fffcf0" />
      <path d="M321 55H345L347 71H319ZM317 87H349L351 103H315Z" fill={accent} />
      <rect x="325" y="25" width="16" height="14" fill="#ffe483" stroke={deep} strokeWidth="3" />
      <path
        d="M319 26L333 15L347 26ZM317 37H349V42H317ZM331 60H335V66H331ZM330 93H336V100H330ZM328 117V111A5 5 0 0 1 338 111V117Z"
        fill={deep}
      />
      <path d="M328 30L224 9V56L328 34Z" fill="#fff9cb" opacity=".38" />
      <g transform="translate(54 48) rotate(-14)" stroke={deep} fill="none" opacity=".9">
        <circle r="35" strokeWidth="2" />
        <circle r="30" strokeDasharray="2 2" />
        <path d="M-31 -11H31M-31 11H31M36 -4Q45 -9 54 -4T72 -4M36 3Q45 -2 54 3T72 3M36 10Q45 5 54 10T72 10" />
        <g textAnchor="middle" stroke="none" fill={deep} fontWeight="700">
          <text y="-15" fontSize="9" letterSpacing="1.8">
            POST
          </text>
          <text y="6" fontSize="16" letterSpacing="3">
            {city}
          </text>
          <text y="23" fontSize="10">
            {date.slice(5).replace('-', '.')}
          </text>
        </g>
      </g>
      <path
        className="sea-birds"
        d="M177 20q9 -4 14 4 6 -10 16 -9M215 33q6 -3 11 3 4 -7 11 -6M252 59q4 -2 8 2 3 -5 8 -4"
        fill="none"
        stroke={deep}
        strokeLinecap="round"
        strokeWidth="2.3"
      />
      {note && (
        <g fill={deep}>
          {lines.map((line, i) => (
            <text key={i} x="24" y={202 + i * 27} fontSize="18">
              {line}
            </text>
          ))}
          <path d={'M24 ' + (h - 48) + 'H396'} stroke={sky} strokeDasharray="5 4" />
          <text x="24" y={h - 19} fontSize="14">
            {city} · {stamp.spot}
          </text>
          <text textAnchor="end" x="396" y={h - 19} fontSize="14">
            {date}
          </text>
        </g>
      )}
    </svg>
  )
}

export default function SeaPost() {
  const [stage, setStage] = useState(0),
    [stamp, choose] = useState(stamps[0]),
    [query, search] = useState('')
  const [note, write] = useState(greeting),
    [date, select] = useState('2026-12-21')
  const [pass, password] = useState(''),
    [pin, code] = useState(''),
    [error, warn] = useState(false)
  const pending = stage === 3,
    done = stage === 4
  const options = stamps.filter((item) => (item.city + item.spot).includes(query.trim()))
  const uid = useId()
  const pane = useRef<HTMLDivElement>(null),
    art = useRef<HTMLDivElement>(null)
  const page = pending ? 2 : stage
  const previous = useRef(page)
  const sheet = useRef<HTMLDivElement>(null)
  const fromHeight = useRef(0)
  function go(next: number) {
    fromHeight.current = sheet.current?.offsetHeight ?? 0
    setStage(next)
  }
  useLayoutEffect(() => {
    const el = pane.current
    const card = sheet.current
    if (!el || !card || previous.current === page) return
    const direction = page > previous.current ? 1 : -1
    previous.current = page
    el.focus({ preventScroll: true })
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const timing = { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }
      const resize = card.animate?.(
        [{ height: fromHeight.current + 'px' }, { height: card.offsetHeight + 'px' }],
        timing,
      )
      el.animate?.(
        [
          { transform: 'translateX(' + direction * 14 + 'px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        timing,
      )
      return () => resize?.cancel()
    }
  }, [page])
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      password('')
      code('')
      go(4)
    }, 1180)
    return () => clearTimeout(timer)
  }, [pending])
  function save() {
    const svg = art.current?.querySelector('svg')
    if (!svg) return
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('width', '840')
    copy.setAttribute('height', String(svg.viewBox.baseVal.height * 2))
    const file = new Blob([new XMLSerializer().serializeToString(copy)], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const link = document.createElement('a')
    link.download = stamp.city + '明信片.svg'
    link.href = URL.createObjectURL(file)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <Card
      ref={sheet}
      className="sea-post"
      style={{ ...stack, alignContent: 'start', overflow: 'clip', boxSizing: 'border-box' }}
    >
      <style>{`
 .sea-post{container-type:inline-size}
 .sea-date{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;text-align:center}
 @container(max-width:300px){.sea-date>span{grid-area:1 / 1 / 2 / 4}.sea-date>button:last-of-type{grid-column:3}}
 @media(prefers-reduced-motion:no-preference){
 .sea-post .yuani-alert{transition-property:opacity}
 .sea-print{animation:sea-develop .48s var(--yuani-ease-out)}
 .sea-sail{transform-origin:222px 119px;animation:sea-sway 3.8s ease-in-out infinite alternate}
 .sea-birds{animation:sea-soar 5.2s ease-in-out infinite alternate}
 @keyframes sea-develop{from{opacity:.45;transform:translateY(4px) scale(.985)}}
 @keyframes sea-sway{from{transform:translate(-6px,-1px) rotate(-2deg)}to{transform:translate(6px,1px) rotate(3deg)}}
 @keyframes sea-soar{to{transform:translate(8px,5px)}}
 }`}</style>
      <div style={{ ...row, gap: 9 }}>
        <Mail size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 17, marginRight: 'auto' }}>海风邮局</strong>
        {stage === 0 ? (
          <Popover
            title="选择邮戳"
            onOpenChange={() => search('')}
            content={(close) => (
              <div style={{ ...stack, gap: 10 }}>
                <Input
                  mode="search"
                  aria-label="搜索邮戳"
                  placeholder="搜索城市或海岸"
                  value={query}
                  onChange={search}
                  onSearch={() => {
                    if (options.length === 1) {
                      choose(options[0])
                      close()
                    }
                  }}
                />
                {options.map((item) => (
                  <Button
                    variant="secondary"
                    key={item.city}
                    onClick={() => {
                      choose(item)
                      close()
                    }}
                  >
                    <span
                      aria-hidden
                      style={{ background: item.sea, width: 12, height: 12, borderRadius: '50%' }}
                    />
                    {item.city} · {item.spot}
                    {stamp === item && <Check aria-label="已选" size={15} />}
                  </Button>
                ))}
                {!options.length && <span role="status">未找到邮戳，请换个关键词。</span>}
              </div>
            )}
          >
            <Button variant="secondary">
              <Stamp size={16} aria-hidden />
              换邮戳
            </Button>
          </Popover>
        ) : (
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
            {stamp.city} · {stamp.spot}
          </span>
        )}
      </div>
      {page !== 1 && (
        <div ref={art}>
          <Seaside stamp={stamp} date={date} note={done ? note.trim() : undefined} />
        </div>
      )}
      <div
        key={page}
        ref={pane}
        role="group"
        aria-label={['撰写明信片', '选择纪念日期', '模拟封缄', '', '明信片已生成'][page]}
        tabIndex={-1}
        style={{ ...stack, outline: 'none' }}
      >
        {page === 0 ? (
          <>
            <div className="yuani-field">
              <label htmlFor={uid}>明信片寄语</label>
              <Input
                mode="textarea"
                id={uid}
                autoSize
                rows={2}
                maxRows={4}
                maxLength={64}
                showCount
                placeholder="写一句想说的话"
                value={note}
                onChange={write}
              />
            </div>
            <div style={row}>
              <span style={{ marginRight: 'auto', color: 'var(--yuani-muted)' }}>
                {stamp.city} · {stamp.spot}
              </span>
              <Button disabled={!note.trim()} onClick={() => go(1)}>
                选择日期
                <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
          </>
        ) : page === 1 ? (
          <>
            <Calendar
              aria-label="纪念日期"
              min="2026-12-01"
              max="2027-01-31"
              marks={marks}
              value={date}
              onChange={select}
            />
            <div className="sea-date">
              <Button variant="secondary" onClick={() => go(0)}>
                上一步
              </Button>
              <span style={{ fontSize: 13 }} aria-live="polite">
                {date.slice(5).replace('-', ' 月 ')} 日 {marks[date as keyof typeof marks]}
              </span>
              <Button onClick={() => go(2)}>选好日期</Button>
            </div>
          </>
        ) : done ? (
          <>
            <Alert tone="success" title="明信片已生成">
              这张卡片仅保存在当前页面，可下载到本地。
            </Alert>
            <div style={{ ...row, justifyContent: 'space-between' }}>
              <Button
                variant="secondary"
                onClick={() => {
                  write('')
                  go(0)
                }}
              >
                再写一张
              </Button>
              <Button onClick={save}>
                <Download size={15} aria-hidden />
                下载明信片
              </Button>
            </div>
          </>
        ) : (
          <>
            <Alert
              tone={error ? 'danger' : 'info'}
              title={error ? '口令或验证码有误' : '模拟封缄 · ' + date}
              action={
                <Button
                  disabled={pending}
                  variant="secondary"
                  onClick={() => {
                    password('sea')
                    code('1206')
                    warn(false)
                  }}
                >
                  填入示例
                </Button>
              }
            >
              仅用示例口令 sea 和验证码 1206 体验，请勿填写真实凭证。
            </Alert>
            <div className="yuani-field">
              <label htmlFor={uid}>示例口令</label>
              <Input
                mode="password"
                id={uid}
                value={pass}
                disabled={pending}
                autoComplete="new-password"
                placeholder="sea"
                onChange={(e) => {
                  password(e.currentTarget.value)
                  warn(false)
                }}
              />
            </div>
            <div className="yuani-field">
              <label htmlFor={uid + '-code'}>示例验证码</label>
              <Input
                mode="pin"
                length={4}
                id={uid + '-code'}
                autoComplete="off"
                disabled={pending}
                value={pin}
                onChange={(v) => {
                  code(v)
                  warn(false)
                }}
              />
            </div>
            <div style={{ ...row, justifyContent: 'space-between' }}>
              <Button
                variant="secondary"
                disabled={pending}
                onClick={() => {
                  password('')
                  code('')
                  warn(false)
                  go(1)
                }}
              >
                上一步
              </Button>
              <Button
                disabled={pending || !pass || pin.length !== 4}
                onClick={() => {
                  if (pass !== 'sea' || pin !== '1206') warn(true)
                  else go(3)
                }}
              >
                {pending ? (
                  <Spinner label="正在封缄" size={17} variant="dots" tone="inherit" />
                ) : (
                  '生成明信片'
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
