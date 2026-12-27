import { useState } from 'react'
import { Button, Card, ImageCompare } from '../../lib/Primitives.tsx'

function plan(version: number) {
  const seats =
    version === 0
      ? [
          [94, 88],
          [241, 88],
          [94, 247],
          [241, 247],
        ]
      : version === 1
        ? [
            [98, 80],
            [98, 227],
            [316, 80],
            [316, 227],
          ]
        : [
            [97, 95],
            [318, 95],
            [209, 248],
          ]
  const desks = seats
    .map(
      ([x, y]) =>
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ')"><rect width="112" height="56" rx="5" fill="#c5dfe7"/><rect x="30" y="8" width="52" height="19" rx="3" fill="#f3f8fa"/><rect x="34" y="50" width="44" height="34" rx="10" fill="#82b1c7"/></g>',
    )
    .join('')
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 430">' +
        '<defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" stroke="#d1dbe4" fill="none"/></pattern></defs>' +
        '<rect width="720" height="430" fill="#f3f7fa"/><rect width="720" height="430" fill="url(#grid)"/>' +
        '<g stroke="#314e65" stroke-width="10" fill="none"><path d="M466 379H52V50H668V379H548M490 50V182M490 274V379"/></g>' +
        '<g stroke="#47697f" stroke-width="2" fill="none"><path d="M466 379V297A82 82 0 0 1 548 379M490 182h92a92 92 0 0 1 -92 92"/>' +
        desks +
        '<rect x="572" y="90" width="62" height="151" rx="19" fill="#f5d6a4"/>' +
        (version ? '<rect x="68" y="339" width="191" height="30" fill="#ecc692"/>' : '') +
        '<circle cx="602" cy="312" r="34" fill="#87b898"/><circle cx="578" cy="330" r="21" fill="#aecf9e"/></g></svg>',
    )
  )
}
const images = [plan(0), plan(1), plan(2)]
export default function PlanCompare() {
  const [layout, choose] = useState(1)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>工作室改造</strong>
        {[1, 2].map((i) => (
          <Button
            key={i}
            variant={layout === i ? 'primary' : 'secondary'}
            onClick={() => choose(i)}
            aria-pressed={layout === i}
          >
            方案 {i}
          </Button>
        ))}
      </div>
      <ImageCompare
        before={images[0]}
        after={images[layout]}
        fit="contain"
        aspectRatio={720 / 430}
        beforeLabel="原布局"
        afterLabel={layout === 1 ? '双排工位' : '开放工位'}
      />
    </Card>
  )
}
