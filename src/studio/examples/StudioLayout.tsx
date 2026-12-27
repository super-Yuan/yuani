import { useState } from 'react'
import { Palette, RefreshCw } from 'lucide-react'
import { Layout, Button, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const palettes = [
  ['暖阳', '#c4e8f1', '#ffc357', '#74b3aa', '#35615d', '#e46e49', '#fff3d3'],
  ['晚霞', '#ffd9b9', '#fff4b5', '#ea9b84', '#5d466f', '#ad5056', '#ffe9dc'],
  ['月色', '#344575', '#fff0b4', '#5e7096', '#27254c', '#6271b6', '#cbd4f7'],
]
export default function StudioLayout() {
  const [index, choose] = useState(0)
  const [name, sky, sun, far, ink, house, wall] = palettes[index]
  return (
    <Layout
      side="right"
      defaultCollapsed
      collapsible
      sidebarLabel="选择色盘"
      sidebarWidth={110}
      header={
        <div style={row}>
          <Palette size={18} color="var(--yuani-primary)" aria-hidden />
          <strong>插画工作室</strong>
        </div>
      }
      sidebar={
        <div style={{ ...stack, gap: 12 }}>
          {palettes.map(([label, bg, warm, , dark], i) => (
            <Button
              key={label}
              aria-pressed={i === index}
              variant={i === index ? 'primary' : 'secondary'}
              style={{ padding: 6, flexDirection: 'column' }}
              onClick={() => choose(i)}
            >
              <span
                aria-hidden
                style={{
                  display: 'flex',
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: '1px solid var(--yuani-border)',
                }}
              >
                {[bg, warm, dark].map((color) => (
                  <span key={color} style={{ width: 14, height: 12, background: color }} />
                ))}
              </span>
              {label}
            </Button>
          ))}
        </div>
      }
      footer={
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Typography variant="caption" tone="muted" role="status">
            岛上人家 · {name}
          </Typography>
          <Button variant="secondary" onClick={() => choose((index + 1) % palettes.length)}>
            <RefreshCw size={14} aria-hidden />
            切换色盘
          </Button>
        </div>
      }
    >
      <style>{`@media(prefers-reduced-motion:no-preference){.studio-layout-canvas,.studio-layout-sea{transition:background-color .52s ease}.studio-layout-art *{transition:fill .52s ease,opacity .5s ease,translate .55s var(--yuani-ease-out)}.studio-layout-cloud{animation:studio-layout-drift 5s ease-in-out 2 alternate}@keyframes studio-layout-drift{to{transform:translate(18px)}}}`}</style>
      <div
        className="studio-layout-canvas"
        style={{
          ...stack,
          position: 'relative',
          alignItems: 'center',
          minHeight: 200,
          background: sky,
          borderRadius: 10,
          overflow: 'hidden',
        }}
      >
        <div
          className="studio-layout-sea"
          aria-hidden
          style={{ position: 'absolute', inset: '50% 0 0', background: wall }}
        />
        <svg
          role="img"
          className="studio-layout-art"
          style={{ position: 'relative' }}
          aria-label={name + '中的岛上人家'}
          viewBox="0 0 360 200"
          width="100%"
        >
          <rect width="360" height="200" fill={sky} />
          <circle
            cx="260"
            cy="62"
            r="39"
            fill={sun}
            style={{ translate: index === 1 ? '24px 21px' : index === 2 ? '-12px -9px' : 'none' }}
          />
          <path
            className="studio-layout-cloud"
            fill={wall}
            d="M-20 50q20-18 38-2C15 24 54 18 65 42Q93 28 106 50ZM176 76q13-10 23-7 20-35 47-4 29-8 40 11Z"
            opacity={index === 2 ? 0.2 : 0.9}
          />
          <path fill={far} d="M0 117Q101 60 167 107T360 84V200H0Z" />
          <path fill={wall} d="M0 123H360V200H0Z" />
          <path fill={far} d="M150 145H360V200H0V176H313L264 165H330Z" />
          <path fill={house} d="M27 144V92L67 62L108 92V144ZM120 149V103H184V149Z" />
          <path fill={wall} d="M122 145H86V81L103 67L122 81Z" />
          <path
            fill={ink}
            d="M18 93L67 49L99 79L90 88L66 66L35 93ZM112 105L129 85H169L191 105ZM55 151V115Q66 105 77 115V151ZM96 95H112V108H96Z"
          />
          <path fill={sun} d="M40 99H51V112H40ZM135 115H146V128H135ZM158 115H169V128H158Z" />
          <path fill={ink} d="M0 147Q126 113 224 163L240 180H160L202 200H0ZM265 157H329L317 165H275Z" />
          <path fill={house} d="M302 153H274L302 103ZM306 112L306 153H326Z" />
          <g fill={sun} opacity={index === 2 ? 1 : 0}>
            {Array.from({ length: 19 }, (_, i) => (
              <circle key={i} cx={((i * 57) % 350) + 4} cy={((i * 19) % 76) + 9} r={i % 3 === 0 ? 2 : 1} />
            ))}
          </g>
        </svg>
      </div>
    </Layout>
  )
}
