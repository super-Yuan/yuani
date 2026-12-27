import { useState } from 'react'
import { ImagePreview, Button, Card } from '../../lib/Primitives.tsx'

function print(width: number, color: string) {
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        width +
        '" height="' +
        width * 0.625 +
        '" viewBox="0 0 800 500"><rect width="800" height="500" fill="' +
        color +
        '"/><circle cx="540" cy="190" r="102" fill="#fff4cc"/><path d="M0 360 Q240 110 520 310 T900 210 V500 H0Z" fill="#315994"/><path d="M0 270 Q280 470 480 360 T800 300 V500 H0Z" fill="#132952"/><text x="50" y="95" font-family="serif" fill="#132952" font-size="46">Tidal Light</text></svg>',
    )
  )
}
export default function ProofPreview() {
  const [open, show] = useState(false)
  const [fixed, repair] = useState(false)
  const [index, select] = useState(0)
  const items = ['#c0deff', '#ffb992'].map((color, i) => ({
    alt: i ? '晚霞 · 备用源' : '晨光 · 原稿',
    previewSrc: print(48, color),
    src: i && !fixed ? 'data:image/png;base64,AAAA' : print(1600, color),
  }))
  return (
    <Card style={{ display: 'grid', gap: 12 }}>
      <strong>潮汐系列 · 插画校样</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12 }}>
        {items.map((item, i) => (
          <Button
            key={i}
            variant="secondary"
            style={{ height: 'auto', padding: 6, display: 'grid', gap: 6 }}
            onClick={() => {
              select(i)
              show(true)
            }}
          >
            <img src={item.previewSrc} alt="" width="100%" loading="lazy" style={{ borderRadius: 6 }} />
            {i ? '查看晚霞' : '查看晨光'}
          </Button>
        ))}
      </div>
      <span>{fixed ? '已切换到备用源' : '晚霞的原图已损坏，点击重新加载可切换到备用源。'}</span>
      <ImagePreview
        items={items}
        loading="lazy"
        open={open}
        onOpenChange={show}
        current={index}
        onChange={select}
        fallback="原图不可用"
        onRetry={() => repair(true)}
      />
    </Card>
  )
}
