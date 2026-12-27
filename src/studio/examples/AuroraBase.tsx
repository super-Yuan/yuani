import { useId, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Download, Telescope } from 'lucide-react'
import {
  Card,
  Segmented,
  Button,
  Statistic,
  HeatmapChart,
  TreemapChart,
  SunburstChart,
  GraphChart,
  SankeyChart,
  BoxPlotChart,
  CandlestickChart,
  WaterfallChart,
  type WaterfallStep,
} from '../../lib/Primitives.tsx'

const style = `
.aurora-station{container:aurora / inline-size;min-width:0;font:var(--yuani-text-md)/1.55 var(--yuani-font);color:var(--yuani-text)}
.aurora-view{height:168px;position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#071839}
.aurora-view>svg{display:block;height:100%;position:absolute;right:0;bottom:0;z-index:-1}
.aurora-heading{box-sizing:border-box;height:100%;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:0 5.5%;background:linear-gradient(90deg,#071736 1%,#081637ab 32%,transparent 68%)}
.aurora-heading small{display:flex;gap:7px;align-items:center;letter-spacing:.21em;font-size:11px;font-weight:600;color:#a0f8e5}
.aurora-heading b{letter-spacing:.06em;font-size:28px;font-weight:740;margin:4px 0}
.aurora-heading span{font-size:13px;color:#e2f4ff}
.aurora-main{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);padding:18px 21px}
.aurora-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:9px;align-items:center}
.aurora-stat{display:flex;align-items:baseline;gap:9px;color:var(--yuani-muted);font-size:13px}
.aurora-clock{display:flex;align-items:center;gap:7px}
.aurora-clock button{min-width:32px;width:32px;min-height:32px;height:32px;border-radius:50%;padding:0}
.aurora-clock strong{text-align:center;font-variant-numeric:tabular-nums;min-width:54px}
.aurora-chart{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;min-height:266px}
.aurora-insight{display:flex;gap:11px;align-items:center;justify-content:space-between;padding:12px 15px;color:var(--yuani-muted);background:var(--yuani-canvas);border-radius:12px;line-height:1.75;font-size:13px}
.aurora-insight strong{display:block;color:var(--yuani-text);font-size:14px}
.aurora-insight svg{flex-shrink:0}
@container aurora (max-width:465px){
.aurora-main{padding:14px;gap:14px}
.aurora-heading{justify-content:flex-start;padding:16px 6%;background:linear-gradient(110deg,#071736e0,#08163763 45%,transparent 68%)}
.aurora-heading b{font-size:23px}.aurora-heading small{font-size:10px}.aurora-heading span{font-size:12px}
.aurora-view>svg{right:-28px}
.aurora-clock{justify-content:space-between;width:100%}
.aurora-main .yuani-segmented button{padding-inline:9px}
.aurora-main .aurora-export{min-width:32px;width:32px;padding:0}.aurora-export span{display:none}
.aurora-insight svg{width:58px}
}
@container aurora (max-width:355px){
.aurora-view{height:177px}.aurora-view>svg{height:140px;right:-27px;mask-image:linear-gradient(transparent,#000 24%)}
.aurora-heading{padding-top:12px;background:linear-gradient(125deg,#071736ab 25%,transparent 63%)}
.aurora-heading b{margin:1px 0}
.aurora-insight svg{display:none}
}
@media(prefers-reduced-motion:no-preference){
.aurora-chart{animation:polar-arrive .36s var(--yuani-ease-out)}
.polar-ribbon{animation:polar-drift 8s ease-in-out infinite alternate;transform-origin:68% 38%}
.polar-sky{transition:opacity 1s var(--yuani-ease-out)}
.polar-dome{transition:transform 1s var(--yuani-ease-out)}
.polar-star{animation:polar-twinkle 3s ease-in-out infinite alternate}
.polar-meteor{animation:polar-cross 8s ease-out infinite}
@keyframes polar-arrive{from{translate:0 6px;opacity:0}}
@keyframes polar-drift{from{transform:scale(.95,1.15) rotate(-3deg)}to{transform:scale(1.1,.9) rotate(4deg)}}
@keyframes polar-twinkle{to{opacity:.28}}
@keyframes polar-cross{0%,67%{opacity:0;translate:20px -12px}69%{opacity:1}78%,100%{opacity:0;translate:-118px 56px}}
}`

