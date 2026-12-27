import { useId, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Motion, Select, Slider, type MotionPreset, type MotionProps } from '../../lib/Primitives.tsx'

const presets = [
  ['rise', '上浮'], ['fade', '淡入'], ['slide', '滑入'], ['scale', '缩放'], ['flip', '翻转'],
  ['blur', '聚焦'], ['pop', '弹出'], ['shake', '抖动'], ['pulse', '脉冲'],
]
const curves = [
  ['standard', '标准'], ['out', '减速'], ['in-out', '缓入缓出'], ['spring', '回弹'], ['linear', '匀速'],
]
const layers = [
  ['#bef6ff', '#599dff', '#5169ff'],
  ['#edfaff', '#8fbfff', '#827eff'],
  ['#60d6ff', '#2767ff', '#6335f6'],
]
const tile = 'M12 39 73 7 Q84 1 95 7 L156 39 Q168 46 156 53 L95 85 Q84 91 73 85 L12 53 Q0 46 12 39Z'

export default function MotionStudio() {
  const id = useId()
  const [preset, choose] = useState<MotionPreset>('rise')
  const [easing, ease] = useState<MotionProps['easing']>('standard')
  const [duration, time] = useState(760)
  const [progress, seek] = useState(0)
  const [playing, play] = useState(true)
  const [run, restart] = useState(0)
  const length = duration + 2 * 120
  const replay = () => {
    seek(0)
    restart(run + 1)
    play(true)
  }
  return (
    <div className="ym-studio">
      <style>{`
        .ym-studio { container-type: inline-size; width: 100%; max-width: 650px; margin: auto; color: var(--yuani-text); }
        .ym-stage { display: grid; place-items: center; position: relative; overflow: hidden; isolation: isolate;
          height: 256px; border-radius: var(--yuani-radius-lg); border: 1px solid var(--yuani-border);
          background: radial-gradient(color-mix(in srgb,var(--yuani-primary) 13%,transparent) .8px,transparent 1px) center / 16px 16px,
            radial-gradient(ellipse at center,var(--yuani-primary-soft),var(--yuani-canvas) 76%); }
        .ym-stage > small { position: absolute; top: 14px; left: 16px; font: 600 11px/16px ui-monospace, monospace;
          letter-spacing: .09em; color: var(--yuani-muted); }
        .ym-orbit { position: absolute; color: var(--yuani-primary); overflow: visible; pointer-events: none; }
        .ym-stack { position: relative; width: 168px; height: 164px; }
        .ym-stack > div { position: absolute; inset-inline: 0; height: 100px; filter: drop-shadow(0 12px 9px #1b45ca24); }
        .ym-player { display: flex; align-items: center; gap: 10px; margin: 14px 0 16px; font: 500 12px/1.3 ui-monospace, monospace; }
        .ym-player button { display: grid; place-items: center; cursor: pointer; width: 38px; height: 38px;
          border: 1px solid var(--yuani-border); border-radius: 50%; flex: none; background: var(--yuani-surface); color: var(--yuani-text); }
        .ym-player button:first-child { background: var(--yuani-primary); color: var(--yuani-on-primary); border: none; }
        .ym-player button:hover { background: var(--yuani-primary-soft); }
        .ym-player button:first-child:hover { background: var(--yuani-primary-hover); }
        .ym-player button:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 3px; }
        .ym-scrub { flex: 1; min-width: 0; margin-inline: 6px; }
        .ym-player span.ym-time { color: var(--yuani-muted); min-width: 11ch; text-align: end; }
        .ym-player .ym-time b { color: var(--yuani-primary); }
        .ym-params { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 12px; }
        .ym-params > div { display: grid; min-width: 0; gap: 7px; font-size: 13px; font-weight: 500; }
        @container (max-width: 424px) {
          .ym-params { grid-template-columns: 1fr 1fr; }
          .ym-params > div:last-child { grid-column: 1/-1; }
          .ym-player { gap: 6px; }
          .ym-time em { display: none; }
          .ym-player span.ym-time { min-width: 6ch; }
          .ym-stage { height: 228px; }
        }
      `}</style>
      <div className="ym-stage" aria-hidden>
        <small>YUANI / MOTION</small>
        <svg className="ym-orbit" width="380" height="206" viewBox="0 0 380 206" fill="none">
          <g stroke="currentColor" strokeWidth=".9">
            <ellipse cx="190" cy="109" rx="154" ry="71" transform="rotate(-13 190 109)" opacity=".22" />
            <ellipse cx="190" cy="109" rx="185" ry="86" transform="rotate(-13 190 109)" strokeDasharray="2 6" opacity=".28" />
          </g>
          <g fill="currentColor" stroke="var(--yuani-surface)" strokeWidth="2">
            <circle cx="51" cy="111" r="4.5" /><circle cx="333" cy="98" r="3.5" />
          </g>
          <path fill="currentColor" d="m298 28 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
        </svg>
        <Motion className="ym-stack" preset={preset} easing={easing} duration={duration} stagger={120}
          replayKey={run} progress={playing ? undefined : progress}
          onProgress={seek} onFinish={() => play(false)}>
          {layers.map(([light, middle, dark], i) => (
            <div key={i} style={{ top: (2 - i) * 32 }}>
              <svg width="168" height="100" viewBox="0 0 168 100">
                <defs>
                  <linearGradient id={id + i} x1="0" y1="0" x2=".84" y2="1">
                    <stop stopColor={light} /><stop offset=".56" stopColor={middle} /><stop offset="1" stopColor={dark} />
                  </linearGradient>
                </defs>
                <path d={tile} fill={dark} transform="translate(0 6)" opacity={i === 2 ? 1 : .48} />
                <path d={tile} fill={'url(#' + id + i + ')'} stroke="#fff" strokeOpacity=".92" strokeWidth="1.4" />
                {i === 2 ? (
                  <g fill="#fff" transform="translate(57 26) scale(.56 .36)">
                    <path d="M3.4 12H22c7.1 0 12.4 3.5 15.6 10l8.5 17.5-11.8 18.6a2 2 0 0 1-2.8.6L18.8 50a25 25 0 0 1-9-11.8L1.3 15a2.2 2.2 0 0 1 2.1-3Z" />
                    <path d="M13 96V84c0-7.9 4.4-14 11.9-17.3l7.6-3.3a13 13 0 0 0 5.9-5.1l20.4-32.1c4.8-7.6 14-8.6 20.4-4.1 4.6 3.1 6 8.4 3.1 13.8L62.1 73a29 29 0 0 1-14 12.8L16 98a2.2 2.2 0 0 1-3-2Z" />
                    <circle cx="89" cy="10" r="10" />
                  </g>
                ) : (
                  <path d={tile} fill="none" stroke="#fff" strokeOpacity=".7" strokeDasharray="3 3" transform="translate(8 5) scale(.9)" />
                )}
              </svg>
            </div>
          ))}
        </Motion>
      </div>
      <div className="ym-player">
        <button type="button" aria-label={playing ? '暂停动画' : '播放动画'}
          onClick={() => !playing && progress >= 1 ? replay() : play(!playing)}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <button type="button" aria-label="重播动画" onClick={replay}><RotateCcw size={16} /></button>
        <div className="ym-scrub">
          <Slider aria-label="动画进度" min={0} max={length} value={Math.round(progress * length)}
            onChange={(ms) => { play(false); seek(ms / length) }} />
        </div>
        <span className="ym-time"><b>{Math.round(progress * length)}</b><em style={{ fontStyle: 'normal' }}> / {length}</em> ms</span>
      </div>
      <div className="ym-params">
        <div>
          <span>动画预设</span>
          <Select aria-label="动画预设" value={preset} onChange={(e) => { choose(e.target.value as MotionPreset); replay() }}>
            {presets.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <div>
          <span>缓动曲线</span>
          <Select aria-label="缓动曲线" value={easing} onChange={(e) => { ease(e.target.value as MotionProps['easing']); replay() }}>
            {curves.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <div>
          <span>单层时长</span>
          <Select aria-label="单层时长" value={String(duration)} onChange={(e) => { time(Number(e.target.value)); replay() }}>
            {[260, 480, 760, 1200, 1800].map((ms) => <option key={ms} value={ms}>{ms} ms</option>)}
          </Select>
        </div>
      </div>
    </div>
  )
}
