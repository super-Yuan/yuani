import { useId, useRef, useState } from 'react'
import { BookOpenText } from 'lucide-react'
import { Link, Card, Scrollbar, Typography, Icon } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const chapters = [
  ['渡口', '我们在第一班船开出前抵达渡口。雾还没有散，船头趴着一只睡得很沉的橘猫。'],
  ['海岛', '风从防波堤的缺口穿过，白色的窗帘被吹得鼓起来，像一排小小的船帆。'],
  ['灯塔', '傍晚的光照在旧砖上。守塔人说，今夜能从这里看到整条银河。'],
]
export default function ChapterLink() {
  const id = useId(),
    viewport = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpenText aria-hidden color="var(--yuani-primary)" size={18} />
        <strong>乘船去北岛</strong>
      </div>
      <nav
        aria-label="游记章节"
        style={{
          ...row,
          justifyContent: 'space-around',
          background: 'var(--yuani-canvas)',
          borderRadius: 10,
          padding: 12,
        }}
      >
        {chapters.map(([name], i) => (
          <Link
            key={name}
            href={'#' + id + i}
            aria-current={current === i ? 'location' : undefined}
            underline={current === i ? 'always' : 'hover'}
            tone={current === i ? 'primary' : 'muted'}
            onClick={(e) => {
              e.preventDefault()
              const root = viewport.current,
                section = document.getElementById(id + i)
              if (!root || !section) return
              section.focus({ preventScroll: true })
              const top =
                root.scrollTop + section.getBoundingClientRect().top - root.getBoundingClientRect().top
              root.scrollTo({
                top,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
              })
            }}
          >
            {name}
          </Link>
        ))}
      </nav>
      <Scrollbar
        ref={viewport}
        height={194}
        aria-label="游记正文"
        onScroll={(e) => {
          const root = e.currentTarget
          const top = root.getBoundingClientRect().top
          let found = 0
          chapters.forEach((_, i) => {
            if ((document.getElementById(id + i)?.getBoundingClientRect().top ?? Infinity) <= top + 20)
              found = i
          })
          setCurrent(found)
        }}
      >
        {chapters.map(([name, words], i) => (
          <section
            key={name}
            tabIndex={-1}
            id={id + i}
            style={{
              minHeight: 194,
              padding: '14px 18px',
              boxSizing: 'border-box',
              outlineOffset: -3,
              background: ['#fff6e6', '#ebf7f2', '#eef1ff'][i],
              borderRadius: 10,
            }}
          >
            <Typography variant="subtitle">
              0{i + 1}　{name}
            </Typography>
            <p style={{ lineHeight: 2, marginBottom: 0 }}>{words}</p>
          </section>
        ))}
      </Scrollbar>
      <div style={row}>
        <Icon name="bookmark" size={16} />
        <Typography variant="caption" tone="muted" role="status">
          读到第 {current + 1} 节 · {chapters[current][0]}
        </Typography>
      </div>
    </Card>
  )
}
