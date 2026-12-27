import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { AudioLines, ArrowRight, Pause, Play, SlidersHorizontal, RotateCcw } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  TimePicker,
  Slider,
  Rating,
  Steps,
  Collapse,
  Progress,
  Skeleton,
} from '../../lib/Primitives.tsx'

type Phase = 'edit' | 'prepare' | 'render' | 'paused' | 'review' | 'done'
const wave = [
  14, 26, 12, 30, 44, 24, 31, 19, 10, 9, 17, 34, 29, 49, 22, 31, 14, 9, 17, 34, 40, 31, 25, 11, 19, 28, 44,
  32, 16, 26, 17, 8, 17, 42, 28, 52, 22, 12, 32, 21, 12, 26, 15, 8,
]
function Waveform({ level, progress = 100 }: { level: number; progress?: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 352 60"
      width="100%"
      height="60"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
    >
      {wave.map((n, i) => {
        const h = 3 + (n * level) / 100
        return (
          <rect
            className="episode-bar"
            key={i}
            x={2 + i * 8}
            y={30 - h / 2}
            width={4}
            height={h}
            rx="2"
            fill={
              i * 100 >= progress * wave.length
                ? 'var(--yuani-border)'
                : i < 25
                  ? 'var(--yuani-primary)'
                  : 'var(--yuani-chart-2)'
            }
          />
        )
      })}
    </svg>
  )
}

