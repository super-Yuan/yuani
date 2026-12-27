import { useState } from 'react'
import { BookOpen, Hash, Eye, Pencil } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const topics = ['城市漫游', '建筑速写', '海边日记', '日落时分']
const options = topics.map((value) => ({ value, icon: <Hash size={16} aria-hidden /> }))

export default function TopicMentions() {
  const [text, write] = useState('傍晚，海风把灯塔的影子吹远了。 ')
  const [preview, show] = useState(false)
  const tags = topics.filter((t) => text.includes('#' + t))
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .topic-mentions-art{animation:topic-mentions-in .48s var(--yuani-ease-out)}
    .topic-mentions-tag{animation:topic-mentions-tag-in .32s var(--yuani-ease-out)}
    @keyframes topic-mentions-in{from{opacity:.5;scale:1.035}}
    @keyframes topic-mentions-tag-in{from{opacity:.25;translate:0 4px}}
   }
  `}</style>
      <div style={row}>
        <BookOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>沿岸手记</strong>
        <span style={muted}>{preview ? '预览中' : '编辑中'}</span>
      </div>
      <div style={{ borderRadius: 12, overflow: 'hidden' }}>
        <svg
          width="100%"
          viewBox="0 0 416 114"
          aria-hidden
          className="topic-mentions-art"
          key={tags.join()}
          style={{ display: 'block' }}
        >
          <rect width="416" height="114" fill={tags.includes('日落时分') ? '#efa795' : '#ffddb2'} />
          <circle cx="122" cy="57" r="32" fill="#fffbe0" />
          <path d="M0 70H416V114H0Z" fill="#60bcbd" />
          <path stroke="#fff5cf" strokeWidth="3" strokeLinecap="round" d="M98 76H147M106 84H136M114 92H132" />
          <path fill="#275876" d="M218 110L293 78 325 76 416 62V114H0Z" />
          <path fill="#fffdf7" d="M295 83L302 31H320L327 83Z" />
          <path fill="#cc5743" d="M298 35H324V25L311 16 298 25ZM300 48H322L323 59H298Z" />
          <path fill="#34587a" d="M308 83V69H315V83ZM304 35V28H318V35Z" />
          <path
            fill="none"
            stroke="#856058"
            strokeWidth="1.8"
            d="M186 30q6 -6 13 0q5 -7 12 -4M220 18q4 -4 8 0q3 -5 8 -3"
          />
        </svg>
      </div>
      {preview ? (
        <div role="status" style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {text.trim()}
        </div>
      ) : (
        <div className="yuani-field">
          手记正文
          <Input
            mode="mentions"
            prefix="#"
            aria-label="手记正文"
            options={options}
            value={text}
            onChange={write}
            placeholder="输入 # 选择话题"
            rows={2}
          />
        </div>
      )}
      <div style={row} role="status">
        {tags.length ? (
          tags.map((t) => (
            <Badge className="topic-mentions-tag" tone="primary" key={t}>
              #{t}
            </Badge>
          ))
        ) : (
          <span style={muted}>在正文中输入 # 添加话题</span>
        )}
      </div>
      <Button
        onClick={() => show(!preview)}
        variant={preview ? 'secondary' : 'primary'}
        disabled={!text.trim()}
      >
        {preview ? (
          <>
            <Pencil size={16} aria-hidden />
            继续编辑
          </>
        ) : (
          <>
            <Eye size={16} aria-hidden />
            预览手记
          </>
        )}
      </Button>
    </Card>
  )
}
