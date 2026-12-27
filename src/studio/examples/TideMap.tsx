import { useRef, useState } from 'react'
import { Fish, Shell, Waves, ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { Button, Card, Dialog, Input, MindMap, type MindNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const tide: MindNode = {
  id: 'coast',
  label: '潮间带',
  color: '#126595',
  icon: <Waves size={16} />,
  children: [
    {
      id: 'rock',
      label: '岩礁',
      icon: <Shell size={16} />,
      color: '#bd5742',
      children: [
        { id: 'snail', label: '玉黍螺' },
        { id: 'oyster', label: '牡蛎' },
      ],
    },
    {
      id: 'pool',
      label: '潮池',
      icon: <Fish size={16} />,
      color: '#008679',
      children: [
        { id: 'fish', label: '虾虎鱼' },
        { id: 'crab', label: '寄居蟹' },
      ],
    },
  ],
}
function flatten(node: MindNode): MindNode[] {
  return [node, ...(node.children?.flatMap(flatten) ?? [])]
}

export default function TideMap() {
  const [root, update] = useState(tide)
  const [selected, choose] = useState('rock')
  const [collapsed, fold] = useState<string[]>([])
  const [open, show] = useState(false)
  const [draft, edit] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const entries = flatten(root)
  const parent = entries.find((n) => n.id === selected)!
  const compact = collapsed.length > 0
  return (
    <Card style={stack}>
      <div style={row}>
        <Waves aria-hidden size={18} color="#126595" />
        <strong style={{ marginRight: 'auto' }}>潮间带笔记</strong>
        <Button
          variant="secondary"
          onClick={() => {
            if (!compact) choose(root.id)
            fold(compact ? [] : entries.filter((n) => n.children?.length && n !== root).map((n) => n.id))
          }}
        >
          {compact ? <ChevronsUpDown size={16} aria-hidden /> : <ChevronsDownUp size={16} aria-hidden />}
          {compact ? '展开全部' : '只看生境'}
        </Button>
      </div>
      <MindMap
        aria-label="海岸观察记录"
        root={root}
        selected={selected}
        onSelect={choose}
        collapsed={collapsed}
        onCollapsedChange={fold}
        height={292}
        onAdd={(id) => {
          choose(id)
          edit('')
          show(true)
        }}
      />
      <div style={{ ...row, ...muted, justifyContent: 'space-between' }} role="status">
        <span>选中「{parent.label}」· 可添加分支</span>
        <strong style={{ color: '#00776d' }}>{entries.length - 1} 条记录</strong>
      </div>
      <Dialog open={open} onOpenChange={show} initialFocus={input} title={'记录在「' + parent.label + '」下'}>
        <form
          style={stack}
          onSubmit={(e) => {
            e.preventDefault()
            const label = draft.trim()
            if (!label) return
            const item = { id: 'note-' + entries.length, label }
            function insert(node: MindNode): MindNode {
              if (node.id === selected) return { ...node, children: [...(node.children ?? []), item] }
              return node.children ? { ...node, children: node.children.map(insert) } : node
            }
            update(insert(root))
            choose(item.id)
            show(false)
          }}
        >
          <label className="yuani-field">
            物种或观察笔记
            <Input
              ref={input}
              maxLength={6}
              value={draft}
              onChange={(e) => edit(e.currentTarget.value)}
              placeholder="例如 海葵"
            />
          </label>
          <div style={{ ...row, justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => show(false)}>
              取消
            </Button>
            <Button type="submit" disabled={!draft.trim()}>
              保存记录
            </Button>
          </div>
        </form>
      </Dialog>
    </Card>
  )
}
