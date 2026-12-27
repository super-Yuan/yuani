import { useState, useRef, type Ref } from 'react'
import { Landmark, Heart, QrCode, ArrowLeft, Download, ChevronRight } from 'lucide-react'
import {
  Layout,
  Flex,
  Splitter,
  List,
  Statistic,
  QRCode,
  Watermark,
  Scrollbar,
  Button,
  Typography,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const prints = [
  {
    title: '橘子海',
    story: '海面落满碎金，白帆从松林间驶出。',
    colors: ['#ffdfb2', '#fc7442', '#ffb573', '#dc764d', '#455d69', '#278587', '#103d45'],
    x: 249,
  },
  {
    title: '蓝调时刻',
    story: '夜航的帆船追着新月，穿过幽蓝的峡湾。',
    colors: ['#b1c8ea', '#feefc2', '#889fcf', '#505f9e', '#304980', '#4067ab', '#192853'],
    x: 159,
  },
  {
    title: '春水初生',
    story: '雾散之后，湖水染上新茶的颜色。',
    colors: ['#fff1cd', '#fb8762', '#cdd49a', '#90b38a', '#448678', '#69b6a2', '#163f39'],
    x: 200,
  },
  {
    title: '绯色山谷',
    story: '红霞停在山腰，岸边已升起暮色。',
    colors: ['#f9cfc2', '#ffecc2', '#ef978f', '#d45f61', '#73435a', '#b45e72', '#361f3c'],
    x: 271,
  },
  {
    title: '银色清晨',
    story: '风把云吹散，远山露出银白的峰顶。',
    colors: ['#d7eef1', '#fff6d9', '#b2ced7', '#7fa4b4', '#42687d', '#769daa', '#183448'],
    x: 129,
  },
  {
    title: '紫藤湾',
    story: '船身轻摇，紫色的晚风沿着水湾回旋。',
    colors: ['#f6d5c6', '#fff1c4', '#c29fbe', '#8e75ab', '#554c88', '#8772a6', '#2a2553'],
    x: 188,
  },
]
type Print = (typeof prints)[number]
function Landscape({ item, artRef }: { item: Print; artRef?: Ref<SVGSVGElement> }) {
  const [sky, sun, haze, ridge, hill, sea, ink] = item.colors
  return (
    <svg
      ref={artRef}
      role="img"
      aria-label={item.title}
      viewBox="0 0 420 200"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      overflow="hidden"
      style={{ display: 'block' }}
    >
      <rect width="420" height="200" fill={sky} />
      <circle cx={item.x} cy="69" r="45" fill={sun} />
      <g fill="none" stroke="#fff8dd" opacity=".8">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={'M' + (15 + 67 * i) + ' ' + (66 - i * 6) + 'h' + (i % 2 ? 45 : 76)} />
        ))}
      </g>
      <path fill={haze} d="M0 76L70 43L132 72L177 51L235 92L300 62L360 74L420 39V140H0Z" />
      <path fill={ridge} d="M0 63Q72 47 139 89T255 95Q300 81 362 43L420 67V143H0Z" />
      <path fill={hill} d="M0 36 Q61 53 106 88T221 117L302 101 Q370 60 420 73V135H0Z" />
      <path fill={sea} d="M0 112H420V200H0Z" />
      <g stroke="#fee9b9" strokeLinecap="round">
        {Array.from({ length: 54 }, (_, i) => (
          <path
            key={i}
            d={
              'M' +
              (item.x - 40 + ((i * 43) % 75)) +
              ' ' +
              (114 + ((i * 31) % 79)) +
              'h' +
              (((i * 7) % 27) + 3)
            }
            opacity={i % 3 ? 0.52 : 0.93}
          />
        ))}
      </g>
      <path
        fill={ink}
        d="M0 97Q47 97 91 119L165 127L80 134L0 132ZM420 76Q366 88 340 110L280 120L420 128ZM0 145L76 166L116 183L200 200H0ZM420 148L334 173L252 200H420Z"
      />
      <g fill={ink}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={i}
            d="M0 0l-16 1 9-15-6 2 10-20-6 2 9-26 9 26-6-2 10 20-6-2 9 15Z"
            transform={
              'translate(' +
              (i < 4 ? 25 + i * 22 : 268 + i * 18) +
              ' ' +
              (i < 4 ? 165 + i * 5 : 216 - i * 8) +
              ')scale(' +
              (i < 4 ? 1.9 - i * 0.36 : 0.6 + (i - 4) * 0.52) +
              ')'
            }
          />
        ))}
      </g>
      <g stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d="M0 0q6-1 10 4q3-6 10-7"
            transform={
              'translate(' +
              (item.x - 78 + i * 21) +
              ' ' +
              (23 + (i % 2) * 12) +
              ')scale(' +
              (1 - i * 0.18) +
              ')'
            }
          />
        ))}
      </g>
      <g transform={'translate(' + (item.x - 32) + ' 147)'}>
        <path fill="#fff7d9" d="M0 -38V-5H-19ZM3 -29L17 -6H3Z" />
        <path fill={ink} d="M-21 -3H23L14 3H-14Z" />
        <path fill="none" stroke={ink} d="M0 -40V-2M-10 6h24M-7 9H3" />
      </g>
    </svg>
  )
}

