import { useState } from 'react'
import { Button, Card, ImageCompare } from '../../lib/Primitives.tsx'

function coast(warm: boolean) {
  const waves = Array.from(
    { length: 34 },
    (_, i) =>
      '<path stroke="white" opacity=".32" stroke-width="2" d="M' +
      ((i * 193) % 790) +
      ' ' +
      (237 + ((i * 47) % 188)) +
      ' h' +
      (18 + (i % 7) * 8) +
      '"/>',
  ).join('')
  const sky = warm ? '#f08c70' : '#69acd0'
  const horizon = warm ? '#ffdf99' : '#d1eeee'
  const water = warm ? '#297c83' : '#3d7294'
  const drawing =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' +
    '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="' +
    sky +
    '"/><stop offset="1" stop-color="' +
    horizon +
    '"/></linearGradient></defs>' +
    '<rect width="800" height="246" fill="url(#sky)"/><circle cx="555" cy="142" r="59" fill="#ffefc3"/>' +
    '<path d="M0 232 110 147 185 183 317 101 503 230 725 153 800 171V245H0" fill="#546584" opacity=".6"/>' +
    '<path d="M0 174 230 218 347 177 482 237H0" fill="#335769"/>' +
    '<rect y="228" width="800" height="222" fill="' +
    water +
    '"/>' +
    waves +
    '<path d="M512 244h86m-70 12h57m-41 18h28m-72 18h85m-48 16h29" stroke="#fff4ce" stroke-width="4"/>' +
    '<path d="M0 450V276L130 221 272 239 384 366Z" fill="#24495b"/><path d="M0 280 125 208 268 228 301 265 186 241Z" fill="#829966"/>' +
    '<path d="M155 227 169 86H203L216 227" fill="#fff5dc"/><path d="M162 153h47l3 35h-54M166 109h39v22h-41" fill="#cf5847"/>' +
    '<rect x="164" y="65" width="43" height="30" fill="#243e51"/><path d="M158 65 185 42 213 65Z" fill="#d45a49"/><rect x="173" y="71" width="24" height="15" fill="#ffce71"/>' +
    '<path d="M362 88q13 -5 21 6 10 -13 23 -12M407 118q9 -5 16 6 8 -9 18 -9" fill="none" stroke="#24495b" stroke-width="3"/></svg>'
  return 'data:image/svg+xml,' + encodeURIComponent(drawing)
}
const original = coast(false),
  graded = coast(true)
export default function CoastCompare() {
  const [vertical, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong>灯塔与海岸</strong>
        <Button variant="secondary" onClick={() => toggle(!vertical)}>
          {vertical ? '改为左右拖动' : '改为上下拖动'}
        </Button>
      </div>
      <ImageCompare
        before={original}
        after={graded}
        beforeLabel="冷调"
        afterLabel="暖调"
        orientation={vertical ? 'vertical' : 'horizontal'}
        defaultValue={44}
      />
    </Card>
  )
}