export function Observatory({ station, night, level }: { station: number; night: number; level: number }) {
  const id = useId()
  const paint = (key: string) => 'url(#' + id + key + ')'
  const hue = ['#60ffce', '#7aceff', '#b3a1ff'][station]
  return (
    <div className="aurora-view">
      <svg viewBox="0 0 650 180" aria-hidden>
        <defs>
          <linearGradient id={id + 'sky'} x2="0" y2="1">
            <stop stopColor="#061531" />
            <stop offset=".4" stopColor="#0e3d68" />
            <stop offset=".72" stopColor="#5599b7" />
            <stop offset="1" stopColor="#f2b5ad" />
          </linearGradient>
          <linearGradient id={id + 'mist'} x2=".1" y2="1">
            <stop stopColor="#9969ff" stopOpacity=".02" />
            <stop offset=".62" stopColor={hue} stopOpacity=".56" />
            <stop offset=".86" stopColor="#00ffaf" stopOpacity=".95" />
            <stop offset="1" stopColor="#97f9ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id + 'veil'} x2="0" y2="1">
            <stop stopColor="#d58bff" stopOpacity="0" />
            <stop offset=".7" stopColor="#aab1ff" stopOpacity=".63" />
            <stop offset="1" stopColor="#66f4e6" stopOpacity=".05" />
          </linearGradient>
          <linearGradient id={id + 'moon'}>
            <stop stopColor="#cff9ff" />
            <stop offset="1" stopColor="#ffe6ab" />
          </linearGradient>
          <linearGradient id={id + 'shell'}>
            <stop stopColor="#eefaff" />
            <stop offset=".38" stopColor="#9ed5f4" />
            <stop offset=".72" stopColor="#4779a3" />
            <stop offset="1" stopColor="#1b345a" />
          </linearGradient>
          <linearGradient id={id + 'hill'} x2=".2" y2="1">
            <stop stopColor="#deefff" />
            <stop offset="1" stopColor="#6184b3" />
          </linearGradient>
          <radialGradient id={id + 'warm'}>
            <stop stopColor="#ffd575" stopOpacity=".92" />
            <stop offset="1" stopColor="#ffb454" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="650" height="180" fill={paint('sky')} />
        {Array.from({ length: 90 }, (_, i) => (
          <circle
            key={i}
            className={i % 4 ? '' : 'polar-star'}
            fill="#f1ffff"
            cx={148 + ((i * 47) % 500)}
            cy={(i * 71) % 114}
            r={i % 6 === 0 ? 1.3 : 0.57}
            style={{ animationDelay: -i * 0.31 + 's' }}
          />
        ))}
        <g className="polar-sky" opacity={0.4 + 0.6 * level}>
          <path
            className="polar-ribbon"
            fill={paint('veil')}
            d="M173 -14L473 -43Q370 9 442 25T650 42L705 106Q561 59 456 60T302 85Q450 17 243 41Z"
          />
          <path
            className="polar-ribbon"
            style={{ animationDelay: '-3s' }}
            fill={paint('mist')}
            d="M155 32C301 -6 385 -69 461 -7S584 16 661 -23L674 42C565 83 529 64 445 35S332 119 189 90Z"
          />
          <path
            className="polar-ribbon"
            style={{ animationDelay: '-5s' }}
            fill={paint('mist')}
            opacity=".66"
            d="M191 -16Q304 51 420 15T669 -45V31Q568 6 444 56T171 64Z"
          />
          <g className="polar-ribbon" style={{ animationDelay: '-3s' }}>
            {Array.from({ length: 84 }, (_, i) => {
              const x = 211 + i * 5.5,
                y = 55 + 22 * Math.cos(i * 0.107 - 0.58) - i * 0.2
              return (
                <path
                  key={i}
                  d={'M' + x + ' ' + y + 'l' + (9 + Math.sin(i * 0.2) * 15) + ' -' + (18 + ((i * 39) % 54))}
                  stroke={hue}
                  opacity={0.06 + (i % 6) * 0.013}
                  strokeWidth={1 + (i % 4)}
                />
              )
            })}
          </g>
        </g>
        <path
          className="polar-meteor"
          stroke="white"
          strokeLinecap="round"
          strokeWidth="1.2"
          d="M542 17l28 -14"
        />
        <circle cx="602" cy="29" r="11" fill={paint('moon')} />
        <path
          fill="#4d6997"
          d="M81 147L218 102L277 118L352 76L405 116L455 99L506 127L587 85L601 92L637 64L675 112V180H80Z"
        />
        <path
          fill="#cce5fa"
          d="M292 109L352 76L398 111L354 92L359 104L342 91ZM548 106L587 85L601 92L637 64L666 108L638 79L619 99L627 85L600 99L584 94Z"
        />
        <path fill="#253e6a" d="M0 120L193 105L296 127L333 117L413 143L541 114L576 123L657 98V180H0Z" />
        <path fill={paint('hill')} d="M0 173Q147 149 284 160Q406 121 574 130L654 125V184H0Z" />
        <path d="M226 180Q382 149 483 149T661 132L565 159L476 163L375 180" fill="#6384b6" />
        <g transform="translate(513 110)">
          <path d="M-47 -2A47 47 0 0 1 47 -2V25Q0 37 -47 25Z" fill={paint('shell')} />
          {[-32, -17, 17, 32].map((v) => (
            <path key={v} d={'M0 -49Q' + v + ' -44 ' + v + ' 0'} stroke="#245179" opacity=".6" fill="none" />
          ))}
          <g className="polar-dome" style={{ transform: 'translateX(' + (night - 3) * 2 + 'px)' }}>
            <path
              d="M-22 -45Q-7 -53 4 -48Q-16 -31 -16 -5H-37Q-37 -28 -22 -45"
              fill="#102643"
              stroke="#a2defb"
              strokeWidth="2"
            />
            <path d="M-26 -20l-25 -20" stroke="#253e62" strokeWidth="9" />
            <path d="M-51 -40l5 4" stroke="#aeeeff" strokeWidth="11" />
          </g>
          <path stroke="#1b3762" strokeWidth="5" d="M-49 -3Q0 4 49 -3M-48 25Q0 36 48 25" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={i * 11 - 42}
              y={6}
              width="6"
              height="11"
              rx="1"
              fill={i % 3 ? '#ffe597' : '#304878'}
            />
          ))}
          <ellipse cx="-23" cy="12" rx="40" ry="21" fill={paint('warm')} opacity=".68" />
        </g>
        <path d="M391 126H451V149H391Z" fill="#18385a" />
        <path d="M385 127L404 111H437L456 127Z" fill="#bfd6e9" />
        <path d="M393 126L406 114 419 126Z" fill="#345580" />
        <path d="M425 132H440V141H425ZM400 131H410V149H400Z" fill="#ffd784" />
        <circle cx="410" cy="142" r="23" fill={paint('warm')} opacity=".6" />
        <path stroke="#99ccef" d="M446 120V89" />
        <circle cx="446" cy="88" r="2" fill="#ffb585" />
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            fill={i % 4 === 0 ? '#174663' : '#0b2948'}
            transform={
              'translate(' +
              (i < 16 ? 175 + i * 13 : 578 + (i - 16) * 7) +
              ' ' +
              (151 + ((i * 17) % 32)) +
              ') scale(' +
              (0.62 + ((i * 7) % 11) * 0.1) +
              ')'
            }
            d="M0 -42L-8 -25H-4L-11 -13H-6L-14 1H14L6 -13H11L4 -25H8Z"
          />
        ))}
        <path d="M0 147Q182 127 338 178Q529 184 660 153V181H0Z" fill="#0c2548" />
      </svg>
      <div className="aurora-heading">
        <small>
          <Telescope size={15} />
          POLAR LIGHTS
        </small>
        <b>极光观测站</b>
        <span>
          {stations[station]} · 第 {night + 1} 夜
        </span>
      </div>
    </div>
  )
}