export default function PaperMuseum() {
  const [current, select] = useState(0),
    [saved, collect] = useState<number[]>([]),
    [card, generate] = useState(false)
  const art = useRef<SVGSVGElement>(null),
    qr = useRef<SVGSVGElement>(null)
  const item = prints[current],
    liked = saved.includes(current)
  const edition = String(current + 1).padStart(2, '0')
  const caption = '纸上美术馆 · ' + edition + '《' + item.title + '》'
  function save() {
    if (!art.current || !qr.current) return
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 420 360')
    svg.setAttribute('width', '1260')
    svg.setAttribute('height', '1080')
    const sheet = document.createElementNS(svg.namespaceURI, 'rect')
    sheet.setAttribute('width', '420')
    sheet.setAttribute('height', '360')
    sheet.setAttribute('fill', '#fffdf5')
    svg.append(sheet)
    function place(node: SVGSVGElement, x: number, y: number, w: number, h: number) {
      const copy = node.cloneNode(true) as SVGSVGElement
      for (const [attr, num] of Object.entries({ x, y, width: w, height: h }))
        copy.setAttribute(attr, String(num))
      svg.append(copy)
    }
    place(art.current, 0, 0, 420, 200)
    place(qr.current, 265, 208, 144, 144)
    function label(text: string, y: number, size: number) {
      const node = document.createElementNS(svg.namespaceURI, 'text')
      node.setAttribute('x', '18')
      node.setAttribute('y', String(y))
      node.setAttribute('font-size', String(size))
      node.setAttribute('font-family', 'sans-serif')
      node.setAttribute('fill', '#193742')
      node.textContent = text
      svg.append(node)
    }
    label('纸上美术馆    /    ' + edition, 243, 12)
    label(item.title, 282, 26)
    label(item.story, 315, 12)
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = item.title + '导览卡.svg'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <Layout
      className="paper-museum"
      header={
        <Flex align="center" gap={10} wrap>
          <Landmark size={19} aria-hidden color="var(--yuani-primary)" />
          <strong style={{ marginRight: 'auto', fontSize: 16 }}>纸上美术馆</strong>
          <Statistic prefix="已收藏" value={saved.length} suffix="件" valueStyle={{ fontSize: 17 }} />
        </Flex>
      }
      footer={
        <Flex align="center" justify="space-between" gap={8} wrap>
          <Button
            variant="secondary"
            style={{ flexGrow: 1 }}
            aria-pressed={card ? undefined : liked}
            onClick={() =>
              card
                ? generate(false)
                : collect(liked ? saved.filter((n) => n !== current) : [...saved, current])
            }
          >
            {card ? (
              <>
                <ArrowLeft size={15} aria-hidden />
                返回展厅
              </>
            ) : (
              <>
                <Heart aria-hidden size={15} fill={liked ? 'currentColor' : 'none'} />
                {liked ? '取消收藏' : '收藏作品'}
              </>
            )}
          </Button>
          <Button style={{ flexGrow: 1 }} onClick={() => (card ? save() : generate(true))}>
            {card ? (
              <>
                <Download aria-hidden size={15} />
                下载导览卡
              </>
            ) : (
              <>
                <QrCode aria-hidden size={15} />
                生成导览卡
              </>
            )}
          </Button>
        </Flex>
      }
    >
      <style>{`
 .paper-museum .print-row {width:100%;height:auto;padding:5px 9px;justify-content:flex-start;border-color:transparent;box-shadow:none}
 .paper-museum .print-row[aria-pressed=true]{background:var(--yuani-canvas);color:var(--yuani-primary);border-color:var(--yuani-primary)}
 .paper-museum .print-row:focus-visible{outline-offset:-3px}
 @media(prefers-reduced-motion:no-preference){
 @keyframes museum-focus{from{opacity:.4;transform:scale(1.04)}}
 @keyframes museum-reveal{from{opacity:0;transform:translateY(10px) rotate(-1deg)}}
 .paper-museum .print-frame>svg:first-child {animation:museum-focus 440ms var(--yuani-ease-out)}
 .paper-museum .print-card{animation:museum-reveal 420ms var(--yuani-ease-out)}
 .paper-museum button[aria-pressed=true] svg.lucide-heart{animation:museum-reveal .3s var(--yuani-ease-out)}
 }`}</style>
      <div hidden={card}>
        <Splitter
          aria-label="画幅与作品列表比例"
          direction="vertical"
          style={{ height: 374 }}
          defaultValue={55}
          min={38}
          max={70}
        >
          <Watermark
            className="print-frame"
            style={{ height: '100%', overflow: 'hidden' }}
            content="纸上美术馆"
            color="#fff"
            opacity={0.24}
            fontSize={11}
            gap={[72, 46]}
          >
            <Landscape key={current} item={item} />
            <span
              role="status"
              style={{
                position: 'absolute',
                left: 14,
                bottom: 12,
                color: '#fff',
                background: '#102532b8',
                borderRadius: 6,
                padding: '4px 10px',
                fontSize: 13,
                letterSpacing: 1,
              }}
            >
              {edition}　{item.title}
            </span>
          </Watermark>
          <Scrollbar aria-label="展厅目录" height="100%">
            <List
              aria-label="海岸系列"
              items={prints}
              size="small"
              split={false}
              rowKey={(p) => p.title}
              style={{ paddingRight: 5 }}
              renderItem={(p, i) => (
                <Button
                  className="print-row"
                  aria-label={'查看' + p.title}
                  aria-pressed={i === current}
                  variant="secondary"
                  onClick={() => select(i)}
                >
                  <span style={{ width: 58, height: 32, borderRadius: 5, overflow: 'hidden' }} aria-hidden>
                    <Landscape item={p} />
                  </span>
                  <span style={{ marginRight: 'auto' }}>{p.title}</span>
                  {saved.includes(i) && <Heart size={14} aria-label="已收藏" fill="currentColor" />}
                  <ChevronRight size={14} aria-hidden />
                </Button>
              )}
            />
          </Scrollbar>
        </Splitter>
      </div>
      {card && (
        <div
          className="print-card"
          style={{
            borderRadius: 12,
            overflow: 'hidden',
            background: '#fffdf5',
            border: '1px solid var(--yuani-border)',
          }}
        >
          <div style={{ aspectRatio: '2.1' }}>
            <Landscape item={item} artRef={art} />
          </div>
          <Flex wrap align="center" justify="center" gap={12} style={{ padding: 16 }}>
            <div style={{ ...stack, gap: 10, flex: '1 1 155px' }}>
              <Typography variant="caption" tone="muted">
                海岸系列　/　{edition}
              </Typography>
              <Typography variant="title">{item.title}</Typography>
              <Typography>{item.story}</Typography>
            </div>
            <QRCode value={caption + '\n' + item.story} size={144} aria-label="作品导览二维码" ref={qr} />
          </Flex>
        </div>
      )}
    </Layout>
  )
}
