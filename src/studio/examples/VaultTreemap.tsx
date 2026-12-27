import { useState } from 'react'
import { HardDrive, ArchiveRestore, FolderArchive } from 'lucide-react'
import { Card, TreemapChart, Button, Segmented, Statistic, Progress } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

const albums = [
  {
    label: '旅拍',
    retention: [0.55, 0.3],
    color: '#2877df',
    files: [
      ['山脊', 12, 18],
      ['海岸', 9, 13],
      ['古镇', 8, 10],
    ],
  },
  {
    label: '人像',
    retention: [0.7, 0.5],
    color: '#af589f',
    files: [
      ['演出', 17, 15],
      ['合影', 11, 8],
    ],
  },
  {
    label: '日常',
    retention: [0.85, 0.65],
    color: '#d4902b',
    files: [
      ['植物', 4, 7],
      ['速写', 9, 11],
    ],
  },
] as const

export default function VaultTreemap() {
  const [year, choose] = useState('2025')
  const [mode, set] = useState('均衡')
  const [applied, apply] = useState(false)
  const modeIndex = mode === '均衡' ? 0 : 1
  const data = albums.map(({ label, files, color, retention }) => ({
    label,
    color,
    children: files.map(([name, a, b]) => {
      const original = year === '2024' ? a : b
      const ratio = applied ? retention[modeIndex] : 1
      return { label: name, original, value: Math.round(original * ratio * 10) / 10 }
    }),
  }))
  const all = data.flatMap((r) => r.children)
  const before = all.reduce((sum, f) => sum + f.original, 0)
  const used = all.reduce((sum, f) => sum + f.value, 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <HardDrive size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>影像资料库</strong>
        <Segmented
          aria-label="归档年份"
          value={year}
          onChange={(value) => {
            choose(value)
            apply(false)
          }}
          options={['2024', '2025']}
        />
      </div>
      <div
        style={{
          ...stack,
          gap: 10,
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
          padding: '14px 16px',
        }}
      >
        <div style={row}>
          <Statistic value={used} precision={1} duration={440} suffix="GB" valueStyle={{ fontSize: 23 }} />
          <span style={{ ...quiet, marginRight: 'auto' }}>/ 100 GB</span>
          <span
            role="status"
            style={{ ...quiet, color: applied ? 'var(--yuani-success-text)' : quiet.color }}
          >
            {applied ? '已节省 ' + (before - used).toFixed(1) + ' GB' : '原始文件'}
          </span>
        </div>
        <Progress
          value={used}
          tone={applied ? 'success' : 'primary'}
          showLabel={false}
          aria-label="已用空间"
        />
      </div>
      <TreemapChart data={data} aria-label="归档照片体积" unit=" GB" showValues height={258} gap={5} />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Segmented options={['均衡', '高压缩']} value={mode} onChange={set} aria-label="压缩模式" />
        <Button variant={applied ? 'secondary' : 'primary'} onClick={() => apply(!applied)}>
          {applied ? <ArchiveRestore size={16} /> : <FolderArchive size={16} />}
          {applied ? '还原原片' : '模拟压缩'}
        </Button>
      </div>
      <span style={quiet}>
        {albums.map((a) => a.label + '预计保留 ' + Math.round(a.retention[modeIndex] * 100) + '%').join('，')}。
        图例可筛选相册，上方统计包含全年照片。
      </span>
    </Card>
  )
}
