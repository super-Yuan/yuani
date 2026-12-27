import { useState } from 'react'
import { Button, Card, ImageCompare } from '../../lib/Primitives.tsx'

function lamp(light: string) {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405">' +
        '<defs><radialGradient id="halo"><stop stop-color="' +
        light +
        '"/><stop offset="1" stop-color="' +
        light +
        '" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="720" height="405" fill="#1c2d43"/><rect x="42" y="50" width="151" height="245" fill="#405d76"/>' +
        '<circle cx="131" cy="115" r="23" fill="#c4d7e5"/><path d="M42 295V206L100 163 164 230 193 187V295" fill="#2c4256"/>' +
        '<ellipse cx="387" cy="238" rx="368" ry="290" fill="url(#halo)"/><path stroke="#141c27" stroke-width="6" d="M381 0V121"/>' +
        '<circle cx="381" cy="154" r="24" fill="' +
        light +
        '"/><path d="M280 154Q300 65 381 65T482 154Z" fill="#ae603e"/>' +
        '<path d="M0 315H720V405H0" fill="#704639"/><rect y="315" width="720" height="18" fill="#a56c49"/>' +
        '<path d="M295 315H475V294Q422 275 385 296Q347 271 295 292Z" fill="#e6cfab"/>' +
        '<path d="M550 315 533 245H622L606 315" fill="#d5905a"/><path d="M576 246Q490 161 520 151Q569 157 576 246Q590 126 640 156Q642 198 576 246" fill="#568170"/>' +
        '<ellipse cx="381" cy="316" rx="208" ry="64" fill="url(#halo)" opacity=".5"/></svg>',
    )
  )
}
const off = lamp('#1c2d43'),
  warm = lamp('#ffd681'),
  cool = lamp('#bfedff')
export default function LightCompare() {
  const [value, setValue] = useState(50)
  const [blue, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>阅读灯色温</strong>
        <Button variant="secondary" onClick={() => toggle(!blue)}>
          {blue ? '切到暖光' : '切到冷光'}
        </Button>
      </div>
      <ImageCompare
        before={off}
        after={blue ? cool : warm}
        beforeLabel="关灯"
        afterLabel={blue ? '冷光' : '暖光'}
        value={value}
        onChange={setValue}
        orientation="vertical"
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[100, 50, 0].map((level, i) => (
          <Button
            key={level}
            aria-pressed={value === level}
            variant={value === level ? 'primary' : 'secondary'}
            onClick={() => setValue(level)}
          >
            {['关灯', '对比', '开灯'][i]}
          </Button>
        ))}
      </div>
    </Card>
  )
}
