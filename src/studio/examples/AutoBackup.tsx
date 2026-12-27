import { useEffect, useId, useState } from 'react'
import { Cloud, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, Select, Switch } from '../../lib/Primitives.tsx'

export default function AutoBackup() {
  const id = useId()
  const [enabled, setEnabled] = useState(true)
  const [interval, setIntervalHours] = useState('24')
  const [running, setRunning] = useState(false)
  const [version, setVersion] = useState(12)

  useEffect(() => {
    if (!running) return
    // 这里模拟一次本地备份，不上传文件。
    const timer = window.setTimeout(() => {
      setVersion((v) => v + 1)
      setRunning(false)
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [running])

  return (
    <Card className="backup-preview" style={{ display: 'grid', gap: 18 }}>
      <style>{`
        .backup-preview > div, .backup-preview > label { display: flex; align-items: center;
          flex-wrap: wrap; justify-content: space-between; gap: 12px; }
        .backup-preview > label { cursor: pointer; }
        .backup-preview .yuani-select { width: min(100%, 148px); }
        .backup-preview small { font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        @media (prefers-reduced-motion: no-preference) {
          .backup-preview [aria-busy="true"] svg { animation: backup-spin .85s linear infinite; }
          @keyframes backup-spin { to { rotate: 360deg } }
        }
      `}</style>
      <div>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Cloud size={20} aria-hidden color="var(--yuani-primary)" />
          <strong style={{ fontSize: 16 }}>设计文档</strong>
        </span>
        <Badge tone={enabled ? 'success' : 'neutral'}>{enabled ? '计划已启用' : '仅手动'}</Badge>
      </div>
      <label>
        自动备份
        <Switch checked={enabled} onChange={(e) => setEnabled(e.currentTarget.checked)} />
      </label>
      <div>
        <label htmlFor={id}>备份频率</label>
        <Select
          id={id}
          aria-label="备份频率"
          disabled={!enabled}
          value={interval}
          onChange={(e) => setIntervalHours(e.currentTarget.value)}
        >
          {['1', '6', '12', '24'].map((hours) => (
            <option key={hours} value={hours}>
              每 {hours} 小时
            </option>
          ))}
        </Select>
      </div>
      <div style={{ paddingTop: 16, borderTop: '1px solid var(--yuani-border)' }}>
        <small role="status">
          {running ? '正在模拟备份…' : (version === 12 ? '最近备份' : '备份成功') + ' · v' + version}
        </small>
        <Button variant="secondary" disabled={running} aria-busy={running} onClick={() => setRunning(true)}>
          <RefreshCw size={15} aria-hidden />
          {running ? '备份中' : '立即备份'}
        </Button>
      </div>
    </Card>
  )
}
