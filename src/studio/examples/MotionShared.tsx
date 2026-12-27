import { useState } from 'react'
import { ChevronDown, Disc3, Maximize2 } from 'lucide-react'
import { Button, Card, Motion, Switch } from '../../lib/Primitives.tsx'

export default function MotionShared() {
  const [expanded, expand] = useState(false)
  const [slow, slowDown] = useState(false)
  const cover = (
    <Motion
      className="ym-shared-cover"
      sharedId="tidal-cover"
      duration={slow ? 1250 : 520}
      easing="in-out"
      aria-hidden
    >
      <svg width="100%" height="100%" viewBox="0 0 160 160" fill="none">
        <circle cx="103" cy="55" r="25" fill="#fff3c4" />
        <path d="M0 78L38 55L83 84L134 65L160 86V160H0Z" fill="#6469df" />
        <path d="M0 69L53 90L126 73L160 85V160H0Z" fill="#3e4ccc" />
        <path d="M0 82H160V160H0Z" fill="#2936b5" />
        <g stroke="#aedefe" strokeWidth="1.1" opacity=".82">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={'M-4 ' + (84 + i * 5) + ' q30 -9 67 1 t104 2'} />
          ))}
        </g>
        <path
          d="M94 87H112M90 92H106M98 97H120M91 102H100"
          stroke="#fff5cc"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M0 114Q52 85 83 120T160 123V160H0Z" fill="#142279" />
        <path d="M0 126Q35 116 65 138T160 131V160H0Z" fill="#0d154b" />
      </svg>
    </Motion>
  )
  return (
    <Card className="ym-shared">
      <style>{`
        .ym-shared { display:grid; grid-template-columns:minmax(0,1fr); gap:16px; }
        .ym-shared header, .ym-shared label { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
        .ym-shared header svg { color:var(--yuani-primary); }
        .ym-shared label { cursor:pointer; justify-content:space-between; font-size:13px; }
        .ym-shared-scene { display:grid; min-height:276px; align-content:center; border-radius:var(--yuani-radius-lg);
          background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,#8182ff 20%,transparent),transparent 68%),var(--yuani-canvas);
          padding:16px; gap:14px; }
        .ym-shared-art { width:min(100%,152px); aspect-ratio:1; margin:0 auto; }
        .ym-shared-cover { width:100%; aspect-ratio:1; border-radius:13%; overflow:hidden; position:relative;
          background:linear-gradient(165deg,#444adc 7%,#bb9aff 29%,#ffb4b1 47%,#ffd2b7 54%);
          box-shadow:0 10px 22px -8px #2823b66b,0 1px 2px #19377829; }
        .ym-shared-info { display:flex; align-items:center; gap:12px; }
        .ym-shared-info > div:first-child { width:52px; flex:none; }
        .ym-shared-info > span { display:grid; gap:4px; text-align:left; }
        .ym-shared-info small { color:var(--yuani-muted); }
        .ym-shared-info[data-open=true] { justify-content:center; }
        .ym-shared-info[data-open=true] > span { text-align:center; }
        .ym-shared-info[data-open=false] { background:var(--yuani-surface); border-radius:var(--yuani-radius-md); padding:12px;
          border:1px solid var(--yuani-border); box-shadow:var(--yuani-shadow); }
        .ym-shared-ghost { align-self:center; margin:auto; color:var(--yuani-primary); display:flex; gap:5px;
          align-items:center; height:152px; }
        .ym-shared-ghost i { background:currentColor; width:4px; border-radius:4px; opacity:.44; }
      `}</style>
      <header>
        <Disc3 size={19} aria-hidden />
        <strong style={{ fontSize: 16 }}>专辑封面转场</strong>
      </header>
      <div data-motion-scope="" className="ym-shared-scene">
        {expanded ? (
          <div className="ym-shared-art">{cover}</div>
        ) : (
          <div className="ym-shared-ghost" aria-hidden>
            {[8, 19, 31, 14, 29, 56, 74, 25, 48, 26, 18, 36, 12, 8].map((height, i) => (
              <i key={i} style={{ height }} />
            ))}
          </div>
        )}
        <div className="ym-shared-info" data-open={String(expanded)}>
          {!expanded && <div>{cover}</div>}
          <span>
            <strong>潮汐之间</strong>
            <small>沿海录音室 · 2026</small>
          </span>
        </div>
      </div>
      <label>
        慢速转场
        <Switch checked={slow} onChange={(event) => slowDown(event.target.checked)} />
      </label>
      <Button
        className="ym-shared-toggle"
        aria-expanded={expanded}
        icon={expanded ? <ChevronDown size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
        onClick={() => expand(!expanded)}
      >
        {expanded ? '收起专辑' : '展开专辑'}
      </Button>
    </Card>
  )
}
