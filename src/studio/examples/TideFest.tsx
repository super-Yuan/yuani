import { useEffect, useId, useState } from 'react'
import { Download, Play, Pause, AudioLines, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Button,
  Card,
  Segmented,
  Statistic,
  LineChart,
  BarChart,
  PieChart,
  AreaChart,
  ScatterChart,
  RadarChart,
  FunnelChart,
  GaugeChart,
} from '../../lib/Primitives.tsx'

const styles = `
.yfest{container:fest / inline-size; color:var(--yuani-text); font:var(--yuani-text-md)/1.5 var(--yuani-font); min-width:0}
.yfest .fest-banner{color:#fff;position:relative;background:#182452;height:152px;isolation:isolate;overflow:hidden}
.fest-banner>svg{position:absolute;right:0;bottom:0;height:100%;z-index:-1}
.fest-titles{padding:0 5%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;background:linear-gradient(90deg,#101946ee,#121b5055 46%,transparent 68%)}
.fest-titles b{font-size:29px;font-weight:760;letter-spacing:.075em;margin:4px 0}
.fest-titles small{letter-spacing:.21em;font-weight:630;font-size:11px;display:flex;align-items:center;gap:6px;color:#fff0bd}
.fest-titles span{font-size:13px;color:#f6efff}
.fest-panel{padding:18px 21px;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
.fest-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.fest-stat{display:flex;gap:10px;align-items:baseline}
.fest-note{color:var(--yuani-muted);font-size:13px;line-height:1.7}
.fest-clock{display:flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums}
.fest-clock button{padding:0;width:32px;height:32px;min-height:32px;border-radius:50%}
.fest-clock strong{min-width:46px;text-align:center}
.fest-chart{min-height:256px;display:grid;align-items:center;grid-template-columns:minmax(0,1fr)}
.fest-status{padding:12px 14px;border-radius:12px;background:var(--yuani-canvas);color:var(--yuani-muted);font-size:13px;line-height:1.65}
.fest-status b{color:var(--yuani-text);margin-right:.6em}
@container fest (max-width:470px){
.fest-panel{padding:15px;gap:13px}
.fest-titles{justify-content:flex-start;padding:18px 6%;background:linear-gradient(110deg,#131646ed,#13164673 53%,transparent 78%)}
.fest-titles b{font-size:23px}.fest-titles small{font-size:10px}
.fest-banner>svg{height:100%;right:-22px}
.fest-titles span{font-size:12px}
.fest-row .fest-dl{padding:0;width:34px;min-width:34px}.fest-dl span{display:none}
.fest-panel .yuani-segmented button{padding-inline:9px}
.fest-clock{width:100%;justify-content:space-between}
.fest-stat{flex-wrap:wrap}
}
@container fest (max-width:360px){
.yfest .fest-banner{height:174px}
.fest-banner>svg{height:120px;right:-21px;mask-image:linear-gradient(transparent,#000 24%)}
.fest-titles{background:linear-gradient(110deg,#131646e0,transparent 84%);padding-top:13px}
.fest-titles b{margin:2px 0}
}
@media(prefers-reduced-motion:no-preference){
.fest-sky,.fest-sun{transition:opacity 1s ease,transform 1.25s cubic-bezier(.16,1,.3,1)}
.fest-laser{animation:fest-sway 4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.fest-eq{animation:fest-meter .68s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.fest-chart{animation:fest-reveal .36s var(--yuani-ease-out)}
.fest-goers{animation:fest-lift 1.36s ease-in-out infinite alternate}
@keyframes fest-reveal{from{opacity:0;transform:translateY(7px)}}
@keyframes fest-meter{from{scale:1 .25}to{scale:1 1.12}}
@keyframes fest-lift{to{translate:0 3px}}
@keyframes fest-sway{from{rotate:-13deg}to{rotate:13deg}}
}`

