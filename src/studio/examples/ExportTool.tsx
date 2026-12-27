import { useState } from 'react'
import { Button, Segmented, ToolCall, type ToolCallProps } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const projects = [
  ['原型评审', '已完成'],
  ['文案校对', '进行中'],
  ['回归测试', '进行中'],
]
const columns = ['任务', '状态']
export default function ExportTool() {
  const [scope, choose] = useState('进行中')
  const [status, setStatus] = useState<ToolCallProps['status']>('confirm')
  const selected = projects.filter((item) => scope === '全部' || item[1] === scope)
  function download() {
    const csv = [columns, ...selected].map((item) => item.join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = '任务清单.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    setStatus('done')
  }
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>任务清单</strong>
        <span style={muted}>
          已选 {selected.length} / {projects.length} 条
        </span>
      </div>
      <Segmented
        block
        aria-label="导出范围"
        value={scope}
        options={['全部', '进行中', '已完成']}
        onChange={(s) => {
          choose(s)
          setStatus('confirm')
        }}
      />
      <ToolCall
        name="导出 CSV"
        status={status}
        params={{
          文件: '任务清单.csv',
          字段: columns.join('、'),
          范围: scope,
          任务: selected.map((item) => item[0]).join('、'),
        }}
        description="仅将所选示例任务保存至本机。"
        result={
          status === 'done'
            ? '已生成文件并请求浏览器下载，共 ' + selected.length + ' 条。'
            : status === 'rejected'
              ? '已取消，未创建文件。'
              : undefined
        }
        confirmLabel="确认下载"
        onConfirm={download}
        onReject={() => setStatus('rejected')}
      />
      {status !== 'confirm' && (
        <Button variant="secondary" onClick={() => setStatus('confirm')}>
          重新审核
        </Button>
      )}
    </div>
  )
}
