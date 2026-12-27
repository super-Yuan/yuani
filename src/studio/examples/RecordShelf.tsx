import { useState } from 'react'
import { Disc3 } from 'lucide-react'
import { AudioPlayer, Card } from '../../lib/Primitives.tsx'
import { music } from '../../demo/media.ts'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = [
  { sky: '#283d76', base: '#c5dfff', spot: '#ffdc99', ink: '#223157' },
  { sky: '#ffcca0', base: '#fc7832', spot: '#fff3ba', ink: '#9a3b24' },
  { sky: '#9bc5b4', base: '#3a746e', spot: '#fdedc0', ink: '#1d494e' },
]
function Sleeve({ track }: { track: number }) {
  const { sky, base, spot, ink } = labels[track]
  return (
    <svg width="100%" height="100%" viewBox="0 0 60 60" aria-hidden>
      <rect width="60" height="60" fill={sky} />
      <circle cx="38" cy="19" r="13" fill={spot} />
      {track === 0 && (
        <>
          <circle cx="33" cy="15" r="11" fill={sky} />
          <path d="M12 8v10m-5-5h10M23 19v6m-3-3h6" stroke={base} strokeLinecap="round" strokeWidth="2" />
        </>
      )}
      <path d="M0 21Q20 42 44 32L60 24V60H0Z" fill={base} />
      <path d="M0 37Q26 26 47 40L60 43V60H0Z" fill={ink} />
      <path d="M0 47Q26 36 47 50M0 53Q26 42 47 56" stroke={spot} strokeWidth="1.4" fill="none" />
    </svg>
  )
}
function Vinyl({ track, playing }: { track: number; playing: boolean }) {
  const { sky, spot, ink } = labels[track]
  return (
    <svg
      aria-hidden
      className="mini-vinyl"
      data-playing={playing || undefined}
      width="100%"
      viewBox="0 0 400 162"
      style={{ display: 'block', borderRadius: 12 }}
    >
      <rect width="400" height="162" fill={sky} />
      <path d="M0 116Q71 66 167 122T400 77V162H0Z" fill={ink} opacity=".78" />
      <path
        d="M0 123Q71 73 167 129T400 84M0 131Q71 81 167 137T400 92M0 139Q71 89 167 145T400 100"
        fill="none"
        stroke={spot}
        strokeWidth="1.5"
        opacity=".4"
      />
      <circle cx="65" cy="44" r="16" fill={spot} />
      <path
        d="M21 78h41M35 83h17m30-56h30"
        stroke={spot}
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".72"
      />
      <circle cx="190" cy="84" r="75" fill="#070e23" opacity=".26" />
      <circle cx="190" cy="81" r="74" fill="#10192c" stroke="#f4f7ff" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          cx="190"
          cy="81"
          r={33 + i * 3.4}
          stroke="#526078"
          strokeWidth=".8"
          fill="none"
          opacity={i % 3 === 0 ? '.8' : '.45'}
        />
      ))}
      <path d="M123 57Q135 32 152 22L190 81L258 103Q250 128 228 141L190 81Z" fill="#e7edff" opacity=".095" />
      <g className="vinyl-label" key={track}>
        <circle cx="190" cy="81" r="27" fill={spot} />
        <path d="M167 77Q177 90 190 83T213 78A23 23 0 0 1 167 77" fill={ink} />
        <circle cx="190" cy="68" r="4.5" fill={sky} />
        <circle cx="190" cy="81" r="4" fill="#10192c" stroke="white" strokeWidth="1.5" />
      </g>
      <g className="vinyl-arm">
        <path
          d="M304 32v66l-15 17"
          stroke="#09152e"
          strokeWidth="8"
          fill="none"
          strokeLinejoin="round"
          opacity=".28"
        />
        <path d="M303 30v66l-15 17" stroke="#eff3fa" strokeWidth="6" fill="none" strokeLinejoin="round" />
        <rect x="281" y="101" width="13" height="24" rx="3" fill="#fff" transform="rotate(40 288 113)" />
      </g>
      <circle cx="303" cy="30" r="14" fill="#162239" stroke="#edf4ff" strokeWidth="3" />
      <circle cx="303" cy="30" r="5" fill={spot} />
      <g transform="translate(348 37)">
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={'M0 ' + i * 8 + 'h22'}
            stroke={spot}
            opacity=".75"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}
      </g>
      <circle cx="359" cy="126" r="6" fill={playing ? '#74fac6' : spot} />
    </svg>
  )
}
export default function RecordShelf() {
  const [track, choose] = useState(0)
  const [playing, setPlaying] = useState(false)
  const song = music[track]
  return (
    <Card style={stack}>
      <style>{`
  .mini-vinyl .vinyl-arm{transform-origin:303px 30px}
  .mini-vinyl[data-playing] .vinyl-arm{transform:rotate(30deg)}
  .shelf-pick {min-width:0;padding:8px 1px;background:var(--yuani-canvas);font:500 var(--yuani-text-xs)/1.65 var(--yuani-font);color:var(--yuani-muted);border:1px solid transparent;border-radius:9px;cursor:pointer}
  .shelf-pick[aria-pressed=true]{background:var(--yuani-primary-soft);color:var(--yuani-primary);border-color:color-mix(in srgb,var(--yuani-primary) 36%,transparent)}
  @media(prefers-reduced-motion:no-preference){
   .mini-vinyl .vinyl-label{transform-origin:190px 81px;animation:shelf-turn 3.6s linear infinite paused}
   .mini-vinyl[data-playing] .vinyl-label{animation-play-state:running}
   .mini-vinyl .vinyl-arm{transition:transform .58s cubic-bezier(.25,.78,.24,1.06)}
   .mini-vinyl path,.mini-vinyl rect,.mini-vinyl circle{transition:fill .4s var(--yuani-ease-out),stroke .4s var(--yuani-ease-out)}
   .shelf-pick{transition:background-color .24s,color .24s,transform .24s var(--yuani-ease-out)}
   .shelf-pick:hover{transform:translateY(-2px)}
   @keyframes shelf-turn{to{transform:rotate(360deg)}}
  }
  `}</style>
      <div style={row}>
        <Disc3 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>唱片架</strong>
        <span style={muted}>0{track + 1} / 03</span>
      </div>
      <Vinyl track={track} playing={playing} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6 }}>
        {music.map((item, i) => (
          <button
            type="button"
            className="shelf-pick"
            key={item.title}
            aria-pressed={track === i}
            onClick={() => {
              if (track !== i) {
                setPlaying(false)
                choose(i)
              }
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      <AudioPlayer
        src={song.src}
        title={song.title}
        artwork={<Sleeve track={track} />}
        subtitle="迷你唱片 · 12 秒"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
    </Card>
  )
}
