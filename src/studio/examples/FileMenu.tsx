import { useState, useRef } from 'react'
import { Folder, Star, Copy, Trash2, RotateCcw, MoreHorizontal } from 'lucide-react'
import { Card, Button, Dropdown } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const originals = [
  { id: 1, name: '海浪插画', tone: 0, star: false },
  { id: 2, name: '落日插画', tone: 1, star: false },
  { id: 3, name: '松林插画', tone: 2, star: false },
]
const colors = [
  ['#c6e4f8', '#3986c6', '#164d8a'],
  ['#ffdfb1', '#f07846', '#a13c40'],
  ['#cae8dd', '#599a73', '#12574b'],
]
function Cover({ tone }: { tone: number }) {
  const [sky, mid, near] = colors[tone]
  return (
    <svg viewBox="0 0 56 44" width={48} aria-hidden style={{ borderRadius: 8 }}>
      <rect width={56} height={44} fill={sky} />
      <circle cx={36} cy={16} r={10} fill="#fff5c5" />
      <path
        d={tone === 0 ? 'M0 21Q8 29 27 18T56 20V44H0Z' : 'M0 22L13 8L35 29L51 17L56 22V44H0Z'}
        fill={mid}
      />
      <path
        d={
          tone === 2
            ? 'M0 36L7 19L11 29L21 13L30 34L38 26L44 35L56 20V44H0Z'
            : 'M0 29Q10 34 26 26T56 29V44H0Z'
        }
        fill={near}
      />
    </svg>
  )
}
export default function FileMenu() {
  const [files, update] = useState(originals)
  const [hint, tell] = useState('右键或长按文件，试试加星和制作副本。')
  const next = useRef(4)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
   .context-file{animation:file-appear .4s var(--yuani-ease-out)}
   @keyframes file-appear{from{opacity:0;translate:0 -6px}}
   .context-file .file-mark{animation:mark-pop .42s cubic-bezier(.2,.9,.35,1.3)}
   @keyframes mark-pop{from{scale:.45;rotate:-30deg}}
  }
  .context-file:hover,.context-file[aria-expanded=true]{background:var(--yuani-canvas)}
  `}</style>
      <div style={row}>
        <Folder size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>插画集 · {files.length}</strong>
        <Button
          variant="secondary"
          onClick={() => {
            update(originals)
            next.current = 4
            tell('已还原三个原始文件')
          }}
        >
          <RotateCcw size={14} aria-hidden />
          还原文件
        </Button>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        {files.map((file) => (
          <Dropdown
            mode="context"
            key={file.id}
            openOnClick
            aria-label={file.name}
            className="context-file"
            style={{ padding: 10, border: '1px solid var(--yuani-border)', borderRadius: 12 }}
            items={[
              { value: 'star', label: file.star ? '取消加星' : '加星', icon: <Star size={16} /> },
              { value: 'copy', label: '制作副本', disabled: files.length >= 6, icon: <Copy size={16} /> },
              {
                value: 'delete',
                label: '移到回收站',
                icon: <Trash2 size={16} />,
                danger: true,
                divider: true,
              },
            ]}
            onSelect={(op) => {
              if (op === 'star') {
                update(files.map((f) => (f === file ? { ...f, star: !f.star } : f)))
                tell(file.name + (file.star ? '已取消加星' : '已加星'))
              } else if (op === 'copy') {
                const id = next.current++
                update([
                  ...files,
                  { ...file, id, name: originals[file.tone].name + ' 副本 ' + (id - 3), star: false },
                ])
                tell('已复制' + file.name + '，最多保留 6 个文件。')
              } else {
                update(files.filter((f) => f !== file))
                tell(file.name + '已移到回收站，可以还原文件。')
              }
            }}
          >
            <div
              style={{
                display: 'grid',
                alignItems: 'center',
                gap: 8,
                gridTemplateColumns: '48px minmax(0,1fr) auto 16px',
              }}
            >
              <Cover tone={file.tone} />
              <div>
                <strong style={{ fontSize: 13 }}>{file.name}</strong>
                <div style={{ ...muted, fontSize: 12 }}>SVG · {28 + file.tone * 3} KB</div>
              </div>
              <span>
                {file.star && (
                  <Star className="file-mark" color="#bf7204" fill="#ffcd68" aria-hidden size={15} />
                )}
              </span>
              <MoreHorizontal size={16} aria-hidden />
            </div>
          </Dropdown>
        ))}
      </div>
      <span role="status" style={muted}>
        {hint}
      </span>
    </Card>
  )
}
