import { useState } from 'react'
import { Film, RotateCcw, Scissors } from 'lucide-react'
import {
  Card,
  Button,
  Segmented,
  Statistic,
  WaterfallChart,
  type WaterfallStep,
} from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const clips = ['片头', '采访', '空镜', '片尾']
const adjustments = [-12, -34, -22, 9]
export default function CutFalls() {
  const [edits, edit] = useState([true, true, false, true])
  const [index, pick] = useState(3)
  const data: WaterfallStep[] = [
    { label: '初剪', kind: 'total' },
    ...clips.map((label, i) => ({ label, value: edits[i] ? adjustments[i] : 0 })),
    { label: '成片', kind: 'total' },
  ]
  const length = data.reduce((n, d) => n + (d.value ?? 0), 235)
  const part = index - 1
  return (
    <Card style={grid}>
      <div style={row}>
        <Film size={18} />
        <strong style={{ marginRight: 'auto' }}>纪录片 · 雪线之上</strong>
        <Button
          variant="secondary"
          onClick={() => {
            edit([false, false, false, false])
            pick(1)
          }}
        >
          <RotateCcw size={15} />
          还原初剪
        </Button>
      </div>
      <div style={{ ...panel, background: '#1c2342', color: '#fff' }}>
        <div>
          <span style={{ fontSize: 13, color: '#c7d7fb' }}>成片时长</span>
          <Statistic
            value={length}
            suffix="秒"
            duration={440}
            valueStyle={{ fontSize: 26, color: 'white' }}
          />
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 13, color: '#e1e6fc' }}>
            目标 180 秒 · {length > 180 ? '超出 ' + (length - 180) + ' 秒' : '已达标'}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            {clips.map((label, i) => (
              <i
                key={label}
                style={{
                  height: 17,
                  borderRadius: 3,
                  width: [18, 48, 39, 22][i],
                  background: edits[i] ? '#67dcc5' : '#7986c6',
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <WaterfallChart
        start={235}
        data={data}
        selected={index}
        onSelect={pick}
        aria-label="剪辑前后时长"
        height={212}
        unit=" 秒"
      />
      <Segmented
        options={clips}
        block
        value={clips[part] ?? ''}
        aria-label="片段"
        onChange={(v) => pick(clips.indexOf(v) + 1)}
      />
      {part >= 0 && part < 4 ? (
        <div style={panel}>
          <span style={quiet}>
            {clips[part]} · {part === 3 ? '追加鸣谢' : '精简镜头'} {Math.abs(adjustments[part])} 秒
          </span>
          <Button
            variant={edits[part] ? 'secondary' : 'primary'}
            onClick={() => edit(edits.map((b, i) => (i === part ? !b : b)))}
          >
            <Scissors size={15} />
            {edits[part] ? '撤销剪辑' : '应用剪辑'}
          </Button>
        </div>
      ) : (
        <span style={quiet}>选中片段即可调整时长，合计柱显示当前版本的整体时长。</span>
      )}
    </Card>
  )
}