const stations = ['北岬', '冰湖', '雪谷']
const nights = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const hours = ['20', '21', '22', '23', '00', '01']
const modes = {
  采集: ['热力图', '箱线图'],
  构成: ['树形图', '旭日图'],
  流向: ['桑基图', '关系图'],
  复盘: ['K线图', '瀑布图'],
}
const sum = (a: number[]) => a.reduce((s, n) => s + n, 0)

function logs(station: number) {
  return nights.map((label, d) => {
    const values = hours.map((_, h) =>
      Math.max(
        3,
        Math.round(
          27 +
            13 * Math.cos(0.87 * d - station - h * 0.8) +
            11 * Math.sin(h * 0.57 + d * 0.74 + station * 2) +
            ((d * 5 + h * 7 + station * 11) % 13),
        ),
      ),
    )
    const total = sum(values)
    const wide = Math.round(total * (0.36 + ((d * 2 + station * 3) % 6) * 0.05))
    const zoom = total - wide
    const blurred = Math.floor(total * (0.06 + ((d + station) % 4) * 0.04))
    const duplicate = Math.floor(total * (0.08 + ((d + 2 * station) % 3) * 0.05))
    const usable = total - blurred - duplicate
    const top = Math.round(usable * (0.3 + ((d * 3 + station * 5) % 7) * 0.055))
    return { label, values, total, wide, zoom, blurred, duplicate, usable, top }
  })
}
function download(station: number) {
  const rows = [
    [
      '观测站',
      '观测夜',
      ...hours.map((h) => h + ' 时'),
      '拍摄总数',
      '广角',
      '长焦',
      '模糊',
      '重复',
      '已归档',
      '精选',
    ],
    ...logs(station).map((n) => [
      stations[station],
      n.label,
      ...n.values,
      n.total,
      n.wide,
      n.zoom,
      n.blurred,
      n.duplicate,
      n.usable,
      n.top,
    ]),
  ]
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map((r) => r.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = stations[station] + '-极光周报.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function AuroraBase() {
  const [site, choose] = useState(stations[0])
  const [night, select] = useState(3)
  const [slot, time] = useState(2)
  const [view, switchView] = useState<keyof typeof modes>('采集')
  const [type, show] = useState(0)
  const [playing, play] = useState(false)
  const [detail, pick] = useState<number | null>(null)
  const station = stations.indexOf(site),
    week = logs(station),
    now = week[night]
  const mode = modes[view][type]
  function move(d: number) {
    select(d)
    play(false)
  }
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => select((i) => (i + 1) % 7), 2000)
    return () => clearInterval(timer)
  }, [playing])
  const matrix = hours.map((_, i) => week.map((d) => d.values[i]))
  const hierarchy = [
    {
      label: '广角',
      color: '#3566df',
      children: [
        { label: '天空', value: Math.round(now.wide * 0.64) },
        { label: '地景', value: now.wide - Math.round(now.wide * 0.64) },
      ],
    },
    {
      label: '长焦',
      color: '#0d9e96',
      children: [
        { label: '光带', value: Math.round(now.zoom * 0.68) },
        { label: '星野', value: now.zoom - Math.round(now.zoom * 0.68) },
      ],
    },
  ]
  const treeRows = hierarchy.flatMap((s, i) => [
    { label: s.label, value: i ? now.zoom : now.wide },
    ...s.children,
  ])
  const tree = detail === null ? null : treeRows[detail]
  const nodes = [
    { id: 'a', label: '广角' },
    { id: 'b', label: '长焦' },
    { id: 'c', label: '筛选' },
    { id: 'f', label: '精选' },
    { id: 'd', label: '归档' },
    { id: 'g', label: '素材' },
    { id: 'e', label: '剔除' },
  ]
  const links = [
    { source: 'a', target: 'c', value: now.wide },
    { source: 'b', target: 'c', value: now.zoom },
    { source: 'c', target: 'd', value: now.usable },
    { source: 'c', target: 'e', value: now.blurred + now.duplicate },
    { source: 'd', target: 'f', value: now.top },
    { source: 'd', target: 'g', value: now.usable - now.top },
  ]
  const flows = [
    now.wide,
    now.zoom,
    now.total,
    now.top,
    now.usable,
    now.usable - now.top,
    now.blurred + now.duplicate,
  ]
  const sequence: WaterfallStep[] = [
    { label: '原片', kind: 'total' },
    { label: '模糊', value: -now.blurred },
    { label: '重复', value: -now.duplicate },
    { label: '归档', kind: 'total' },
    { label: '素材', value: now.top - now.usable },
    { label: '精选', kind: 'total' },
  ]
  const steps = [now.total, now.total - now.blurred, now.usable, now.usable, now.top, now.top]
  const common = { height: 232, unit: ' 张' }
  const level = { ...common, selected: detail, onSelect: pick }
  const hr = { ...level, data: hierarchy, legend: false, onDrill: pick }
  const charts = () => {
    switch (mode) {
      case '热力图':
        return (
          <HeatmapChart
            {...common}
            aria-label="每小时拍摄张数"
            xLabels={nights}
            yLabels={hours.map((h) => h + ' 时')}
            values={matrix}
            colors={['#ebf5ff', '#9ee7df', '#26b6bc', '#2861bb', '#49349c']}
            min={0}
            max={65}
            gap={4}
            radius={6}
            showValues
            selected={slot * 7 + night}
            onSelect={(i) => {
              time(Math.floor(i / 7))
              move(i % 7)
            }}
          />
        )
      case '箱线图':
        return (
          <BoxPlotChart
            {...common}
            aria-label="每夜六个时段的拍摄分布"
            data={week}
            showMean
            selected={night}
            onSelect={move}
          />
        )
      case '树形图':
        return <TreemapChart {...hr} aria-label="相机与拍摄主题面积占比" />
      case '旭日图':
        return <SunburstChart {...hr} aria-label="镜头与拍摄主题层级" centerLabel="拍摄总数" />
      case '桑基图':
        return (
          <SankeyChart {...level} aria-label="从拍摄到筛选和精选" nodes={nodes} links={links} height={260} />
        )
      case '关系图':
        return (
          <GraphChart
            {...level}
            aria-label="影像流转节点"
            nodes={nodes}
            links={links}
            legend={false}
            directed
            height={270}
          />
        )
      case 'K线图':
        return (
          <CandlestickChart
            {...common}
            aria-label="各夜每小时拍摄的首尾与极值"
            selected={night}
            onSelect={move}
            data={week.map(({ label, values }) => ({
              label,
              open: values[0],
              close: values[5],
              high: Math.max(...values),
              low: Math.min(...values),
            }))}
            movingAverage={3}
          />
        )
      case '瀑布图':
        return (
          <WaterfallChart {...level} aria-label="从原片到精选的逐步结余" start={now.total} data={sequence} />
        )
    }
  }
  const detailText = {
    采集: type
      ? '每夜 6 个小时样本，均值 ' +
        (now.total / 6).toFixed(1) +
        ' 张，单小时最多 ' +
        Math.max(...now.values) +
        ' 张。'
      : hours[slot] + ':00 拍摄 ' + now.values[slot] + ' 张。点选色块切换日期和时段。',
    构成: tree
      ? tree.label +
        ' · ' +
        tree.value +
        ' 张，占整夜原片的 ' +
        Math.round((tree.value * 100) / now.total) +
        '%。'
      : '广角 ' + now.wide + ' 张，长焦 ' + now.zoom + ' 张。点选镜头查看拍摄主题。',
    流向:
      detail === null
        ? '剔除 ' +
          (now.total - now.usable) +
          ' 张，保留 ' +
          now.usable +
          ' 张，其中精选 ' +
          now.top +
          ' 张。'
        : nodes[detail]?.label + ' · ' + flows[detail] + ' 张，流向按同一观测夜统计。',
    复盘: type
      ? detail === null
        ? '剔除模糊与重复照片后，归档 ' + now.usable + ' 张。'
        : sequence[detail]?.label + ' · 此步结余 ' + steps[detail] + ' 张。'
      : '开收值取 20 时和次日 01 时的张数，折线为连续 3 夜的收值均线。',
  }
  return (
    <div className="aurora-station">
      <style>{style}</style>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Observatory station={station} night={night} level={now.total / 340} />
        <div className="aurora-main">
          <div className="aurora-row">
            <Segmented aria-label="观测站" options={stations} value={site} onChange={choose} />
            <Button
              className="aurora-export"
              aria-label="下载观测周报"
              variant="secondary"
              onClick={() => download(station)}
            >
              <Download size={15} />
              <span>下载周报</span>
            </Button>
          </div>
          <div className="aurora-row">
            <div className="aurora-stat">
              当夜拍摄
              <Statistic value={now.total} suffix="张" duration={460} valueStyle={{ fontSize: 25 }} />
            </div>
            <div className="aurora-clock">
              <Button aria-label="前一夜" variant="secondary" onClick={() => move((night + 6) % 7)}>
                <ChevronLeft size={16} />
              </Button>
              <strong>{nights[night]}</strong>
              <Button aria-label="后一夜" variant="secondary" onClick={() => move((night + 1) % 7)}>
                <ChevronRight size={16} />
              </Button>
              <Button aria-label={playing ? '暂停观测回放' : '播放观测记录'} onClick={() => play(!playing)}>
                {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </Button>
            </div>
          </div>
          <Segmented
            aria-label="观测视角"
            block
            options={Object.keys(modes)}
            value={view}
            onChange={(v) => {
              switchView(v as keyof typeof modes)
              pick(null)
              show(0)
            }}
          />
          <div className="aurora-row">
            <strong>
              {{ 采集: '分时拍摄', 构成: '镜头与主题', 流向: '影像流转', 复盘: '整夜回顾' }[view]}
            </strong>
            <Segmented
              aria-label="图表类型"
              value={mode}
              options={modes[view]}
              onChange={(v) => {
                show(modes[view].indexOf(v))
                pick(null)
              }}
            />
          </div>
          <div key={mode} className="aurora-chart">
            {charts()}
          </div>
          <div className="aurora-insight">
            <div>
              <strong>
                {site} · {nights[night]}　精选 {now.top} 张
              </strong>
              {detailText[view]}
            </div>
            <svg width="92" height="36" viewBox="0 0 92 36" aria-hidden>
              {week.map((n, i) => (
                <rect
                  key={i}
                  x={i * 13 + 2}
                  rx="3"
                  width="9"
                  y={36 - n.top / 6}
                  height={n.top / 6}
                  fill={i === night ? '#156e99' : '#a1d5de'}
                />
              ))}
            </svg>
          </div>
          <small style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
            模拟记录 · 每晚 20 时至次日 01 时，周报包含本站 7 夜数据
          </small>
        </div>
      </Card>
    </div>
  )
}
