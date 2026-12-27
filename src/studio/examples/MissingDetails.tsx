import { useState } from 'react'
import { FileSearch, RotateCcw } from 'lucide-react'
import {
  Card,
  Button,
  Badge,
  Select,
  FilterBuilder,
  matchesFilter,
  type FilterGroup,
  type FilterField,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const owners = ['王舒', '纪阳', '周桐']
const fields: FilterField[] = [
  { key: 'owner', label: '负责人', type: 'enum', options: owners },
  { key: 'name', label: '文件名', type: 'text' },
]
const initial: FilterGroup = {
  logic: 'or',
  rules: [
    { field: 'owner', operator: 'empty' },
    { field: 'name', operator: 'startsWith', value: '临时' },
  ],
}
const files = [
  { name: '展陈清单.xlsx', owner: '' },
  { name: '临时导览图.pdf', owner: '王舒' },
  { name: '参展作品集.pdf', owner: '纪阳' },
  { name: '安装说明.docx', owner: '' },
]
export default function MissingDetails() {
  const [group, setGroup] = useState(initial)
  const [items, change] = useState(files)
  const hits = items.filter((item) => matchesFilter(item, group, fields))
  return (
    <Card style={stack}>
      <div style={row}>
        <FileSearch aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={heading}>展务资料核对</strong>
        <Button
          variant="secondary"
          onClick={() => {
            change(files)
            setGroup(initial)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
      </div>
      <FilterBuilder aria-label="资料条件" fields={fields} value={group} onChange={setGroup} />
      <div style={row} role="status">
        <Badge tone="primary">匹配 {hits.length} 份</Badge>
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          全部文件中还有 {items.filter((item) => !item.owner).length} 份待分配
        </span>
      </div>
      {hits.map((item) => (
        <div key={item.name} style={row}>
          <strong style={{ flex: '1 1 145px', overflowWrap: 'anywhere' }}>{item.name}</strong>
          <Select
            aria-label={item.name + '负责人'}
            style={{ width: 136, maxWidth: '100%' }}
            value={item.owner}
            onChange={(e) => {
              const owner = e.currentTarget.value
              change(items.map((file) => (file === item ? { ...file, owner } : file)))
            }}
          >
            <option value="">待分配</option>
            {owners.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      ))}
      {!hits.length && <span>没有符合条件的文件。</span>}
    </Card>
  )
}
