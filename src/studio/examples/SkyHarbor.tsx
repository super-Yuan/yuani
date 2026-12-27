import { useEffect, useId, useState } from 'react'
import { ChevronLeft, ChevronRight, Compass, Download, Play, Pause } from 'lucide-react'
import {
  Card,
  Button,
  Segmented,
  Statistic,
  BubbleChart,
  Histogram,
  histogramBins,
  RoseChart,
  DualAxisChart,
  ParallelCoordinates,
  WordCloudChart,
  MapChart,
  FlyLineChart,
  harborMap,
  harborPorts,
} from '../../lib/Primitives.tsx'
const css = `
.sky-harbor{container:isle / inline-size;min-width:0;color:var(--yuani-text);font:var(--yuani-text-md)/1.5 var(--yuani-font)}
.sky-banner{position:relative;height:186px;overflow:hidden;isolation:isolate;color:white;background:#164c73}
.sky-banner>svg{position:absolute;bottom:0;right:0;height:100%;z-index:-1}
.sky-caption{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;box-sizing:border-box;height:100%;padding:0 5.6%;background:linear-gradient(90deg,#0d365aeb,#0b416c85 28%,transparent 66%)}
.sky-caption small{color:#fff5cd;letter-spacing:.17em;font-weight:630;font-size:11px;display:flex;align-items:center;gap:7px}
.sky-caption b{font-size:30px;letter-spacing:.08em;font-weight:720;margin:5px 0}
.sky-caption span{font-size:13px;letter-spacing:.04em}
.sky-cabin{display:grid;grid-template-columns:minmax(0,1fr);padding:19px 22px;gap:16px}
.sky-row,.sky-sail,.sky-count,.sky-info{display:flex;align-items:center;gap:9px}
.sky-row{flex-wrap:wrap;justify-content:space-between}
.sky-count{align-items:baseline;font-size:13px;color:var(--yuani-muted)}
.sky-sail button{min-width:32px;width:32px;height:32px;min-height:32px;padding:0;border-radius:50%}
.sky-sail b{min-width:42px;text-align:center}
.sky-info{padding:13px 16px;justify-content:space-between;border-radius:13px;background:var(--yuani-canvas);color:var(--yuani-muted);font-size:13px;line-height:1.7}
.sky-info b{display:block;color:var(--yuani-text);font-size:14px}
.sky-info svg{flex:none}
.sky-panel{display:grid;align-items:center;min-height:274px;grid-template-columns:minmax(0,1fr)}
@container isle (max-width:465px){
.sky-cabin{padding:14px;gap:14px}
.sky-caption{justify-content:flex-start;padding-top:18px;background:linear-gradient(115deg,#0d365ad9,#0b416c5e 40%,transparent 65%)}
.sky-caption b{font-size:24px;margin:2px 0}
.sky-caption span{font-size:12px}
.sky-banner>svg{height:160px;right:-25px;mask-image:linear-gradient(transparent,#000 15%)}
.sky-sail{justify-content:space-between;width:100%}
.sky-cabin .yuani-segmented button{padding-inline:9px}
.sky-cabin .sky-save{width:32px;min-width:32px;padding:0}.sky-save span{display:none}
.sky-info svg{width:50px}
}
@container isle (max-width:340px){
.sky-banner>svg{height:136px;right:-35px}
.sky-caption{padding-top:13px}
.sky-caption small{font-size:10px}
.sky-info{padding:11px}.sky-info svg{display:none}
}
@media(prefers-reduced-motion:no-preference){
.sky-orb{animation:isle-bob 5s ease-in-out alternate infinite;transform-origin:0 0}
.sky-mist{animation:isle-mist 16s ease-in-out infinite alternate}
.sky-sun,.sky-banner stop,.sky-boat{transition:transform .9s var(--yuani-ease-out),stop-color .86s}
.sky-wave{animation:isle-wave 3s ease-in-out infinite alternate}
.sky-panel{animation:isle-in .4s var(--yuani-ease-out)}
@keyframes isle-bob{0%{transform:translate(-4px,4px) rotate(-4deg)}100%{transform:translate(6px,-5px) rotate(3deg)}}
@keyframes isle-mist{to{transform:translateX(33px)}}
@keyframes isle-wave{from{opacity:.22}to{opacity:.7;transform:translateX(-7px)}}
@keyframes isle-in{from{transform:translateY(6px);opacity:0}}
}`
const skies = [
  ['#2366a8', '#73c7dc', '#ffe3ac'],
  ['#575ca7', '#e89c98', '#ffe1a0'],
  ['#164281', '#41afbd', '#c7f1d7'],
]
export function Vista({ day, island }: { day: number; island: number }) {
  const id = useId()
  const fill = (key: string) => 'url(#' + id + key + ')'
  const colors = skies[day]
  return (
    <div className="sky-banner">
      <svg viewBox="0 0 660 186" aria-hidden>
        <defs>
          <linearGradient id={id + 'air'} x2="0" y2="1">
            {colors.map((color, i) => (
              <stop key={i} offset={i / 2} stopColor={color} />
            ))}
          </linearGradient>
          <linearGradient id={id + 'sea'} x2=".12" y2="1">
            <stop stopColor="#68c9c6" />
            <stop offset=".5" stopColor="#3489a2" />
            <stop offset="1" stopColor="#194976" />
          </linearGradient>
          <linearGradient id={id + 'light'} x2=".95" y2=".3">
            <stop stopColor="#ffe2a6" stopOpacity=".7" />
            <stop offset=".42" stopColor="#fff" stopOpacity="0" />
            <stop offset=".98" stopColor="#621142" stopOpacity=".5" />
          </linearGradient>
          <path id={id + 'silk'} d="M-7 37Q-15 27 -27 14C-52 -17 -31 -50 0 -50S52 -17 27 14Q15 27 7 37Z" />
        </defs>
        <rect width="660" height="134" fill={fill('air')} />
        <g className="sky-sun" style={{ transform: 'translate(422px,' + [86, 110, 68][day] + 'px)' }}>
          {[64, 45, 29].map((r, i) => (
            <circle key={r} r={r} fill="#fff4c6" opacity={[0.09, 0.17, 1][i]} />
          ))}
        </g>
        <g className="sky-mist" fill="#fffbdf" opacity=".73">
          <path d="M278 56q5-5 22-5q13-16 24-3q9-5 14 2q12-1 20 6ZM577 29q11-4 19-3q11-14 19-3q12-4 17 2l21 4Z" />
          <path d="M334 86l44-2 15 2ZM536 77q22-4 32-2l40 2Z" />
        </g>
        <path
          fill="#567ea2"
          opacity=".65"
          d="M0 120L210 73 269 105 310 91 334 98 383 126 423 133 494 104 507 104 537 119 576 89 610 96 660 60V134H0Z"
        />
        <path
          fill="#336b85"
          d="M0 132L260 110 315 127 361 117 378 121 401 134 468 134 517 121 530 115 586 104 660 110V141H0Z"
        />
        <path fill={fill('sea')} d="M0 132H660V186H0Z" />
        {Array.from({ length: 32 }, (_, i) => (
          <rect
            className="sky-wave"
            key={i}
            x={399 + 14 * Math.sin(i) * (1 + i * 0.11)}
            y={133 + i * 1.68}
            width={5 + 22 * (1 + Math.cos(i))}
            height={1}
            rx={0.5}
            fill="#ffedbc"
            style={{ animationDelay: -i * 0.73 + 's' }}
          />
        ))}
        <path d="M660 76l-36 17 -27 3 -11 12 -23 5 -34 23 -43 9 20 4h154Z" fill="#16526a" />
        <path d="M529 136l34-23 23-5 11-12 27-3 36-17v19l-41 7-32 16-15 1Z" fill="#589b89" />
        <path d="M0 74L192 98 242 120 283 125 329 153 361 159 300 164H0Z" fill="#123c60" />
        <path d="M660 133l-35 7-36 20-70 16-33 10h174Z" fill="#113951" />
        <path d="M624 140l-35 20-70 16 46-5 52-20 43-6v-12Z" fill="#31807b" />
        <g className="sky-boat" style={{ transform: 'translate(' + (357 + island * 29) + 'px,160px)' }}>
          <path d="M-9 0H12L7 4H-5Z" fill="#15355a" />
          <path d="M0-18V-2H-9Z" fill="#fff2cd" />
          <path d="M2-15V-2H10Z" fill="#fdb467" />
          <path d="M-18 6H8" stroke="#fff" opacity=".6" />
        </g>
        <g fill="none" stroke="#184460" strokeWidth="1.6" strokeLinecap="round">
          <path d="M406 40q5-1 8 3q2-5 6-6M386 45q3 0 5 2q1-4 4-4M429 28q4 0 6 3q2-5 6-5" />
        </g>
        {[
          [326, 87, 0.39],
          [597, 65, 0.48],
          [500, 64, 1],
        ].map(([x, y, s], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
            <g className="sky-orb" style={{ animationDelay: -i * 2 + 's' }}>
              <path d="M-8 34L-5 46M8 34L5 46" stroke="#573042" strokeWidth="1.3" />
              <path d="M-7 44H7L5 53H-5Z" fill="#673b38" />
              <rect x="-7" width="14" y="44" height="3" rx="1" fill="#e6994a" />
              <use href={'#' + id + 'silk'} fill={['#f79836', '#047d80', '#e84835'][i]} />
              <path d="M-5 37Q-48 -41 0 -50Q-21 -41 -2 37ZM5 37Q48 -41 0 -50Q21 -41 2 37Z" fill="#fff3cb" />
              <path d="M-32 5Q0 15 32 5L28 12Q0 22 -28 12Z" fill={i === 2 ? '#e8912c' : '#ffe8ad'} />
              <use href={'#' + id + 'silk'} fill={fill('light')} />
              <path d="M-7 35H7" stroke="#91422c" strokeWidth="4" />
            </g>
          </g>
        ))}
      </svg>
      <div className="sky-caption">
        <small>
          <Compass size={15} />
          ISLAND HOP
        </small>
        <b>漫游群岛</b>
        <span>热气球节　/　{harborPorts[island].label}站</span>
      </div>
    </div>
  )
}
const days = ['首日', '次日', '闭幕日']
const hours = ['06时', '07时', '08时', '09时', '16时', '17时']
const modes = {
  航程: ['气泡图', '平行坐标图'],
  航线: ['地图', '飞线图'],
  班次: ['双轴图', '直方图'],
  印象: ['玫瑰图', '词云图'],
}
const bearings = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
const accents = ['#2376bc', '#118277', '#ee8050', '#815fc4', '#c84472', '#248ca9']
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0)
function records(day: number) {
  return harborPorts.map(({ id, label }, i) => {
    const phase = i * 7 + day * 13
    const groups = hours.map((_, h) =>
      Array.from({ length: 1 + ((i * 2 + day) % 4) + ((h * 3 + phase) % 4) }, (_, j) => ({
        count: 3 + ((phase + h * 5 + j * 3) % 7),
        time:
          [43, 65, 37, 84, 54, 72][i] +
          day * 3 +
          Math.round(6 * Math.sin(phase + h) + 8 * Math.sin(j * 7 + h * 2)),
      })),
    )
    const people = groups.map((g) => sum(g.map((f) => f.count)))
    const minutes = groups.map((g) => Math.round(sum(g.map((f) => f.time)) / g.length))
    const samples = groups.flat().map((f) => f.time)
    const wind = bearings.map((label, k) => ({
      label,
      value: Math.round(17 + 12 * Math.cos(0.78 * (phase - k)) + 4 * Math.sin(k * 3 + i + day)),
      color: accents[(k + i) % 6],
    }))
    const words =
      '云海 落日 日出 蔚蓝 灯塔 海风 漂浮 海岛 小船 山谷 飞鸟 花田 沙滩 礁石 彩虹 暖阳 远山 天空 松林 晚霞 倒影 远方'
        .split(' ')
        .map((label, k) => ({
          label,
          value: Math.round(8 + 49 * Math.pow(0.5 + 0.5 * Math.sin(phase + k * 2.4), 3)),
        }))
    return {
      id,
      label,
      target: harborPorts[(i + 1 + day) % 6],
      distance: [12, 24, 17, 32, 8, 29][i] + (i % 2 === 0 ? -1 : 1) * day,
      time: Math.round(sum(samples) / samples.length),
      total: sum(people),
      people,
      minutes,
      samples,
      wind,
      words,
    }
  })
}
function download(d: number) {
  const rows = [
    [
      '日期',
      '出发站',
      '到达站',
      '距离（千米）',
      '平均时长（分钟）',
      '班次',
      '总人数',
      ...hours.map((h) => h + '人数'),
      ...hours.map((h) => h + '平均时长（分钟）'),
    ],
    ...records(d).map((r) => [
      days[d],
      r.label,
      r.target.label,
      r.distance,
      r.time,
      r.samples.length,
      r.total,
      ...r.people,
      ...r.minutes,
    ]),
  ]
  const csv = rows.map((row) => row.join(',')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  a.download = '漫游群岛-' + days[d] + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1200)
}
export default function SkyHarbor() {
  const [day, date] = useState(0),
    [island, visit] = useState(1),
    [playing, play] = useState(false)
  const [view, switchView] = useState<keyof typeof modes>('航程'),
    [type, show] = useState(0),
    [detail, pick] = useState<number | null>(null)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      visit((i) => (i + 1) % 6)
      pick(null)
    }, 3200)
    return () => clearInterval(t)
  }, [playing])
  function go(i: number) {
    visit(i)
    play(false)
    pick(null)
  }
  const mode = modes[view][type]
  const list = records(day),
    now = list[island]
  const atlas = { height: 253, selected: island, onSelect: go, legend: false }
  const chart = {
    height: 250,
    selected: detail,
    onSelect: (i: number) => {
      play(false)
      pick(i)
    },
  }
  const low = Math.floor(Math.min(...now.samples) / 5) * 5
  const high = Math.ceil(Math.max(...now.samples) / 5) * 5
  const bins = { min: low, max: high, bins: (high - low) / 5 }
  const ranges = histogramBins(now.samples, bins)
  function graph() {
    switch (mode) {
      case '气泡图':
        return (
          <BubbleChart
            {...atlas}
            aria-label="六站距离、时长与客流"
            data={list.map((r, i) => ({
              label: r.label,
              x: r.distance,
              y: r.time,
              size: r.total,
              color: accents[i],
            }))}
            xLabel="距离"
            xUnit=" km"
            yLabel="时长"
            unit=" 分钟"
            sizeLabel="旅客"
            sizeUnit=" 人"
            maxRadius={24}
          />
        )
      case '平行坐标图':
        return (
          <ParallelCoordinates
            {...atlas}
            aria-label="六个岛站对比"
            axes={[
              { label: '距离', unit: ' km' },
              { label: '时长', unit: ' 分钟' },
              { label: '班次', unit: ' 班' },
              { label: '客流', unit: ' 人' },
            ]}
            data={list.map((r, i) => ({
              label: r.label,
              values: [r.distance, r.time, r.samples.length, r.total],
              color: accents[i],
            }))}
          />
        )
      case '地图':
        return (
          <MapChart
            {...atlas}
            geo={harborMap}
            data={list.map((r) => ({ id: r.id, label: r.label, value: r.total }))}
            unit=" 人"
            showValues
            aria-label="出发站客流"
            legend
          />
        )
      case '飞线图':
        return (
          <FlyLineChart
            {...atlas}
            aria-label="岛站客流方向"
            points={harborPorts}
            geo={harborMap}
            routes={list.map((r, i) => ({
              source: r.id,
              target: r.target.id,
              value: r.total,
              color: accents[i],
            }))}
            unit=" 人"
          />
        )
      case '双轴图':
        return (
          <DualAxisChart
            {...chart}
            aria-label="出发人数与平均飞行时长"
            labels={hours}
            left={{ name: '旅客', values: now.people, color: '#277eaa' }}
            right={{ name: '平均时长', values: now.minutes, color: '#dd7046' }}
            leftUnit=" 人"
            rightUnit=" 分钟"
            smooth
          />
        )
      case '直方图':
        return (
          <Histogram
            {...chart}
            {...bins}
            aria-label="飞行时长分布"
            data={now.samples}
            unit=" 分钟"
            showValues
            color="#218696"
          />
        )
      case '玫瑰图':
        return (
          <RoseChart
            {...chart}
            data={now.wind}
            unit=" 次"
            innerRadius={0.34}
            centerLabel="观测"
            legend={false}
            aria-label="风向观测频次"
          />
        )
      case '词云图':
        return (
          <WordCloudChart
            {...chart}
            aria-label="飞行留言热词"
            data={now.words}
            unit=" 条"
            seed={island + day * 7}
            rotation="mixed"
          />
        )
    }
  }
  const bin = detail === null ? null : ranges[detail]
  const wind = now.wind.reduce((a, b) => (a.value >= b.value ? a : b)),
    word = now.words.reduce((a, b) => (a.value >= b.value ? a : b))
  const insight = {
    航程:
      now.distance +
      ' km · 平均 ' +
      now.time +
      ' 分钟。' +
      (type ? '每条线代表一个出发站。' : '气泡面积表示旅客人数。'),
    航线:
      now.label +
      ' → ' +
      now.target.label +
      ' · ' +
      now.samples.length +
      ' 班，共 ' +
      now.total +
      ' 人。' +
      (type ? '点选航线切换出发站。' : '选择岛屿查看本站航线。'),
    班次: type
      ? bin
        ? '[' +
          bin.low +
          ', ' +
          bin.high +
          (bin.high === high ? ']' : ')') +
          ' 分钟 · ' +
          bin.count +
          ' 班，占比 ' +
          bin.percent.toFixed(1) +
          '%。'
        : '共 ' + now.samples.length + ' 班，按 5 分钟分组。点选区间查看占比。'
      : detail === null
        ? '柱形表示出发人数，折线表示每班平均飞行时长。'
        : hours[detail] +
          ' · 出发 ' +
          now.people[detail] +
          ' 人，平均飞行 ' +
          now.minutes[detail] +
          ' 分钟。',
    印象: type
      ? '「' +
        (now.words[detail ?? -1] ?? word).label +
        '」出现在 ' +
        (now.words[detail ?? -1] ?? word).value +
        ' 条游客留言中。'
      : (detail === null ? '主导风向为' : '所选方位为') +
        (now.wind[detail ?? -1] ?? wind).label +
        '风，共观测到 ' +
        (now.wind[detail ?? -1] ?? wind).value +
        ' 次。',
  }
  return (
    <div className="sky-harbor">
      <style>{css}</style>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Vista island={island} day={day} />
        <div className="sky-cabin">
          <div className="sky-row">
            <Segmented
              options={days}
              value={days[day]}
              aria-label="观光日"
              onChange={(v) => {
                date(days.indexOf(v))
                go(island)
              }}
            />
            <Button
              aria-label="下载当天记录"
              className="sky-save"
              variant="secondary"
              onClick={() => download(day)}
            >
              <Download size={15} />
              <span>下载记录</span>
            </Button>
          </div>
          <div className="sky-row">
            <div className="sky-count">
              本站旅客
              <Statistic value={now.total} duration={460} suffix="人" valueStyle={{ fontSize: 25 }} />
            </div>
            <div className="sky-sail">
              <Button aria-label="上一站" variant="secondary" onClick={() => go((island + 5) % 6)}>
                <ChevronLeft size={16} />
              </Button>
              <b>{now.label}</b>
              <Button aria-label="下一站" variant="secondary" onClick={() => go((island + 1) % 6)}>
                <ChevronRight size={16} />
              </Button>
              <Button aria-label={playing ? '暂停漫游' : '自动漫游'} onClick={() => play(!playing)}>
                {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </Button>
            </div>
          </div>
          <Segmented
            options={Object.keys(modes)}
            value={view}
            aria-label="漫游视角"
            block
            onChange={(v) => {
              switchView(v as keyof typeof modes)
              show(0)
              pick(null)
            }}
          />
          <div className="sky-row">
            <strong>
              {
                {
                  航程: '六站对比',
                  航线: '岛间客流',
                  班次: '飞行记录',
                  印象: type ? '游客留言' : '当日风向',
                }[view]
              }
            </strong>
            <Segmented
              options={modes[view]}
              value={mode}
              aria-label="图表类型"
              onChange={(v) => {
                show(modes[view].indexOf(v))
                pick(null)
              }}
            />
          </div>
          <div key={mode} className="sky-panel">
            {graph()}
          </div>
          <div className="sky-info">
            <div>
              <b>
                {days[day]} · {now.label}站　{now.total} 人
              </b>
              {insight[view]}
            </div>
            <svg viewBox="0 0 84 35" width="84" height="35" role="img" aria-label="六站旅客人数对比">
              {list.map((r, i) => (
                <rect
                  key={i}
                  x={i * 14}
                  width="10"
                  y={35 - r.total / 6}
                  height={r.total / 6}
                  rx="3"
                  fill={i === island ? accents[i] : '#9ecbda'}
                />
              ))}
            </svg>
          </div>
          <small style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
            模拟数据 · 下载当天 6 个岛站的客流、班次与飞行时长
          </small>
        </div>
      </Card>
    </div>
  )
}
