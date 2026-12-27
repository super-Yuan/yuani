import { useState } from 'react'
import { Card, Tabs, type TabItem } from '../../lib/Primitives.tsx'

export default function WorkspaceTabs() {
  const [count, setCount] = useState(1)
  const [items, setItems] = useState<TabItem[]>(
    ['概览', '需求清单', '迭代计划', '设计交付', '联调记录', '验收报告', '发布检查'].map((label, i) => ({
      value: String(i),
      label,
      panel:
        label +
        ' · ' +
        [
          '本周共 6 个工作项',
          '3 项待确认',
          '本次迭代预计 10 天',
          '组件交付 80%',
          '1 项阻塞',
          '通过率 98%',
          '待确认发布窗口',
        ][i],
      closable: i !== 0,
    })),
  )
  const [value, setValue] = useState('1')
  return (
    <Card>
      <Tabs
        aria-label="项目文档"
        items={items}
        value={value}
        onChange={setValue}
        closable
        reorderable
        overflow="menu"
        onReorder={setItems}
        onClose={(key) => setItems(items.filter((item) => item.value !== key))}
        onAdd={() => {
          const key = 'draft-' + count
          setItems([
            ...items,
            {
              value: key,
              label: '草稿 ' + count,
              panel: '新建文档 · 草稿 ' + count,
            },
          ])
          setCount(count + 1)
          setValue(key)
        }}
      />
    </Card>
  )
}