export function BeachStage({ hour, day }: { hour: number; day: number }) {
  const id = useId()
  const paint = (key: string) => 'url(#' + id + key + ')'
  const dusk = Math.min(1, Math.max(0, (hour - 2) / 5))
  return (
    <div className="fest-banner">
      <svg viewBox="0 0 610 160" aria-hidden>
        <defs>
          <linearGradient id={id + 'sky'} x2="0" y2="1">
            <stop stopColor={['#417df6', '#7263e1', '#266dc9'][day]} />
            <stop offset=".55" stopColor={['#fb99b7', '#ff8395', '#9adbea'][day]} />
            <stop offset="1" stopColor="#ffcc6f" />
          </linearGradient>
          <linearGradient id={id + 'night'} x2="0" y2="1">
            <stop stopColor="#0a1750" />
            <stop offset=".65" stopColor="#563ca8" />
            <stop offset="1" stopColor="#ee5a88" />
          </linearGradient>
          <linearGradient id={id + 'hall'} x2="0" y2="1">
            <stop stopColor="#ffd57d" />
            <stop offset=".48" stopColor="#ff638a" />
            <stop offset="1" stopColor="#9231dd" />
          </linearGradient>
          <radialGradient id={id + 'sun'}>
            <stop stopColor="#fff8ad" />
            <stop offset="1" stopColor="#ffc074" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'light'} x2="0" y2="1">
            <stop stopColor="#ffedb2" stopOpacity="0" />
            <stop offset="1" stopColor="#fffaf0" stopOpacity=".84" />
          </linearGradient>
        </defs>
        <rect width="610" height="160" fill={paint('sky')} />
        <rect className="fest-sky" width="610" height="160" fill={paint('night')} opacity={dusk} />
        <g className="fest-sky" opacity={0.28 + dusk * 0.72} fill="white">
          {Array.from({ length: 44 }, (_, i) => (
            <circle
              key={i}
              cx={210 + ((i * 113) % 400)}
              cy={7 + ((i * 47) % 85)}
              r={i % 4 === 0 ? 1.15 : 0.65}
            />
          ))}
        </g>
        <g
          className="fest-sun"
          style={{ transform: 'translate(' + (326 + hour * 4) + 'px,' + (24 + hour * 12) + 'px)' }}
        >
          <circle r="80" fill={paint('sun')} />
          <circle r="26" fill="#fff4b3" />
        </g>
        <path
          d="M194 63h111m-4 3h39m-80 11h126M475 24h85m-39 5h72"
          fill="none"
          stroke="#fff4e4"
          strokeWidth="2"
          opacity=".46"
          strokeLinecap="round"
        />
        <path
          d="M0 109l148 -15 48 12 66 -19 29 17 18 -4 31 11 53 -12 66 6 142 -23 11 -4v57H0"
          fill="#53368e"
          opacity=".66"
        />
        <path fill="#454fa9" d="M0 110H610V160H0z" />
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            stroke={i % 3 ? '#ffbb9d' : '#fff0aa'}
            strokeWidth="1.5"
            opacity=".65"
            d={'M' + (282 + ((i * 37) % 83)) + ' ' + (111 + i * 1.8) + 'h' + (12 + ((i * 13) % 47))}
          />
        ))}
        <g fill={paint('light')}>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              className="fest-laser"
              style={{ animationDelay: -i * 2.2 + 's' }}
              d={'M' + (410 + i * 38) + ' 118L' + (338 + i * 81) + ' -6h48Z'}
            />
          ))}
        </g>
        <g fill="#191954">
          <path d="M378 124V62L462 40L547 62V124H529V70L462 54L395 70V124Z" />
          <path
            fill="none"
            stroke="#ffaf8e"
            strokeWidth="2.5"
            d="M378 65L462 43L547 65M402 111V74L462 57L522 74V111"
          />
          <path d="M406 120V77L462 62L518 77V120Z" fill={paint('hall')} />
          <path d="M374 64V38l25 7 -22 7v12M547 64V38l25 7 -22 7v12" fill="#ff536e" />
          <path d="M386 67V125M538 67V125" stroke="#8177ed" strokeWidth="4" strokeDasharray="5 3" />
          {[357, 550].map((x) => (
            <g key={x}>
              <rect x={x} y="89" width="19" height="35" rx="2" />
              {[97, 113].map((y) => (
                <circle key={y} cx={x + 9.5} cy={y} r="6" stroke="#8568d9" strokeWidth="2" />
              ))}
            </g>
          ))}
          <path d="M349 119H577V136H349z" />
          {Array.from({ length: 22 }, (_, i) => {
            const h = 8 + Math.abs(25 * Math.cos(i * 0.42))
            return (
              <rect
                key={i}
                x={409 + i * 4.9}
                y={117 - h}
                width="3"
                height={h}
                rx="1.5"
                className="fest-eq"
                fill="#ffe1b2"
                style={{ animationDelay: i * -0.18 + 's' }}
              />
            )
          })}
          <path d="M444 121v-13h36v13M457 109v-7q5-4 10 0v7" />
          <circle cx="462" cy="98" r="4" />
        </g>
        {[0, 1].map((layer) => (
          <g
            key={layer}
            fill={layer ? '#0f143d' : '#352170'}
            stroke={layer ? '#0f143d' : '#352170'}
            className="fest-goers"
            style={{ animationDelay: layer ? '-.9s' : '0s' }}
          >
            <path d={'M0 ' + (146 + layer * 6) + 'Q304 156 612 ' + (129 + layer * 12) + 'V166H0Z'} />
            {Array.from({ length: 40 }, (_, i) => (
              <g
                key={i}
                transform={
                  'translate(' + (202 + i * 11 + layer * 5) + ' ' + (133 + ((i * 13) % 9) + layer * 10) + ')'
                }
              >
                <circle r={4 + (i % 3)} />
                <path d="M-7 19V10Q0 -2 7 10V19" />
                {i % 3 === 0 && (
                  <path
                    d={'M-4 11L-10 1L-12 -9M4 10L10 3L' + (16 - (i % 8)) + ' -10'}
                    fill="none"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                )}
                {i % 6 === 0 && (
                  <path d="M-12 -9l-3 -9" stroke="#6bffef" strokeWidth="2.6" strokeLinecap="round" />
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <div className="fest-titles">
        <small>
          <AudioLines size={16} />
          TIDE FEST
        </small>
        <b>潮音音乐节</b>
        <span>海湾公园 · 第 {day + 1} 天</span>
      </div>
    </div>
  )
}

const days = ['周五', '周六', '周日']
const labels = Array.from({ length: 9 }, (_, i) => 14 + i + ':00')
const venues = ['海浪台', '日落台', '林间台']
const colors = ['#375de6', '#ec6353', '#129e8b']
const views = {
  人流: ['折线图', '面积图'],
  舞台: ['饼图', '柱状图'],
  体验: ['散点图', '雷达图'],
  入场: ['漏斗图', '仪表盘'],
}
const dimensions = ['音效', '灯光', '视野', '交通', '餐饮', '秩序']
const gates = ['当日预约', '已抵达', '已核验', '已入场']
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
function schedule(d: number) {
  const tickets = [12500, 16800, 14800][d]
  return labels.map((label, i) => {
    const gate = [1, 0.12, 0.075, 0].map((v, k) =>
      k === 0
        ? tickets
        : Math.round(
            tickets *
              Math.min(0.99, [0.12, 0.21, 0.36, 0.48, 0.62, 0.76, 0.86, 0.92, 0.94][i] + v * (1 - i / 9)),
          ),
    )
    const count = Math.round(gate[3] * [0.97, 0.97, 0.95, 0.92, 0.93, 0.91, 0.88, 0.79, 0.58][i])
    const a = Math.round(count * [0.41, 0.51, 0.36, 0.43, 0.52, 0.38, 0.49, 0.6, 0.52][(i + d) % 9])
    const b = Math.round(
      (count - a) * [0.54, 0.33, 0.45, 0.68, 0.48, 0.55, 0.34, 0.64, 0.37][(i + 2 * d) % 9],
    )
    const stage = [a, b, count - a - b]
    const x = [5, 9, 12, 15, 14, 10, 7, 4, 3][i] + d * 2
    const scores = [
      89 + d * 3,
      78 + 2 * i,
      96 - Math.floor(count / 610),
      98 - x,
      86 + ((i * 5) % 9),
      100 - Math.round(x * 1.3),
    ]
    return { label, stage, count, gate, x, scores, y: Math.round((sum(scores) / scores.length) * 10) / 10 }
  })
}
function download(day: string, rows: ReturnType<typeof schedule>) {
  const records = [
    ['演出日', '时段', '在场人数', ...venues, ...gates, '排队分钟', '体验均分', ...dimensions],
    ...rows.map((r) => [day, r.label, r.count, ...r.stage, ...r.gate, r.x, r.y, ...r.scores]),
  ]
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + records.map((r) => r.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = '潮音音乐节-' + day + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1200)
}
export default function TideFest() {
  const [day, choose] = useState(days[1])
  const [hour, select] = useState(4)
  const [playing, play] = useState(false)
  const [view, setView] = useState<keyof typeof views>('人流')
  const [type, show] = useState(0)
  const [stage, pick] = useState(0)
  const [dimension, inspect] = useState(0)
  const [gate, track] = useState(3)
  const d = days.indexOf(day)
  const rows = schedule(d),
    now = rows[hour]
  const time = (i: number) => {
    play(false)
    select(i)
  }
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => select((i) => (i + 1) % labels.length), 1800)
    return () => clearInterval(timer)
  }, [playing])
  const all = venues.map((name, s) => ({ name, color: colors[s], values: rows.map((r) => r.stage[s]) }))
  const traffic = { height: 216, unit: ' 人', labels, series: all, selected: hour, onSelect: time }
  const mode = views[view][type]
  const numbers = (n: number) => n.toLocaleString('zh-CN')
  const peak = rows.reduce((a, b) => (a.count >= b.count ? a : b))
  const percent = (v: number) => +(100 * v).toFixed(1) + '%'
  const legends = venues.map((label, s) => ({ label, value: now.stage[s], color: colors[s] }))
  const chart = () => {
    switch (mode) {
      case '折线图':
        return <LineChart {...traffic} zeroBaseline aria-label="各舞台在场人数" />
      case '面积图':
        return <AreaChart {...traffic} stacked aria-label="在场总人数与构成" />
      case '饼图':
        return (
          <PieChart
            height={218}
            unit=" 人"
            aria-label="各舞台人数占比"
            centerLabel="在场人数"
            data={legends}
            selected={stage}
            onSelect={pick}
          />
        )
      case '柱状图':
        return (
          <BarChart
            height={212}
            labels={venues}
            unit=" 人"
            aria-label="舞台与当日峰值比较"
            series={[
              { name: '当前人数', values: now.stage },
              { name: '各台峰值', color: '#ae95f4', values: all.map((s) => Math.max(...s.values)) },
            ]}
            selected={stage}
            onSelect={pick}
          />
        )
      case '散点图':
        return (
          <ScatterChart
            height={226}
            data={rows}
            aria-label="排队时间与体验得分"
            xLabel="排队"
            xUnit="分钟"
            yLabel="体验"
            unit="分"
            trend
            radius={7}
            selected={hour}
            onSelect={time}
          />
        )
      case '雷达图':
        return (
          <RadarChart
            height={226}
            max={100}
            labels={dimensions}
            series={[
              { name: now.label, values: now.scores },
              {
                name: '全天平均',
                values: dimensions.map((_, s) => Math.round(sum(rows.map((r) => r.scores[s])) / rows.length)),
              },
            ]}
            unit="分"
            aria-label="观演体验评分"
            selected={dimension}
            onSelect={inspect}
          />
        )
      case '漏斗图':
        return (
          <FunnelChart
            height={234}
            aria-label="预约到入场转化"
            data={gates.map((label, g) => ({ label, value: now.gate[g] }))}
            unit=" 人"
            rateBase="first"
            selected={gate}
            onSelect={track}
          />
        )
      case '仪表盘':
        return (
          <GaugeChart
            height={242}
            label="累计入场率"
            aria-label="累计入场率"
            value={(100 * now.gate[3]) / now.gate[0]}
            precision={1}
            goal={90}
            unit="%"
            bands={[
              { to: 60, color: '#587ce2' },
              { to: 90, color: '#7854d1' },
              { to: 100, color: '#0da58e' },
            ]}
          />
        )
    }
  }
  const notes = {
    人流: (
      <>
        <b>当日高峰</b>
        {peak.label} · {numbers(peak.count)} 人。选择时段或播放，回看三座舞台的人流变化。
      </>
    ),
    舞台: (
      <>
        <b>{venues[stage]}</b>
        {numbers(now.stage[stage])} 人，占全部在场观众的 {percent(now.stage[stage] / now.count)}。
      </>
    ),
    体验: type ? (
      <>
        <b>{dimensions[dimension]}</b>此时评分 {now.scores[dimension]} 分，六项平均 {now.y} 分。
      </>
    ) : (
      <>
        <b>{now.label}</b>平均排队 {now.x} 分钟，体验均分 {now.y} 分。点选样本切换时段。
      </>
    ),
    入场: type ? (
      <>
        <b>目标 90%</b>已入场 {numbers(now.gate[3])} 人，
        {now.gate[3] >= now.gate[0] * 0.9
          ? '已达成目标。'
          : '距目标还差 ' + numbers(Math.round(now.gate[0] * 0.9 - now.gate[3])) + ' 人。'}
      </>
    ) : (
      <>
        <b>{gates[gate]}</b>
        {numbers(now.gate[gate])} 人，占当日预约的 {percent(now.gate[gate] / now.gate[0])}。
      </>
    ),
  }
  return (
    <div className="yfest">
      <style>{styles}</style>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <BeachStage hour={hour} day={d} />
        <div className="fest-panel">
          <div className="fest-row">
            <Segmented aria-label="演出日" options={days} value={day} onChange={choose} />
            <Button
              variant="secondary"
              className="fest-dl"
              aria-label="下载当日报表"
              onClick={() => download(day, rows)}
            >
              <Download size={15} />
              <span>下载报表</span>
            </Button>
          </div>
          <div className="fest-row">
            <div className="fest-stat">
              <span className="fest-note">在场观众</span>
              <Statistic value={now.count} duration={480} valueStyle={{ fontSize: 25 }} suffix="人" />
            </div>
            <div className="fest-clock">
              <Button variant="secondary" aria-label="上一时段" onClick={() => time((hour + 8) % 9)}>
                <ChevronLeft size={16} />
              </Button>
              <strong>{now.label}</strong>
              <Button variant="secondary" aria-label="下一时段" onClick={() => time((hour + 1) % 9)}>
                <ChevronRight size={16} />
              </Button>
              <Button aria-label={playing ? '暂停回放' : '播放时段'} onClick={() => play(!playing)}>
                {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </Button>
            </div>
          </div>
          <Segmented
            aria-label="分析视角"
            block
            options={Object.keys(views)}
            value={view}
            onChange={(s) => {
              setView(s as keyof typeof views)
              show(0)
            }}
          />
          <div className="fest-row">
            <strong>
              {{ 人流: '分时人流', 舞台: '舞台热度', 体验: '观演体验', 入场: '入场进度' }[view]}
            </strong>
            <Segmented
              aria-label="图表类型"
              value={mode}
              options={views[view]}
              onChange={(s) => show(views[view].indexOf(s))}
            />
          </div>
          <div key={mode} className="fest-chart">
            {chart()}
          </div>
          <div className="fest-status">{notes[view]}</div>
          <small className="fest-note">模拟数据 · 报表包含当天 14–22 时的全部记录</small>
        </div>
      </Card>
    </div>
  )
}
