import { useState } from 'react'
import { Files, RotateCcw } from 'lucide-react'
import { CodeEditor, Card, Button, Badge, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const seeds = {
  html: '<h2>露天电影</h2>\n<p>北门草坪 · <mark>19:45</mark></p>\n<blockquote>凭预约码入场。</blockquote>\n<p>周六见，记得带坐垫。</p>',
  css: '.ticket {\n  color: #274489;\n  padding: 16px;\n  border-radius: 12px;\n}',
  javascript: "const ticket = {\n  title: '露天电影',\n  time: '19:45'\n}",
}
const files = [
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'javascript', label: 'JS' },
]
export default function SnippetCode() {
  const [current, choose] = useState<keyof typeof seeds>('html')
  const [drafts, update] = useState(seeds)
  const dirty = drafts[current] !== seeds[current]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .snippet-paper{animation:snippet-in .3s var(--yuani-ease-out)}
 @keyframes snippet-in{from{opacity:.4;translate:5px 0}}
 }`}</style>
      <div style={row}>
        <Files size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>片段收藏夹</strong>
        <Badge role="status" tone={dirty ? 'warning' : 'neutral'}>
          {dirty ? '已修改' : '原稿'}
        </Badge>
      </div>
      <Segmented
        aria-label="片段类型"
        block
        value={current}
        onChange={(key) => choose(key as keyof typeof seeds)}
        options={files}
      />
      <div className="snippet-paper" key={current} style={{ ...stack, gap: 9 }}>
        <div style={{ ...row, ...muted, justifyContent: 'space-between' }}>
          <span>ticket.{current === 'javascript' ? 'js' : current}</span>
          <span>{drafts[current].length} 字符</span>
        </div>
        <CodeEditor
          aria-label="片段代码"
          height={current === 'html' ? 240 : 156}
          showViewSwitch={current === 'html'}
          language={current}
          value={drafts[current]}
          onChange={(text) => update({ ...drafts, [current]: text })}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>
          {current === 'html' ? '切到分栏，修改开场时间并核对预览。' : '切换片段时保留本页草稿。'}
        </span>
        <Button variant="secondary" onClick={() => update({ ...drafts, [current]: seeds[current] })}>
          <RotateCcw size={15} aria-hidden />
          还原片段
        </Button>
      </div>
    </Card>
  )
}
