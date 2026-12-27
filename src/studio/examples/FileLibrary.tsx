import { useRef, useState } from 'react'
import { FileImage, FileText, Folder, Folders, FolderTree, Plus, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Select,
  Dialog,
  Pagination,
  Table,
  Toast,
  Tooltip,
  Tree,
  Upload,
} from '../../lib/Primitives.tsx'

const groups = [
  { label: '产品设计', folders: ['设计稿', '调研记录'] },
  { label: '团队协作', folders: ['会议纪要', '项目计划'] },
]
const folders = groups.map(({ label, folders }) => ({
  label,
  value: label,
  children: folders.map((name) => ({ label: name, value: name, icon: <Folder size={16} /> })),
}))
const pathOf = (folder: string) => [groups.find((g) => g.folders.includes(folder))!.label, folder]
const initial = [
  ['登录页原型.png', '设计稿', '1.2 MB'],
  ['首页布局.pdf', '设计稿', '820 KB'],
  ['图标规范.md', '设计稿', '36 KB'],
  ['搜索页.png', '设计稿', '2.1 MB'],
  ['交互动效说明.pdf', '设计稿', '652 KB'],
  ['访谈提纲.md', '调研记录', '18 KB'],
  ['体验周会.md', '会议纪要', '32 KB'],
  ['季度路线图.pdf', '项目计划', '240 KB'],
].map(([name, folder, size], id) => ({ id, name, folder, size }))

export default function FileLibrary() {
  const [rows, setRows] = useState(initial)
  const [folder, visit] = useState('设计稿')
  const [page, go] = useState(1)
  const [drawer, browse] = useState(false)
  const [dialog, add] = useState(false)
  const [path, setPath] = useState(pathOf(folder))
  const [files, choose] = useState<File[]>([])
  const [message, setMessage] = useState({ text: '', id: 0, undo: undefined as undefined | (() => void) })
  const [open, show] = useState(false)
  const next = useRef(initial.length)
  const list = rows.filter((item) => item.folder === folder)
  const pageSize = 3
  const rowStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const

  function notify(text: string, undo?: () => void) {
    setMessage({ text, id: message.id + 1, undo })
    show(true)
  }
  function select(name: string) {
    if (!groups.some((group) => group.folders.includes(name))) return
    visit(name)
    go(1)
    browse(false)
  }
  function save() {
    const target = path[1]
    if (!target || !files.length) return
    const incoming = files.map((file) => ({
      id: next.current++,
      name: file.name,
      folder: target,
      size: file.size < 1024 ? file.size + ' B' : Math.ceil(file.size / 1024) + ' KB',
    }))
    setRows([...incoming, ...rows])
    select(target)
    add(false)
    notify('已添加 ' + files.length + ' 份文件到「' + target + '」')
  }

  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
        .team-file-size { display: none }
        .yuani-table-frame:has(> .team-file-list) { min-height: 186px }
        @container yuani-table (max-width: 310px) {
          .team-file-list tr > :nth-child(2) { display: none }
          .team-file-size { display: block; font-size: 12px; color: var(--yuani-muted); margin-top: 2px }
        }
      `}</style>
      <div style={rowStyle}>
        <Folders size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>团队文件</strong>
        <Button
          onClick={() => {
            setPath(pathOf(folder))
            choose([])
            show(false)
            add(true)
          }}
        >
          <Plus size={16} />
          添加文件
        </Button>
      </div>
      <div style={rowStyle}>
        <Tooltip content="浏览目录树">
          <Button
            aria-label="切换目录"
            variant="secondary"
            style={{ padding: '0 9px' }}
            onClick={() => {
              show(false)
              browse(true)
            }}
          >
            <FolderTree size={16} />
          </Button>
        </Tooltip>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)', marginRight: 'auto' }}>
          {pathOf(folder).join(' / ')}
        </span>
        <Badge tone="primary">{list.length} 份</Badge>
      </div>
      <Table
        rows={list.slice((page - 1) * pageSize, page * pageSize)}
        rowKey={(row) => row.id}
        aria-label="文件清单"
        className="team-file-list"
        density="compact"
        style={{ tableLayout: 'fixed' }}
        empty="这个目录还没有文件"
        columns={[
          {
            key: 'file',
            title: '名称',
            render: (item) => {
              const Icon = /\.(png|jpg|jpeg|webp)$/i.test(item.name) ? FileImage : FileText
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon size={16} aria-hidden color="var(--yuani-primary)" style={{ flexShrink: 0 }} />
                  <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    <span>{item.name}</span>
                    <span className="team-file-size">{item.size}</span>
                  </span>
                </div>
              )
            },
          },
          {
            key: 'size',
            title: '大小',
            width: 74,
            render: (item) => <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{item.size}</span>,
          },
          {
            key: 'remove',
            title: '操作',
            align: 'center',
            width: 'calc(4em + 2 * var(--yuani-cell-x))',
            render: (item) => (
              <Tooltip content="移除文件" placement="left">
                <Button
                  variant="secondary"
                  style={{ padding: '0 8px', minHeight: 32 }}
                  aria-label={'移除 ' + item.name}
                  onClick={() => {
                    setRows(rows.filter((r) => r.id !== item.id))
                    if (list.length === (page - 1) * pageSize + 1 && page > 1) go(page - 1)
                    notify('已移除 ' + item.name, () => {
                      setRows(rows)
                      visit(folder)
                      go(page)
                    })
                  }}
                >
                  <Trash2 size={15} aria-hidden />
                </Button>
              </Tooltip>
            ),
          },
        ]}
      />
      <Pagination total={list.length} page={page} pageSize={pageSize} onChange={go} aria-label="文件分页" />
      <Dialog
        mode="drawer"
        title="切换目录"
        side="left"
        open={drawer}
        onOpenChange={browse}
        description="打开分组，选择要查看的文件夹。"
      >
        <Tree
          aria-label="文件目录"
          items={folders}
          value={folder}
          defaultExpanded={folders.map((g) => g.value)}
          onChange={select}
        />
      </Dialog>
      <Dialog
        title="添加文件"
        description="文件仅在本地预览，不会上传。"
        open={dialog}
        onOpenChange={add}
        footer={
          <>
            <Button variant="secondary" onClick={() => add(false)}>
              取消
            </Button>
            <Button disabled={!files.length} onClick={save}>
              确认添加
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="yuani-field">
            存放目录
            <Select
              mode="cascader"
              aria-label="存放目录"
              options={folders}
              clearable={false}
              value={path}
              onChange={setPath}
            />
          </div>
          <Upload
            multiple
            maxFiles={3}
            maxSize={5242880}
            value={files}
            onChange={choose}
            hint="最多 3 份，每份不超过 5 MB"
          />
          {!files.length && (
            <Button
              variant="secondary"
              onClick={() => choose([new File(['# 产品体验回顾'], '评审笔记.md', { type: 'text/markdown' })])}
            >
              使用示例文件
            </Button>
          )}
        </div>
      </Dialog>
      <Toast
        key={message.id}
        open={open}
        onOpenChange={show}
        tone="success"
        placement="bottom"
        duration={5500}
        action={message.undo ? { label: '撤销', onClick: message.undo } : undefined}
      >
        {message.text}
      </Toast>
    </Card>
  )
}
