import { useState } from 'react'
import { Command, Heading, Highlighter, List, Lock, RotateCcw } from 'lucide-react'
import { Badge, Button, Input, Card } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const commands = [
  { value: '放大标题', description: 'title · 突出标题层级', icon: <Heading size={16} /> },
  { value: '高亮重点', description: 'mark · 标注关键语句', icon: <Highlighter size={16} /> },
  { value: '显示列表', description: 'list · 将行程拆分为列表', icon: <List size={16} /> },
  { value: '发布到团队', description: '需要管理员权限', disabled: true, icon: <Lock size={16} /> },
]
export default function CommandComplete() {
  const [flags, toggle] = useState<string[]>([])
  const [text, type] = useState('')
  const large = flags.includes('放大标题'),
    marker = flags.includes('高亮重点'),
    list = flags.includes('显示列表')
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .complete-notes strong{transition:font-size .24s var(--yuani-ease-out)}
 .complete-notes span{transition:background-size .32s var(--yuani-ease-out)}
 .complete-notes li{animation:command-item .28s var(--yuani-ease-out)}
 @keyframes command-item{from{opacity:.3;translate:-6px 0}}
 }
 `}</style>
      <div style={row}>
        <Command size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>笔记指令</strong>
        <Badge role="status" tone="primary">
          已启用 {flags.length} 项
        </Badge>
      </div>
      <Input
        mode="autocomplete"
        aria-label="快捷指令"
        placeholder="搜索指令，如「高亮」"
        value={text}
        onChange={type}
        options={commands.map((c) =>
          flags.includes(c.value) ? { ...c, description: '已启用 · 再次选择取消' } : c,
        )}
        onSelect={(value) => {
          toggle(flags.includes(value) ? flags.filter((v) => v !== value) : [...flags, value])
          type('')
        }}
      />
      <div
        className="complete-notes"
        style={{
          ...stack,
          gap: 10,
          background: 'var(--yuani-canvas)',
          padding: 18,
          borderRadius: 12,
          lineHeight: 1.7,
        }}
      >
        <strong style={{ fontSize: large ? 22 : 16 }}>采风计划</strong>
        <div>
          周六上午{' '}
          <span
            style={{
              background: 'linear-gradient(#ffdf94,#ffdf94) no-repeat left bottom',
              backgroundSize: marker ? '100% 65%' : '0% 65%',
            }}
          >
            九点在桥头集合
          </span>
          。
        </div>
        {list ? (
          <ul style={{ paddingLeft: 20, margin: 0, ...muted }}>
            <li>沿河写生</li>
            <li>旧街取景</li>
          </ul>
        ) : (
          <div style={muted}>沿河写生，旧街取景。</div>
        )}
      </div>
      <Button
        variant="secondary"
        disabled={!text && !flags.length}
        onClick={() => {
          type('')
          toggle([])
        }}
      >
        <RotateCcw size={15} aria-hidden />
        还原笔记
      </Button>
    </Card>
  )
}
