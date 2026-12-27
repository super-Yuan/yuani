import { useState } from 'react'
import { FileImage, Files, FileSpreadsheet, FileText, Search, SearchX } from 'lucide-react'
import { Badge, Button, Card, Input, Select, Table } from '../../lib/Primitives.tsx'

const files = [
  { name: '品牌规范', type: '文档', size: 850, Icon: FileText },
  { name: '品牌插画', type: '图片', size: 425, Icon: FileImage },
  { name: '活动预算', type: '表格', size: 64, Icon: FileSpreadsheet },
  { name: '访谈笔记', type: '文档', size: 129, Icon: FileText },
]

export default function SearchTable() {
  const [keyword, search] = useState('')
  const [type, filter] = useState('')
  const rows = files.filter((file) => (!type || type === file.type) && file.name.includes(keyword.trim()))

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Files size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>资料检索</strong>
        <Badge role="status" tone="primary">
          找到 {rows.length} 份
        </Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 106px', gap: 8 }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            aria-hidden
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              translate: '0 -50%',
              color: 'var(--yuani-muted)',
              pointerEvents: 'none',
            }}
          />
          <Input
            aria-label="搜索资料"
            value={keyword}
            onChange={(e) => search(e.target.value)}
            placeholder="搜索资料"
            style={{ paddingLeft: 32 }}
          />
        </div>
        <Select aria-label="资料类型" value={type} onChange={(e) => filter(e.target.value)}>
          <option value="">全部类型</option>
          {['文档', '图片', '表格'].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
      </div>
      <Table
        aria-label="检索结果"
        rows={rows}
        rowKey={(row) => row.name}
        density="compact"
        columns={[
          {
            key: 'name',
            title: '名称',
            render: ({ name, Icon }) => (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon size={15} aria-hidden color="var(--yuani-primary)" />
                {name}
              </span>
            ),
          },
          { key: 'type', title: '类型', render: (row) => row.type },
          {
            key: 'size',
            title: '大小',
            align: 'right',
            sort: (a, b) => a.size - b.size,
            render: (row) => row.size + ' KB',
          },
        ]}
        empty={
          <div style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>
            <SearchX size={22} aria-hidden />
            未找到匹配的资料
            <Button
              variant="secondary"
              onClick={() => {
                search('')
                filter('')
              }}
            >
              重置条件
            </Button>
          </div>
        }
      />
    </Card>
  )
}