export default function EpisodeStudio() {
  const [phase, setPhase] = useState<Phase>('edit')
  const [length, duration] = useState<number | null>(30)
  const [time, schedule] = useState('20:30')
  const [level, mix] = useState(75)
  const [value, progress] = useState(0)
  const [score, rate] = useState(0)
  const [panels, expand] = useState<string[]>([])
  const review = phase === 'review' || phase === 'done'
  const step = phase === 'edit' ? 0 : review ? (phase === 'done' ? 3 : 2) : 1
  const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
  const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
  const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

  // Keep the card in place when the expanded mixer gives way to the export view.
  const stage = useRef<HTMLDivElement>(null)
  const previousHeight = useRef(0)
  const changeStage = useCallback((next: Phase) => {
    previousHeight.current = stage.current?.getBoundingClientRect().height ?? 0
    setPhase(next)
  }, [])
  useLayoutEffect(() => {
    const element = stage.current
    const from = previousHeight.current
    previousHeight.current = 0
    if (!element || !from || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const to = element.getBoundingClientRect().height
    if (Math.abs(from - to) < 1) return
    const resize = element.animate?.(
      [
        { height: from + 'px', overflow: 'clip' },
        { height: to + 'px', overflow: 'clip' },
      ],
      { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => resize?.cancel()
  }, [step])

  // This demo runs locally. Pause and unmount both stop the active timer.
  useEffect(() => {
    if (phase === 'prepare') {
      const wait = window.setTimeout(() => setPhase('render'), 1000)
      return () => window.clearTimeout(wait)
    }
    if (phase !== 'render') return
    if (value === 100) {
      const finish = window.setTimeout(() => changeStage('review'), 440)
      return () => window.clearTimeout(finish)
    }
    const tick = window.setTimeout(() => progress(value + 5), 160)
    return () => window.clearTimeout(tick)
  }, [phase, value, changeStage])
  function edit() {
    progress(0)
    rate(0)
    changeStage('edit')
  }
  return (
    <Card style={{ ...stack, gap: 18, containerType: 'inline-size' }}>
      <style>{`
    .episode-fields{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}
    .episode-fields .yuani-field{gap:8px;font-size:13px}
    @container (max-width:345px){.episode-fields{grid-template-columns:minmax(0,1fr)}}
    .episode-header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .episode-cover{width:44px;height:44px}
    .episode-name{font-size:12px;color:var(--yuani-muted)}
    @container (max-width:250px){
      .episode-header{gap:6px}
      .episode-cover{width:36px;height:36px}
      .episode-name{font-size:11px}
    }
    @media(prefers-reduced-motion:no-preference){
     .episode-section{animation:episode-show .32s var(--yuani-ease-out)}
     .episode-bar{transition:fill .2s,y .12s,height .12s}
     @keyframes episode-show{from{opacity:.3;transform:translateY(5px)}}
    }
  `}</style>
      <div className="episode-header">
        <div
          aria-hidden
          className="episode-cover"
          style={{
            display: 'grid',
            placeItems: 'center',
            color: 'white',
            borderRadius: 12,
            background:
              'radial-gradient(circle at 83% 15%,#84e9cf,transparent 50%),linear-gradient(145deg,#6758da,#244cce)',
          }}
        >
          <AudioLines size={25} />
        </div>
        <div style={{ marginRight: 'auto' }}>
          <strong style={{ fontSize: 16 }}>晚风电台</strong>
          <div className="episode-name">EP. 08 · 城市的声音</div>
        </div>
        <Badge tone={phase === 'done' ? 'success' : 'primary'}>
          {phase === 'done' ? '已评分' : '本地模拟'}
        </Badge>
      </div>
      <Steps
        current={step}
        aria-label="节目制作进度"
        items={[{ title: '设置' }, { title: '导出' }, { title: '评分' }]}
      />
      <div ref={stage}>
        {phase === 'edit' ? (
          <div className="episode-section" style={stack} key="edit">
            <div className="episode-fields">
              <div className="yuani-field">
                节目时长
                <NumberInput
                  min={10}
                  max={60}
                  step={5}
                  value={length}
                  suffix="分钟"
                  aria-label="节目时长"
                  onChange={duration}
                />
              </div>
              <div className="yuani-field">
                发布时间
                <TimePicker
                  value={time}
                  aria-label="发布时间"
                  minuteStep={15}
                  clearable={false}
                  onChange={schedule}
                />
              </div>
            </div>
            <Collapse
              aria-label="音频选项"
              value={panels}
              onChange={expand}
              items={[
                {
                  value: 'mix',
                  title: (
                    <span style={{ ...row, gap: 8 }}>
                      <SlidersHorizontal size={16} aria-hidden />
                      混音设置<span style={muted}>{level}%</span>
                    </span>
                  ),
                  content: (
                    <div style={{ ...stack, gap: 8 }}>
                      <Waveform level={level} />
                      <Slider
                        aria-label="人声音量"
                        value={level}
                        onChange={mix}
                        aria-valuetext={level + '%'}
                      />
                      <span style={muted}>调整人声音量，预览波形变化</span>
                    </div>
                  ),
                },
              ]}
            />
            <Button disabled={length === null || !time} onClick={() => changeStage('prepare')}>
              模拟导出
              <ArrowRight size={16} aria-hidden />
            </Button>
          </div>
        ) : (
          <div className="episode-section" key={review ? 'review' : 'render'} style={stack}>
            <div
              style={{ ...stack, gap: 10, padding: 16, background: 'var(--yuani-canvas)', borderRadius: 10 }}
            >
              <div style={{ ...row, justifyContent: 'space-between' }}>
                <strong role="status">
                  {
                    {
                      prepare: '读取音轨',
                      render: '混音导出中',
                      paused: '已暂停',
                      review: '导出完成',
                      done: '导出完成',
                    }[phase]
                  }
                </strong>
                <span style={muted}>
                  {length} 分钟 · {time} 发布
                </span>
              </div>
              <Skeleton variant="rect" loading={phase === 'prepare'} height={60} aria-label="正在读取音轨">
                <Waveform level={level} progress={value} />
              </Skeleton>
              <Progress
                value={phase === 'prepare' ? undefined : value}
                tone={review ? 'success' : 'primary'}
                aria-label="音频导出"
              />
            </div>
            {review ? (
              <div style={{ ...row, justifyContent: 'center' }}>
                <Rating
                  aria-label="成品评分"
                  value={score}
                  allowHalf
                  readOnly={phase === 'done'}
                  onChange={rate}
                />
                <span style={muted}>{score ? score + ' / 5' : '评价成品'}</span>
              </div>
            ) : null}
            <div style={row}>
              <Button variant="secondary" style={{ flex: '1 0 auto' }} onClick={edit}>
                <RotateCcw size={15} aria-hidden />
                {review ? '重新编辑' : '取消导出'}
              </Button>
              {review ? (
                phase === 'review' && (
                  <Button style={{ flex: '1 0 auto' }} disabled={!score} onClick={() => setPhase('done')}>
                    保存评分
                  </Button>
                )
              ) : (
                <Button
                  style={{ flex: '1 0 auto' }}
                  disabled={phase === 'prepare' || value === 100}
                  onClick={() => setPhase(phase === 'paused' ? 'render' : 'paused')}
                >
                  {phase === 'paused' ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
                  {phase === 'paused' ? '继续导出' : '暂停导出'}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
