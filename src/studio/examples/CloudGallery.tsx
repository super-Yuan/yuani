import { useId, useState, useLayoutEffect, useRef } from 'react'
import { Landmark, Heart, History, Ellipsis, ArrowRight, Image, Eye } from 'lucide-react'
import {
  Card,
  Button,
  NavigationMenu,
  Breadcrumb,
  Dropdown,
  Popconfirm,
  Notification,
  EventTimeline,
  Carousel,
  Empty,
} from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const works = [
  { name: '潮汐来信', author: '林屿', series: '海岸', year: 2026 },
  { name: '薄荷小镇', author: '于夏', series: '街巷', year: 2025 },
  { name: '月亮以西', author: '宋弦', series: '远方', year: 2026 },
]
const sections = [
  { value: 'hall', label: '展厅' },
  { value: 'saved', label: '收藏' },
  { value: 'history', label: '足迹' },
]

// Each artwork is drawn locally, including the thumbnails in the catalogue.
function Artwork({ index }: { index: number }) {
  const id = useId()
  const colors = [
    ['#8ac8eb', '#ffefbc'],
    ['#61c6cc', '#ffe4be'],
    ['#202f78', '#d5a5dc'],
  ][index]
  return (
    <svg
      role="img"
      aria-label={works[index].name}
      viewBox="0 0 640 300"
      width="100%"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        <linearGradient id={id + 'w'} x1="0" x2="0.25" y2="1">
          <stop stopColor="#60c9ca" />
          <stop offset="1" stopColor="#147096" />
        </linearGradient>
      </defs>
      <rect width={640} height={300} fill={'url(#' + id + ')'} />
      {index === 0 ? (
        <g>
          <circle fill="#fffacb" cx="423" cy="97" r="60" />
          <path
            fill="#fffce6"
            opacity=".8"
            d="M0 84q38-25 74-7 29-31 59-15 21 6 30 21l120 5H0m370 27 120-6q27-34 59-13 12-12 29-7 24-30 62-21v47Z"
          />
          <path fill="#83b7be" d="M0 132 91 107 190 160 318 120 395 165 443 159 530 120 640 153V209H0Z" />
          <path fill="#468fa2" d="m0 170 70-31 82 21 77-15 102 50 109-12 78-22 48 6 74-42v88H0Z" />
          <path
            fill="#1e627f"
            d="M0 172 94 162 131 169 214 177 264 192 307 196 368 201 435 188 545 181 640 145V211H0Z"
          />
          <path fill={'url(#' + id + 'w)'} d="M0 197H640V300H0Z" />
          <g fill="#fffcdf">
            {Array.from({ length: 17 }, (_, i) => (
              <rect
                key={i}
                x={390 + Math.sin(i * 1.4) * 23}
                y={199 + i * 5}
                width={42 + (i % 4) * 10}
                height={1 + (i % 2)}
                opacity={0.85 - i * 0.038}
                rx={2}
              />
            ))}
          </g>
          <path fill="#16405a" d="M0 112 67 139 124 142 216 193 244 204 298 210 0 220Z" />
          <path
            fill="#ef7949"
            d="M0 156 41 132 89 134 127 122 153 131 206 185 172 161 130 155 108 177 66 170 0 199Z"
          />
          <path fill="#fff5d3" d="m120 135 6-62h16l7 63Z" />
          <path fill="#fe6c42" d="m123 104 2-16h19l2 16ZM119 72l15-13 15 13Z" />
          <path fill="#143c56" d="M127 72h14v13h-14zM119 84h30v4h-30zM131 114h5v10h-5z" />
          <path fill="#ffdfa1" d="M130 74h8v8h-8z" />
          <g stroke="#fff5d3" strokeLinecap="round" opacity=".65" strokeWidth="2">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path key={i} d={`M${58 + ((i * 61) % 226)} ${230 + i * 9}h${35 + i * 3}m196 -5h54`} />
            ))}
          </g>
          <path fill="#15435d" d="M298 239H392L372 249H317ZM346 145h3v92h-3z" />
          <path fill="#fff7db" d="m342 151-41 84h41Z" />
          <path fill="#ff794f" d="M353 162v73h37Z" />
          <path fill="#123c55" d="m0 249 39-18 65 22 93 47H0Zm640-26-70 14-21 25-58 6-46 32h195Z" />
          <path fill="#eba261" d="M640 222l-47 7-31 23 51-10 27-3Z" />
          <path
            stroke="#27536b"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            d="M235 84q12-4 20 5 8-10 20-9m15-28q9-3 16 5 6-11 14-9m-7 26q7-2 11 4 4-6 10-5"
          />
        </g>
      ) : index === 1 ? (
        <g>
          <circle cx="337" cy="99" r="57" fill="#fff8bf" />
          <path fill="#48a8a0" d="M0 200Q193 81 325 173Q439 98 640 135V300H0Z" />
          <path fill="#ffb082" d="M0 300V89L105 69 160 101V300Zm435 0V76l69-39 61 38v225Z" />
          <path fill="#ffeac6" d="M0 127 106 97v203H0ZM132 116l93-22v206h-93Zm314-40 61-30v254h-61Z" />
          <path fill="#dc7458" d="m225 94 56 35v171h-56zm282-47 59 23v230h-59Z" />
          <path
            fill="#11666e"
            d="m131 118-7-13 99-26 75 48-17 4-57-35Zm291-45 80-48 78 44-10 13-64-41-66 39Z"
          />
          <path fill="#ffe2b4" d="M288 300v-99h51v99zm71 0V145h54v155Z" />
          <path fill="#ff895e" d="m279 202 35-27 34 27Zm71-57 34-26 37 26Z" />
          {[25, 149, 189, 460, 521].map((x) => (
            <g key={x} fill="#1e6874">
              <rect x={x} y={141} width="20" height="34" rx="3" />
              <rect x={x} y={213} width="20" height="34" rx="3" />
            </g>
          ))}
          <path fill="#fbd28e" d="M237 300 310 253h76l101 47Z" />
          <path
            fill="#145f5a"
            d="M0 274Q-15 131 80 182q49 20 5 77 70-4 111 41H0Zm640-236q-117 23-56 95-65 41 6 100-40-4-81 67h131Z"
          />
          <path fill="#3ba786" d="M0 214q64 0 88 72Q59 240 0 255Zm640-114q-80 26-104 130 40-59 104-73Z" />
          <path fill="none" stroke="#193c50" strokeWidth="2" d="M0 39Q220 101 454 25" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              transform={'translate(' + (30 + i * 36) + ' ' + (47 + 7.9 * i - i * i * 0.87) + ')'}
              d="M0 0h19L10 22Z"
              fill={['#fc715b', '#fff5c8', '#ffbf55'][i % 3]}
            />
          ))}
        </g>
      ) : (
        <g>
          <circle cx="414" cy="97" r="67" fill="#ffe2ae" />
          {Array.from({ length: 57 }, (_, i) => (
            <circle
              key={i}
              fill="#fff5cb"
              cx={(47 * i + 41) % 640}
              cy={(131 * i + 12) % 135}
              r={i % 7 === 0 ? 2 : 1}
              opacity=".85"
            />
          ))}
          <path
            d="M0 200 104 153 181 178 262 106 336 169 415 155 463 167 553 100 640 154V300H0Z"
            fill="#76619e"
          />
          <path fill="#ffd3a9" d="m262 106-42 60 34-23 7 10 7-20 35 8Zm291-6-45 56 30-18 13 6 12-21 38 7Z" />
          <path fill="#ed9c93" d="M0 157Q120 125 267 213T640 139V300H0Z" />
          <path fill="#995886" d="M0 205Q114 269 300 202T640 161V300H0Z" />
          <path fill="#493c7f" d="M0 192Q129 164 277 242T640 185V300H0Z" />
          <path fill="#222952" d="M0 280Q121 232 383 266T640 216V300H0Z" />
          <g transform="translate(155 83)">
            <path fill="#ff9660" d="M0 54C-107-49 107-49 0 54" />
            <path fill="#ffe6b3" d="M0 54C-63-49 63-49 0 54" />
            <path fill="#f96052" d="M0 54C-18-49 18-49 0 54" />
            <path fill="#26274e" d="M-7 54H7L5 66H-5Z" />
          </g>
        </g>
      )}
    </svg>
  )
}
function moment() {
  return new Date().toTimeString().slice(0, 5)
}
export default function CloudGallery() {
  const [page, show] = useState('hall')
  const [current, select] = useState(0)
  const [saved, save] = useState<number[]>([])
  const [visits, log] = useState(() => [{ index: 0, time: moment() }])
  const [notice, notify] = useState<{ index: number; removed: boolean; open: boolean }>()
  const panel = useRef<HTMLDivElement>(null)
  const height = useRef(0)
  useLayoutEffect(() => {
    const node = panel.current!
    const next = node.offsetHeight
    const from = height.current
    height.current = next
    if (!from || next === from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const resize = node.animate?.(
      [
        { height: from + 'px', overflow: 'clip' },
        { height: next + 'px', overflow: 'clip' },
      ],
      { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => resize?.cancel()
  }, [page, saved.length, visits.length])
  const piece = works[current]
  function visit(index: number) {
    const time = moment()
    select(index)
    show('hall')
    log((list) => [{ index, time }, ...list.filter((v) => v.index !== index)])
  }
  function favorite(index: number, remove: boolean) {
    save((items) => (remove ? items.filter((i) => i !== index) : [...new Set([index, ...items])]))
    notify({ index, removed: remove, open: true })
  }
  function heart(i: number) {
    const liked = saved.includes(i)
    return liked ? (
      <Popconfirm
        title="移出收藏？"
        description={'《' + works[i].name + '》仍可在展厅找到。'}
        danger
        confirmText="移出"
        onConfirm={() => favorite(i, true)}
      >
        <Button variant="secondary" aria-label={'移出收藏 ' + works[i].name}>
          <Heart size={16} color="var(--yuani-danger)" fill="var(--yuani-danger)" aria-hidden />
          已收藏
        </Button>
      </Popconfirm>
    ) : (
      <Button variant="secondary" onClick={() => favorite(i, false)}>
        <Heart size={16} aria-hidden />
        收藏作品
      </Button>
    )
  }
  const pieces = page === 'saved' ? saved : works.map((_, i) => i)
  return (
    <Card style={{ ...stack, gap: 12 }}>
      <style>{`
    .cloud-art-link{display:flex;align-items:center;gap:12px;text-align:start;min-width:0;flex:1;cursor:pointer;font:inherit;background:none;border:0;color:var(--yuani-text);padding:0}
    .cloud-art-link span:first-child{width:min(44%,100px);flex:none;overflow:hidden;border-radius:8px}
    .cloud-art-link:hover{color:var(--yuani-primary)}
    .cloud-art-link:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:3px;border-radius:6px}
    @media(prefers-reduced-motion:no-preference){
      .cloud-art-link svg{transition:transform var(--yuani-duration-slow) var(--yuani-ease-out)}
      .cloud-art-link:hover svg{transform:scale(1.06)}
      .cloud-pane{animation:cloud-in var(--yuani-duration-slow) var(--yuani-ease-out)}
      @keyframes cloud-in{from{opacity:.2;translate:0 5px}}
    }
  `}</style>
      <div style={{ ...row, flexWrap: 'nowrap' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Breadcrumb
            aria-label="展览位置"
            items={[
              { value: 'catalog', label: '云上画廊', icon: <Landmark size={16} /> },
              ...(page === 'catalog'
                ? []
                : [
                    {
                      value: 'here',
                      label: page === 'hall' ? piece.series : page === 'saved' ? '我的收藏' : '参观足迹',
                    },
                  ]),
            ]}
            onChange={show}
          />
        </div>
        <Dropdown
          items={works.map((w, i) => ({ label: w.name, value: String(i), icon: <Image size={15} /> }))}
          activeValue={page === 'hall' ? String(current) : undefined}
          onSelect={(v) => visit(Number(v))}
        >
          <Button variant="secondary" aria-label="切换作品" style={{ width: 36, padding: 0 }}>
            <Ellipsis size={17} />
          </Button>
        </Dropdown>
      </div>
      <NavigationMenu aria-label="画廊导航" value={page} onChange={show} items={sections} />
      <div ref={panel}>
        <div className="cloud-pane" key={page} style={{ ...stack, gap: 12 }}>
          {page === 'hall' ? (
            <>
              <Carousel
                aria-label="画廊作品"
                items={works.map((work, index) => ({
                  key: work.name,
                  label: work.name,
                  content: <Artwork index={index} />,
                }))}
                current={current}
                onChange={visit}
              />
              <div style={row}>
                <div key={current} className="cloud-pane" style={{ marginRight: 'auto' }}>
                  <strong style={{ fontSize: 17 }}>{piece.name}</strong>
                  <div style={{ fontSize: 12, marginTop: 4, color: 'var(--yuani-muted)' }}>
                    {piece.author} · {piece.year}
                  </div>
                </div>
                {heart(current)}
              </div>
            </>
          ) : page === 'history' ? (
            <EventTimeline
              aria-label="最近浏览"
              items={visits.map((v) => ({
                key: v.index,
                time: v.time,
                icon: <History />,
                title: works[v.index].name,
                tone: 'primary',
                description: (
                  <Button variant="secondary" onClick={() => visit(v.index)}>
                    <Eye size={15} />
                    再次欣赏
                  </Button>
                ),
              }))}
            />
          ) : pieces.length ? (
            pieces.map((i) => (
              <div key={i} style={row}>
                <button className="cloud-art-link" type="button" onClick={() => visit(i)}>
                  <span aria-hidden>
                    <Artwork index={i} />
                  </span>
                  <strong>{works[i].name}</strong>
                </button>
                {page === 'saved' ? heart(i) : <ArrowRight size={17} aria-hidden />}
              </div>
            ))
          ) : (
            <Empty
              title="还没有收藏"
              description="在展厅里收藏喜欢的作品，随时回来欣赏。"
              action={<Button onClick={() => show('hall')}>去看展</Button>}
            />
          )}
        </div>
      </div>
      <Notification
        key={notice?.index + '-' + notice?.removed}
        open={!!notice?.open}
        onOpenChange={(open) => notify((prev) => prev && { ...prev, open })}
        title={notice?.removed ? '已移出收藏' : '已加入收藏'}
        placement="bottom-right"
        tone={notice?.removed ? 'info' : 'success'}
        action={
          notice?.removed
            ? { label: '撤销', onClick: () => favorite(notice.index, false) }
            : { label: '查看收藏', onClick: () => show('saved') }
        }
      >
        {notice && '《' + works[notice.index].name + '》'}
      </Notification>
    </Card>
  )
}
