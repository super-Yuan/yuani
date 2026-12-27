import { useEffect, useId, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Play, Pause, Waves } from 'lucide-react'
import {
  Card,
  Button,
  Segmented,
  Statistic,
  LiquidFillChart,
  BulletChart,
  ChordChart,
  StreamChart,
  ViolinChart,
  PolarChart,
  CalendarHeatmap,
  Bar3DChart,
} from '../../lib/Primitives.tsx'
const css = `
.deep-voyage{container:voyage / inline-size;min-width:0;color:var(--yuani-text);font:var(--yuani-text-md)/1.5 var(--yuani-font)}
.deep-banner{position:relative;height:182px;overflow:hidden;isolation:isolate;color:white;background:#053457}
.deep-banner>svg{position:absolute;bottom:0;right:0;height:100%;z-index:-1}
.deep-caption{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;box-sizing:border-box;height:100%;padding:0 5.6%;background:linear-gradient(90deg,#031e40eb,#03284885 28%,transparent 66%)}
.deep-caption small{color:#91f2ee;letter-spacing:.17em;font-weight:630;font-size:11px;display:flex;align-items:center;gap:7px}
.deep-caption b{font-size:30px;letter-spacing:.08em;font-weight:720;margin:5px 0}
.deep-caption span{font-size:13px;letter-spacing:.04em}
.deep-cabin{display:grid;grid-template-columns:minmax(0,1fr);padding:19px 22px;gap:16px}
.deep-row,.deep-sail,.deep-count,.deep-info{display:flex;align-items:center;gap:9px}
.deep-row{flex-wrap:wrap;justify-content:space-between}
.deep-count{align-items:baseline;font-size:13px;color:var(--yuani-muted)}
.deep-sail button{min-width:32px;width:32px;height:32px;min-height:32px;padding:0;border-radius:50%}
.deep-sail b{min-width:56px;text-align:center}
.deep-info{padding:13px 16px;justify-content:space-between;border-radius:13px;background:var(--yuani-canvas);color:var(--yuani-muted);font-size:13px;line-height:1.7}
.deep-info b{display:block;color:var(--yuani-text);font-size:14px}
.deep-info svg{flex:none}
.deep-panel{display:grid;align-items:center;min-height:274px;grid-template-columns:minmax(0,1fr)}
@container voyage (max-width:465px){
.deep-cabin{padding:14px;gap:14px}
.deep-caption{justify-content:flex-start;padding-top:18px;background:linear-gradient(115deg,#031e40d9,#0328485e 40%,transparent 65%)}
.deep-caption b{font-size:24px;margin:2px 0}
.deep-caption span{font-size:12px}
.deep-banner>svg{height:160px;right:-25px;mask-image:linear-gradient(transparent,#000 15%)}
.deep-sail{justify-content:space-between;width:100%}
.deep-cabin .yuani-segmented button{padding-inline:8px}
.deep-cabin .deep-save{width:32px;min-width:32px;padding:0}.deep-save span{display:none}
.deep-info svg{width:50px}
}
@container voyage (max-width:340px){
.deep-banner>svg{height:134px;right:-52px;mask-image:linear-gradient(transparent,#000 30%)}
.deep-caption{padding-top:13px}
.deep-caption small{font-size:10px}
.deep-info{padding:11px}.deep-info svg{display:none}
}

.deep-rail{display:grid;gap:9px;min-width:0;font-size:12px;color:var(--yuani-muted)}
.deep-rail>span{display:flex;justify-content:space-between;align-items:center;gap:8px}
.deep-rail b{color:var(--yuani-text);font-size:14px}

.deep-rail>div{border-radius:8px;background:var(--yuani-canvas);height:7px;overflow:hidden}
.deep-rail>div span{display:block;height:100%;background:linear-gradient(90deg,#16aea1,#226dd6);border-radius:8px}
@container voyage (max-width:325px){.deep-cabin .yuani-segmented button{padding-inline:6px;font-size:13px}}
@media(prefers-reduced-motion:no-preference){
.deep-panel{animation:deep-panel-in .37s var(--yuani-ease-out)}
.deep-beam{transform-origin:60px 11px;animation:deep-scan 5.4s ease-in-out infinite alternate}
.deep-dive,.deep-banner stop,.deep-rail>div span{transition:transform .88s var(--yuani-ease-out),stop-color 1s,width .55s var(--yuani-ease-out)}
.deep-diver{animation:deep-hover 4.6s ease-in-out infinite alternate}
.deep-air{animation:deep-bubble 5s linear infinite}
.deep-shoal{animation:deep-swim 14s ease-in-out infinite alternate}
.deep-shimmer{animation:deep-shine 6s ease-in-out infinite alternate}
@keyframes deep-panel-in{from{opacity:0;transform:translateY(5px)}}
@keyframes deep-hover{from{transform:translate(-4px,3px) rotate(2deg)}to{transform:translate(4px,-5px) rotate(-3deg)}}
@keyframes deep-scan{from{transform:rotate(-10deg)}to{transform:rotate(13deg)}}
@keyframes deep-bubble{0%{transform:translate(0,18px);opacity:0}18%{opacity:.85}72%{opacity:.5}100%{transform:translate(-38px,-88px);opacity:0}}
@keyframes deep-swim{to{transform:translate(-72px,13px)}}
@keyframes deep-shine{to{transform:translateX(27px);opacity:.55}}
}`
const sites = ['珊瑚礁', '海草床', '深海沟']
const palette = [
  ['#3dd7db', '#126797', '#05234e'],
  ['#55dec3', '#0b797a', '#063652'],
  ['#638de8', '#3646a3', '#0e1649'],
]
export function Dive({ site, day }: { site: number; day: number }) {
  const id = useId(),
    paint = (name: string) => 'url(#' + id + name + ')'
  return (
    <div className="deep-banner">
      <svg viewBox="0 0 660 182" aria-hidden>
        <defs>
          <radialGradient
            id={id + 'ocean'}
            cx=".72"
            cy="-.12"
            r=".98"
            gradientTransform="matrix(1 0 0 1.5 0 0)"
          >
            {palette[site].map((color, i) => (
              <stop key={i} offset={[0, 0.52, 1][i]} stopColor={color} />
            ))}
          </radialGradient>
          <linearGradient id={id + 'steel'} x2="0" y2="1">
            <stop stopColor="#fff6a9" />
            <stop offset=".25" stopColor="#ffc342" />
            <stop offset=".73" stopColor="#ffa220" />
            <stop offset="1" stopColor="#d56a22" />
          </linearGradient>
          <linearGradient id={id + 'lens'} x2=".25" y2="1">
            <stop stopColor="#b3ffff" />
            <stop offset=".45" stopColor="#32a7ca" />
            <stop offset="1" stopColor="#0c386a" />
          </linearGradient>
          <linearGradient id={id + 'light'} x2="1" y2=".12">
            <stop stopColor="#fff8b1" stopOpacity=".9" />
            <stop offset="1" stopColor="#a2ffe7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id + 'ray'} x2="0" y2="1">
            <stop stopColor="#b8fffd" stopOpacity=".22" />
            <stop offset="1" stopColor="#83fff1" stopOpacity="0" />
          </linearGradient>
          <path id={id + 'fish'} d="M0 0Q7 -7 16 -1L22 -5L20 0L22 5L16 1Q7 7 0 0Z" />
          <g id={id + 'kelp'} fill="none" stroke="currentColor" strokeLinecap="round">
            <path
              d="M0 0Q3-22-6-41Q-10-51-7-63M0-9Q18-26 12-43M-1-19Q-15-26-18-41M-5-38Q4-44 5-54"
              strokeWidth="5"
            />
            <path d="M-9-27Q-9-44-21-49M14-28Q24-35 23-46M-7-52L-18-61M-14-32L-27-38" strokeWidth="3" />
          </g>
        </defs>
        <rect width="660" height="182" fill={paint('ocean')} />
        <g className="deep-shimmer" fill={paint('ray')}>
          <path d="M338 -10H381L278 134H197ZM392 -10H411L341 125H306ZM435 -10H493L456 146H332ZM511 -10H526L522 111H479ZM533 -10H596L677 153H535Z" />
        </g>
        {Array.from({ length: 62 }, (_, i) => (
          <circle
            key={i}
            cx={212 + ((i * 71) % 464)}
            cy={(i * 37 + 13) % 182}
            r={0.55 + (i % 3) * 0.41}
            fill="#bcfffd"
            opacity={0.21 + (i % 4) * 0.1}
          />
        ))}
        <path fill="#083564" opacity=".45" d="M0 131Q163 88 237 116T383 143T519 137T660 60V182H0Z" />
        <g className="deep-shoal" fill="#073c63" opacity=".7">
          {[
            [356, 48, 0.7],
            [382, 31, 0.5],
            [410, 41, 0.86],
            [377, 51, 0.52],
            [423, 21, 0.46],
            [633, 46, 0.65],
            [608, 59, 0.88],
            [653, 62, 0.43],
          ].map(([x, y, s], i) => (
            <use
              key={i}
              href={'#' + id + 'fish'}
              transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
            />
          ))}
        </g>
        <path d="M0 103Q200 100 319 157T571 153L660 99V182H0Z" fill="#072e53" />
        {[
          [290, 159, 1, '#197687'],
          [319, 172, 0.78, '#ff9071'],
          [340, 184, 0.6, '#2db6a4'],
          [630, 169, 1.32, '#14818c'],
          [598, 185, 1.1, '#f88168'],
          [569, 183, 0.72, '#ffbd66'],
          [651, 170, 1, '#074869'],
        ].map(([x, y, s, c], i) => (
          <use
            key={i}
            href={'#' + id + 'kelp'}
            color={String(c)}
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
          />
        ))}
        <path
          d="M0 135Q154 108 249 131T389 182H0ZM514 182Q530 166 556 168T609 154L660 138V182Z"
          fill="#051f42"
        />
        <g
          className="deep-dive"
          style={{
            transform:
              'translate(' +
              (478 + 10 * Math.sin(day * 0.8)) +
              'px,' +
              (76 + site * 11 + 7 * Math.cos(day * 0.64)) +
              'px)',
          }}
        >
          <g className="deep-diver">
            <g className="deep-beam">
              <path d="M53 7L179 -6V88L53 14Z" fill={paint('light')} />
            </g>
            {Array.from({ length: 9 }, (_, i) => (
              <circle
                className="deep-air"
                key={i}
                cx={-76 - ((i * 13) % 41)}
                cy={5 - i * 2}
                r={1.4 + (i % 4)}
                stroke="#aafcff"
                fill="#aafcff"
                fillOpacity=".15"
                strokeWidth=".8"
                style={{ animationDelay: -i * 0.77 + 's', animationDuration: 3.3 + i * 0.29 + 's' }}
              />
            ))}
            <path
              d="M-31 24V35H31V24M-42 36H42"
              stroke="#72abc4"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            <rect x="-70" y="-7" width="28" height="14" rx="5" fill="#1b4264" />
            <ellipse cx="-71" cy="0" rx="4" ry="16" fill="#f59836" />
            <path
              d="M-39 -4L-62 -25Q-67 -27 -66 -20L-60 -5V6L-65 20Q-66 25 -60 23L-35 8Z"
              fill={paint('steel')}
            />
            <path d="M-12 -32V-46H4" stroke="#193856" strokeWidth="6" fill="none" strokeLinejoin="round" />
            <rect x="0" y="-51" width="7" height="10" rx="2" fill="#ffb93e" />
            <path d="M-28 -22L-25 -35Q-23 -40 -14 -40H5Q11 -40 14 -26Z" fill={paint('steel')} />
            <rect x="-20" y="-36" width="24" height="5" rx="2" fill="#18466b" />
            <rect x="-51" y="-29" width="106" height="58" rx="29" fill={paint('steel')} />
            <path d="M-43 20Q-40 29-22 29H27Q41 28 47 19Z" fill="#d3602d" />
            <rect x="-41" y="-19" width="27" height="4.5" fill="#fff5bd" opacity=".7" rx="2" />
            <path d="M-40 -6v13m6-13v13m6-13v13" stroke="#964c2c" strokeWidth="3" strokeLinecap="round" />
            {[
              [-6, 10],
              [27, 19],
            ].map(([x, r]) => (
              <g key={x} transform={'translate(' + x + ' 0)'}>
                <circle r={r + 3} fill="#eb851a" />
                <circle r={r} fill={paint('lens')} stroke="#10335b" strokeWidth="4" />
                <path
                  d={'M' + -r * 0.7 + ' 0Q' + -r * 0.6 + ' ' + -r * 0.64 + ' 1 ' + -r * 0.68}
                  stroke="white"
                  strokeOpacity=".85"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ))}
            <circle cx="54" cy="10" r="6.5" fill="#ffe395" />
            <circle cx="54" cy="10" r="4" fill="#fffbd6" />
          </g>
        </g>
      </svg>
      <div className="deep-caption">
        <small>
          <Waves size={17} />
          OCEAN LAB
        </small>
        <b>深海巡航</b>
        <span>观测日志　/　{sites[site]}</span>
      </div>
    </div>
  )
}
const modes = {
  设备: ['水球图', '子弹图'],
  迁移: ['弦图', '河流图'],
  采样: ['小提琴图', '极坐标图'],
  日志: ['日历热力图', '3D 柱状图'],
}
const hours = ['00时', '04时', '08时', '12时', '16时', '20时']
const gear = ['动力舱', '声呐', '摄像机']
const fish = ['蝶鱼', '鲷鱼', '鲹鱼']
const colors = ['#1579bd', '#058778', '#8358bc']
const sum = (ns: number[]) => ns.reduce((s, v) => s + v, 0)
const stamp = (day: number) => '2026-02-' + String(day + 1).padStart(2, '0')
function log(zone: number, day: number) {
  const phase = day * 0.61 + zone * 2.3
  const power = gear.map((label, i) => ({
    label,
    color: colors[i],
    value: Math.round(60 + 25 * Math.sin(phase + i * 2.1) + 9 * Math.sin(i + day)),
    target: [70, 55, 65][i],
  }))
  const series = fish.map((name, i) => ({
    name,
    color: colors[i],
    values: hours.map((_, h) =>
      Math.round(
        5 +
          (12 + 6 * Math.sin(i * 3 + phase)) * (1 + 0.75 * Math.cos(i * 1.42 + h * 0.96 - phase)) +
          ((day * 3 + h * 7 + i * 3) % 5),
      ),
    ),
  }))
  const total = sum(series.map((s) => sum(s.values)))
  const lengths = fish.map((label, i) => ({
    label,
    color: colors[i],
    values: Array.from({ length: 27 }, (_, j) =>
      Math.round(
        14 +
          i * 6 +
          zone * 2 +
          Math.cos(j * 2.35 + phase) * (i + 4) +
          3 * Math.sin(j * 4.8 + phase) +
          3 * Math.cos(phase + i),
      ),
    ),
  }))
  const out = sites.map((_, i) =>
    i === zone ? 0 : Math.round(total * (0.08 + 0.046 * Math.sin(phase + i * 2.8))),
  )
  return { date: stamp(day), power, series, total, lengths, out }
}
const logs = sites.map((_, z) => Array.from({ length: 28 }, (_, d) => log(z, d)))
function exportMonth(zone: number) {
  const rows = [
    [
      '观测日',
      '海域',
      '总记录数',
      ...gear.map((g) => g + '电量（%）'),
      ...sites.map((s) => '迁移至' + s),
      ...fish.flatMap((name) => hours.map((h) => name + ' ' + h)),
    ],
    ...logs[zone].map((r) => [
      r.date,
      sites[zone],
      r.total,
      ...r.power.map((g) => g.value),
      ...r.out,
      ...r.series.flatMap((s) => s.values),
    ]),
  ]
  const data = rows.map((r) => r.join(',')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + data], { type: 'text/csv;charset=utf-8' }))
  a.download = '深海巡航-' + sites[zone] + '-2026-02.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1200)
}
export default function DeepVoyage() {
  const [site, choose] = useState(0),
    [day, date] = useState(7),
    [playing, play] = useState(false)
  const [view, browse] = useState<keyof typeof modes>('设备'),
    [type, show] = useState(0)
  const [device, monitor] = useState(0),
    [hour, focus] = useState(2),
    [species, pick] = useState(1)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => date((d) => (d + 1) % 28), 2700)
    return () => clearInterval(t)
  }, [playing])
  function visit(i: number) {
    choose(i)
    play(false)
  }
  function go(i: number) {
    date(i)
    play(false)
  }
  const month = logs[site],
    now = month[day],
    mode = modes[view][type]
  const nodes = sites.map((label, i) => ({ label, id: String(i), color: colors[i] }))
  const links = logs.flatMap((records, i) =>
    records[day].out.flatMap((value, j) => (value ? [{ source: String(i), target: String(j), value }] : [])),
  )
  const battery = now.power[device]
  const byTime = now.series.map((s) => ({ label: s.name, value: s.values[hour] }))
  const observed = now.lengths[species]
  const specimen = now.series[species]
  const incoming = sum(logs.map((s) => s[day].out[site]))
  const equipment = {
    selected: device,
    onSelect: (i: number) => {
      play(false)
      monitor(i)
    },
    unit: '%',
    max: 100,
    data: now.power,
  }
  const counts = { labels: hours, series: now.series, unit: ' 次', legend: false, height: 245 }
  const period = {
    ...counts,
    selected: hour,
    onSelect: (i: number) => {
      play(false)
      focus(i)
    },
  }
  function panel() {
    switch (mode) {
      case '水球图':
        return (
          <div style={{ display: 'grid', gap: 16 }}>
            <LiquidFillChart
              {...equipment}
              height={202}
              waves={3}
              amplitude={0.078}
              aria-label="探测器剩余电量"
            />
            <div className="deep-rail">
              <span>
                <b>
                  {battery.label} · {battery.value}%
                </b>
                计划余量 {battery.target}%
              </span>
              <div>
                <span style={{ width: battery.value + '%' }} />
              </div>
            </div>
          </div>
        )
      case '子弹图':
        return <BulletChart {...equipment} height={254} aria-label="剩余电量与计划对照" ranges={[30, 65]} />
      case '弦图':
        return (
          <ChordChart
            height={257}
            nodes={nodes}
            links={links}
            unit=" 次"
            selected={site}
            onSelect={visit}
            legend={false}
            aria-label="海域间迁移记录"
          />
        )
      case '河流图':
        return <StreamChart {...period} aria-label="分时鱼类观测分布" />
      case '小提琴图':
        return (
          <ViolinChart
            data={now.lengths}
            selected={species}
            onSelect={(i) => {
              play(false)
              pick(i)
            }}
            height={246}
            unit=" cm"
            aria-label="鱼类体长分布"
            showPoints
            showMean
          />
        )
      case '极坐标图':
        return <PolarChart {...period} aria-label="分时鱼类观测频次" mode="line" />
      case '日历热力图':
        return (
          <CalendarHeatmap
            month="2026-02"
            height={259}
            weekStart={0}
            data={month.map((r) => ({ date: r.date, value: r.total }))}
            unit=" 次"
            selected={day}
            onSelect={go}
            aria-label="每日观测总次数"
            showValues
            showHeader={false}
            colors={['#e4f6f1', '#4cbcb6', '#155c99']}
          />
        )
      case '3D 柱状图':
        return (
          <Bar3DChart
            {...counts}
            selected={species * hours.length + hour}
            onSelect={(i) => {
              play(false)
              focus(i % hours.length)
              pick(Math.floor(i / hours.length))
            }}
            aria-label="分时观测记录三维对比"
          />
        )
    }
  }
  const title = {
    设备: type ? '电量对照' : '剩余电量',
    迁移: type ? '分时记录' : '海域迁移',
    采样: type ? '活动节律' : '体长分布',
    日志: type ? '物种对照' : '二月记录',
  }[view]
  const delta = battery.value - battery.target
  const notes = {
    设备:
      battery.label +
      '电量 ' +
      battery.value +
      '%，' +
      (delta === 0
        ? '与计划相同。'
        : (delta > 0 ? '高于' : '低于') + '计划 ' + Math.abs(delta) + ' 个百分点。') +
      (type ? '短线代表计划余量。' : '点选水球切换设备。'),
    迁移: type
      ? hours[hour] + ' 共记录 ' + sum(byTime.map((d) => d.value)) + ' 次。'
      : sites[site] + '迁入 ' + incoming + ' 次，迁出 ' + sum(now.out) + ' 次。点选弦带前往目的海域。',
    采样: type
      ? hours[hour] + ' 共记录 ' + sum(byTime.map((d) => d.value)) + ' 次，选择方位可切换时段。'
      : observed.label +
        ' · ' +
        observed.values.length +
        ' 份样本，体长中位数 ' +
        [...observed.values].sort((a, b) => a - b)[Math.floor(observed.values.length / 2)] +
        ' cm。',
    日志: type
      ? hours[hour] + ' · ' + specimen.name + '记录 ' + specimen.values[hour] + ' 次。拖动可旋转视角。'
      : '二月共记录 ' + sum(month.map((r) => r.total)) + ' 次，点选日期可同步切换观测日。',
  }
  return (
    <div className="deep-voyage">
      <style>{css}</style>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Dive site={site} day={day} />
        <div className="deep-cabin">
          <div className="deep-row">
            <Segmented
              aria-label="观测海域"
              options={sites}
              value={sites[site]}
              onChange={(v) => visit(sites.indexOf(v))}
            />
            <Button
              aria-label="导出观测日志"
              className="deep-save"
              variant="secondary"
              onClick={() => exportMonth(site)}
            >
              <Download size={15} />
              <span>导出日志</span>
            </Button>
          </div>
          <div className="deep-row">
            <div className="deep-count">
              当日观测
              <Statistic value={now.total} duration={480} suffix="次" valueStyle={{ fontSize: 25 }} />
            </div>
            <div className="deep-sail">
              <Button aria-label="前一天" variant="secondary" onClick={() => go((day + 27) % 28)}>
                <ChevronLeft size={16} />
              </Button>
              <b>02 / {String(day + 1).padStart(2, '0')}</b>
              <Button aria-label="后一天" variant="secondary" onClick={() => go((day + 1) % 28)}>
                <ChevronRight size={16} />
              </Button>
              <Button aria-label={playing ? '暂停巡航' : '回放巡航'} onClick={() => play(!playing)}>
                {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </Button>
            </div>
          </div>
          <Segmented
            block
            aria-label="观测视角"
            value={view}
            options={Object.keys(modes)}
            onChange={(v) => {
              browse(v as keyof typeof modes)
              show(0)
            }}
          />
          <div className="deep-row">
            <strong>{title}</strong>
            <Segmented
              aria-label="图表类型"
              options={modes[view]}
              value={mode}
              onChange={(v) => show(modes[view].indexOf(v))}
            />
          </div>
          <div className="deep-panel" key={mode}>
            {panel()}
          </div>
          <div className="deep-info">
            <div>
              <b>
                {sites[site]} · 2 月 {day + 1} 日
              </b>
              {notes[view]}
              {type === 1 && view !== '设备' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', marginTop: 5 }}>
                  {byTime.map((d, i) => (
                    <span key={i}>
                      <i
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: 5,
                          background: colors[i],
                          marginRight: 4,
                        }}
                      />
                      {d.label} {d.value}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <svg viewBox="0 0 80 42" width="80" role="img" aria-label="当日六个时段的观测次数">
              {hours.map((h, i) => {
                const value = sum(now.series.map((s) => s.values[i])) * 0.33
                return (
                  <rect
                    key={h}
                    x={i * 13}
                    y={41 - value}
                    width={9}
                    height={value}
                    rx={3}
                    fill={i === hour ? '#167ea5' : '#99d5d9'}
                  />
                )
              })}
            </svg>
          </div>
          <small style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
            模拟观测 · 日志包含本海域 2026 年 2 月全部 28 天的记录
          </small>
        </div>
      </Card>
    </div>
  )
}
