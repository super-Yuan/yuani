import { useState } from 'react'
import { FileSpreadsheet, FolderOpen, RotateCcw } from 'lucide-react'
import { Alert, Badge, Button, Card, DataExplorer, Upload } from '../../lib/Primitives.tsx'
import { datasetLimits, parseDataset, type Dataset } from '../../lib/tabular.ts'

const demo = parseDataset(`项目组,工作项,进度,预算（元）,已支出（元）
数字展厅,展品建模,已完成,18000,17600
公共空间,无障碍坡道,验收中,26500,24300
访客服务,语音导览,制作中,15800,9200
展览策划,藏品运输,已完成,12600,12350
数字展厅,触控屏适配,验收中,10400,9600
公共空间,指引标识,已完成,8300,8140
访客服务,预约系统,验收中,19500,16400
展览策划,灯光调试,制作中,9700,5200
数字展厅,多语字幕,制作中,6200,2600
公共空间,休息区座椅,待启动,14800,0
访客服务,观众手册,制作中,4800,2100
展览策划,开幕讲座,待启动,7400,0`)

const grid = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

export default function ProjectLedger() {
  const [source, setSource] = useState({ name: '示例台账', data: demo, revision: 0 })
  const [file, choose] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [error, warn] = useState('')

  function display(name: string, data: Dataset) {
    setSource((previous) => ({ name, data, revision: previous.revision + 1 }))
    choose(undefined)
    warn('')
  }

  async function read() {
    if (!file || busy) return
    setBusy(true)
    try {
      const text = await file.text()
      if (/\.json$/i.test(file.name) && !text.trimStart().startsWith('[')) {
        throw Error('JSON 文件需要包含行对象数组。')
      }
      display(file.name, parseDataset(text))
    } catch (e) {
      warn(e instanceof Error && !(e instanceof DOMException) ? e.message : '无法读取文件，请重新选择。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={grid}>
      <Card style={{ ...grid, overflowWrap: 'anywhere' }}>
        <div style={row}>
          <FileSpreadsheet size={19} color="var(--yuani-primary)" aria-hidden />
          <strong style={{ marginRight: 'auto' }}>项目台账</strong>
          <Badge tone="primary">仅在本机读取</Badge>
        </div>
        <Upload
          key={source.revision}
          accept=".tsv,.csv,.json"
          label="选择或拖入台账文件"
          hint="UTF-8 · TSV、CSV 或 JSON 行数组 · 最大 5 MiB"
          maxSize={datasetLimits.bytes}
          disabled={busy}
          value={file ? [file] : []}
          onChange={([next]) => {
            choose(next)
            warn('')
          }}
        />
        <div style={row}>
          <Button onClick={read} disabled={!file || busy}>
            <FolderOpen size={16} aria-hidden />
            {busy ? '正在读取' : '导入台账'}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => display('示例台账', demo)}>
            <RotateCcw size={15} aria-hidden />
            {source.data === demo ? '重置示例' : '恢复示例'}
          </Button>
        </div>
        {error && (
          <Alert tone="danger" title="导入失败，已保留当前台账">
            {error}
          </Alert>
        )}
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          正在展示 <bdi>{source.name}</bdi> · {source.data.rows.length.toLocaleString('zh-CN')} 行 ·{' '}
          {source.data.columns.length} 列
        </span>
      </Card>
      <DataExplorer key={source.revision} data={source.data} />
    </div>
  )
}
