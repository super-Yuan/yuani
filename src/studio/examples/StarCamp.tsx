import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Moon, Orbit, Telescope, Download, MapPin, Timer } from 'lucide-react'
import {
  Card,
  Anchor,
  BackTop,
  Select,
  Input,
  Descriptions,
  Countdown,
  Result,
  Segmented,
  Button,
  Avatar,
} from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

function Sky({ late }: { late: boolean }) {
  const sky = useId(),
    halo = useId()
  return (
    <svg
      viewBox="0 0 460 140"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id={sky} x1=".2" y1=".2" x2=".35" y2="1">
          <stop stopColor={late ? '#101c4b' : '#152868'} />
          <stop offset=".55" stopColor={late ? '#284da1' : '#495ac9'} />
          <stop offset=".86" stopColor={late ? '#3badae' : '#e690aa'} />
          <stop offset="1" stopColor="#ffcc99" />
        </linearGradient>
        <radialGradient id={halo}>
          <stop stopColor="#fdf0be" stopOpacity=".52" />
          <stop offset="1" stopColor="#fff8cd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={'url(#' + sky + ')'} d="M0 0h460v140H0Z" />
      <g fill="#e2f7ff">
        {Array.from({ length: 128 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 71) % 457}
            cy={(i * i * 33 + i * 7) % 115}
            r={i % 8 === 1 ? 1 : 0.6}
            opacity={0.2 + (i % 6) * 0.13}
          />
        ))}
      </g>
      <g stroke="#dbefff" strokeWidth=".7" opacity=".6" fill="none">
        <path d="M216 21 234 39 249 34 262 51 285 45 281 26 256 30 249 34" />
        {late &&
          [54, 62, 66, 74, 87, 93, 102, 114, 118, 122, 137].map((r, i) => (
            <circle
              key={r}
              cx="359"
              cy="7"
              r={r}
              strokeDasharray={'32 ' + (14 + i * 5)}
              strokeDashoffset={i * 31}
            />
          ))}
      </g>
      {[
        [216, 21],
        [234, 39],
        [249, 34],
        [262, 51],
        [285, 45],
        [281, 26],
        [256, 30],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.5" fill="#fffdd4" />
      ))}
      <g fill="#ffedb8" key={String(late)} className="camp-glow">
        {late ? (
          <path d="M336 19q0 15-14 15 14 0 14 15 0-15 14-15-14 0-14-15Z" />
        ) : (
          <>
            <circle cx="337" cy="42" r="54" fill={'url(#' + halo + ')'} />
            <path d="M342 21a21 21 0 1 0 15 30 19 19 0 0 1-15-30" />
          </>
        )}
      </g>
      <g className="camp-streak" stroke="#fdfdf7" strokeLinecap="round">
        <path d="m401 9-49 33" opacity=".5" />
        <path d="m363 35-11 7" strokeWidth="1.7" />
      </g>
      <path
        fill="#5364a3"
        d="M0 99 35 83 75 107 166 67 204 85 256 55 296 87 314 84 370 48 422 85 460 65V140H0Z"
      />
      <path fill="#d8d7ff" d="m231 70 25-15 21 17-23-9-6 6-2-5Zm107 0 32-22 33 24-32-13 2 8-12-5Z" />
      <path fill="#273e7c" d="M0 101 59 108 138 88 208 108 291 76 327 92 408 69 460 77V140H0Z" />
      <path fill="#121d49" d="M0 91Q75 83 172 127L275 130 322 122 381 104 460 99V140H0Z" />
      <g fill="#0c163a">
        {Array.from({ length: 34 }, (_, i) => (
          <path
            key={i}
            transform={
              'translate(' +
              (i % 2 ? 460 - i * 2.9 : i * 4) +
              ' ' +
              (i % 2 ? 109 + i * 0.52 : 93 + i * 0.9) +
              ') scale(' +
              (0.55 + ((i * 7) % 10) * 0.083) +
              ')'
            }
            d="M0-32 7-16 4-17 10-6 6-7 12 4H-12L-6-7-10-6-4-17-7-16Z"
          />
        ))}
      </g>
      <g transform="translate(295 104)" stroke="#0d183f" strokeWidth="3.4" strokeLinecap="round">
        <path d="M-19 29 0-7 19 27M0-6V27" fill="none" />
        <g transform="rotate(-27 0 -12)">
          <path d="M-31-12H6" strokeWidth="6" />
          <rect x="-18" y="-20" width="44" height="15" fill="#9bb0fb" rx="3" />
          <path d="M-12-19v13m31-13v13m5-15v17" strokeWidth="4" />
        </g>
      </g>
    </svg>
  )
}
const slots = [
  { value: '月面观测', label: '月面观测', icon: <Moon size={14} /> },
  { value: '星轨摄影', label: '星轨摄影', icon: <Orbit size={14} /> },
]
const choices = ['双筒镜', '三脚架', '快门线', '星图', '红光灯']
const people = ['苏禾', '林沐', '陈宇'].map((value) => ({ value, icon: <Avatar name={value} size={24} /> }))
export default function StarCamp() {
  const [slot, setSlot] = useState('月面观测')
  const late = slot === '星轨摄影'
  const [gear, setGear] = useState(['双筒镜'])
  const [note, setNote] = useState('')
  const [mode, setMode] = useState<'plan' | 'done' | 'expired'>('plan')
  const viewport = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const previousHeight = useRef(0)
  const id = useId()
  const links = ['场次', '装备', '留言'].map((label, index) => ({ id: id + index, label }))
  const when = late ? '21:30 – 23:00' : '19:00 – 20:30'
  const where = late ? '山脊平台' : '湖畔草坪'
  const data = [
    { label: '集合时间', value: when },
    { label: '观测地点', value: where },
  ]
  useLayoutEffect(() => {
    const element = panel.current!
    const from = previousHeight.current
    if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const to = element.offsetHeight
    if (from === to) return
    const animation = element.animate?.(
      [
        { height: from + 'px', overflow: 'clip' },
        { height: to + 'px', overflow: 'clip' },
      ],
      { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => animation?.cancel()
  }, [mode])
  function change(next: typeof mode) {
    previousHeight.current = panel.current?.offsetHeight ?? 0
    setMode(next)
    if (next !== 'expired' || panel.current?.contains(document.activeElement)) {
      requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }))
    }
  }
  function download() {
    const file = new Blob(
      [
        [
          '星野观测营 · ' + slot,
          '12 月 26 日 ' + when,
          where,
          '器材   ' + (gear.join('、') || '自备'),
          '留言   ' + (note.trim() || '无'),
        ].join('\n'),
      ],
      { type: 'text/plain;charset=utf-8' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = '观星卡.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <Card className="star-camp" style={{ padding: 0, containerType: 'inline-size' }}>
      <style>{`
 .camp-cover{position:relative;overflow:hidden;isolation:isolate;height:136px;border-radius:13px 13px 0 0;background:#152868;color:white}
 .camp-cover>svg{z-index:-1}
 .camp-heading{position:absolute;inset:0;display:grid;align-content:center;gap:9px;padding:0 6%;background:linear-gradient(90deg,#0d174cb5,transparent 70%)}
 .camp-heading strong{font-size:24px;letter-spacing:.06em;font-weight:650}
 .camp-heading span{display:flex;align-items:center;gap:5px;font-size:13px}
 .camp-body{padding:4px 20px 18px;box-sizing:border-box;outline:none}
 .camp-scroll{height:208px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--yuani-border) transparent}
 .camp-scroll:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px;border-radius:8px}
 .camp-scroll>section{display:grid;gap:14px;padding:18px 4px;align-content:start;min-height:100%;box-sizing:border-box;outline-offset:-2px}
 .camp-scroll>section+section{border-top:1px solid var(--yuani-border);padding-bottom:57px}
 .camp-help{font-size:13px;color:var(--yuani-muted);padding-inline-end:42px}
 .camp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--yuani-border)}
 .camp-clock{display:flex;align-items:center;gap:8px;color:var(--yuani-muted);font-size:13px}
 @container(max-width:415px){.camp-scroll{height:272px}}
 @container(max-width:355px){
 .camp-body{padding-inline:12px}
 .camp-cover{height:112px}
 .camp-heading strong{font-size:19px}
 .camp-heading span{font-size:12px}
 .camp-heading{background:linear-gradient(90deg,#0d174cd6,transparent 80%)}
 .camp-foot>button{flex:auto}
 .camp-clock{font-size:12px}
 .camp-clock>svg{display:none}
 }
 @media(prefers-reduced-motion:no-preference){
 .camp-body,.camp-glow{animation:camp-in .4s var(--yuani-ease-out)}
 .camp-streak{animation:camp-star 1.8s .35s var(--yuani-ease-out) both}
 .camp-cover stop{transition:stop-color .6s var(--yuani-ease-out)}
 @keyframes camp-in{from{opacity:.2;translate:0 6px}}
 @keyframes camp-star{0%{opacity:0;translate:34px -22px}38%{opacity:.9}100%{opacity:0;translate:-72px 48px}}
 }
 `}</style>
      <div className="camp-cover">
        <Sky late={late} />
        <div className="camp-heading">
          <strong>星野观测营</strong>
          <span>
            <MapPin size={14} aria-hidden />
            12 月 26 日 · 青山湖
          </span>
        </div>
      </div>
      <div
        className="camp-body"
        key={mode}
        tabIndex={-1}
        ref={panel}
        role="group"
        aria-label={mode === 'plan' ? '观星安排' : '观星结果'}
      >
        {mode === 'plan' ? (
          <>
            <Anchor items={links} container={viewport} aria-label="观星安排" />
            <div style={{ position: 'relative' }}>
              <div ref={viewport} className="camp-scroll" role="region" aria-label="观星详情" tabIndex={0}>
                <section id={id + '0'}>
                  <Segmented block aria-label="观测场次" options={slots} value={slot} onChange={setSlot} />
                  <Descriptions key={slot} bordered items={data} layout="vertical" />
                  <div style={{ ...row, gap: 7, fontSize: 13, color: 'var(--yuani-muted)' }}>
                    <Telescope size={16} aria-hidden />
                    {late ? '自带相机，建议搭配三脚架' : '现场提供天文望远镜'}
                  </div>
                </section>
                <section id={id + '1'}>
                  <div className="yuani-field">
                    借用器材
                    <Select
                      mode="multiple"
                      aria-label="借用器材"
                      options={choices}
                      maxCount={3}
                      placeholder="选择观测器材"
                      value={gear}
                      onChange={setGear}
                    />
                  </div>
                  <div className="camp-help">可借 3 件，已选 {gear.length} 件。留空表示自备。</div>
                </section>
                <section id={id + '2'}>
                  <div className="yuani-field">
                    同行留言
                    <Input
                      mode="mentions"
                      aria-label="同行留言"
                      rows={2}
                      options={people}
                      value={note}
                      maxLength={80}
                      onChange={setNote}
                      placeholder="输入 @ 提及同行人"
                    />
                  </div>
                  <div className="camp-help">仅保存在观星卡中，不会发送消息。</div>
                </section>
              </div>
              <BackTop threshold={96} container={viewport} />
            </div>
            <div className="camp-foot">
              <div className="camp-clock">
                <Timer size={16} aria-hidden />
                模拟留位
                <Countdown
                  aria-label="剩余时间"
                  duration={300}
                  style={{ fontSize: 17 }}
                  onFinish={() => change('expired')}
                />
              </div>
              <Button onClick={() => change('done')}>生成观星卡</Button>
            </div>
          </>
        ) : mode === 'expired' ? (
          <Result
            status="warning"
            title="模拟留位已结束"
            description="选择和留言已保留，可以重新开始。"
            action={<Button onClick={() => change('plan')}>重新留位</Button>}
          />
        ) : (
          <Result
            title="观星卡已生成"
            description={'12 月 26 日 · ' + slot}
            action={
              <>
                <Button variant="secondary" onClick={() => change('plan')}>
                  返回修改
                </Button>
                <Button onClick={download}>
                  <Download size={15} aria-hidden />
                  下载行程
                </Button>
              </>
            }
          >
            <Descriptions
              columns={1}
              bordered
              items={[
                ...data,
                { label: '借用器材', value: gear.join('、') || '自备' },
                { label: '同行留言', value: note.trim() },
              ]}
            />
          </Result>
        )}
      </div>
    </Card>
  )
}
