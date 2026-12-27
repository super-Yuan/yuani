import { useState } from 'react'
import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ChevronDown,
  Clock3,
  FileText,
  FileAudio,
  Folder,
  Image,
} from 'lucide-react'
import { Button, Card, Dropdown, Table } from '../../lib/Primitives.tsx'

const files = [
  { name: '城市导览.pdf', time: '12:40', size: 1.6, icon: FileText, tone: 'var(--yuani-primary)' },
  { name: '活动海报.png', time: '10:30', size: 4.2, icon: Image, tone: 'var(--yuani-success-text)' },
  { name: '采访录音.mp3', time: '09:15', size: 9.8, icon: FileAudio, tone: 'var(--yuani-chart-3)' },
]
const menu = [
  { value: 'recent', label: '最近编辑', icon: <Clock3 size={16} /> },
  { value: 'name', label: '名称升序', icon: <ArrowDownAZ size={16} /> },
  { value: 'size', label: '大小降序', icon: <ArrowDownWideNarrow size={16} /> },
]

export default function SortDropdown() {
  const [sort, setSort] = useState('recent')
  const rows = [...files].sort((a, b) =>
    sort === 'size'
      ? b.size - a.size
      : sort === 'name'
        ? a.name.localeCompare(b.name, 'zh-CN')
        : b.time.localeCompare(a.time),
  )
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`@container yuani-table (max-width:300px) {.resource-file-mark{display:none!important}}`}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Folder size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>素材库</strong>
        <Dropdown items={menu} activeValue={sort} onSelect={setSort}>
          <Button variant="secondary" aria-label="排序方式">
            {menu.find((item) => item.value === sort)?.label}
            <ChevronDown size={15} aria-hidden />
          </Button>
        </Dropdown>
      </div>
      <Table
        aria-label="素材列表"
        density="compact"
        rows={rows}
        rowKey={(file) => file.name}
        columns={[
          {
            key: 'name',
            title: '文件',
            render: ({ name, time, icon: Icon, tone }) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  className="resource-file-mark"
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    backgroundColor: 'color-mix(in srgb,' + tone + ' 10%,transparent)',
                    color: tone,
                  }}
                >
                  <Icon size={17} aria-hidden />
                </span>
                <div>
                  {name}
                  <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 2 }}>今天 {time}</div>
                </div>
              </div>
            ),
          },
          {
            key: 'size',
            title: '大小',
            align: 'right',
            width: 82,
            render: (file) => (
              <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{file.size} MB</span>
            ),
          },
        ]}
      />
    </Card>
  )
}
