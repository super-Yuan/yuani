import { useState } from 'react'
import { GraduationCap } from 'lucide-react'
import { Card, Tag, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const skills = [
  '摄影',
  '剪辑',
  '调色',
  '插画',
  '动效',
  '排版',
  '录音',
  '灯光',
  '布景',
  { value: '航拍', label: '航拍 · 满员', disabled: true },
]
export default function SkillTags() {
  const [mode, setMode] = useState('多选')
  const [chosen, set] = useState(['摄影', '灯光'])
  return (
    <Card style={stack}>
      <div style={row}>
        <GraduationCap size={21} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>影像工作坊</strong>
        <Segmented
          aria-label="课程选择方式"
          options={['单选', '多选']}
          value={mode}
          onChange={(next) => {
            setMode(next)
            if (next === '单选') set(chosen.slice(0, 1))
          }}
        />
      </div>
      <Tag
        mode="group"
        aria-label="课程方向"
        selection={mode === '单选' ? 'single' : 'multiple'}
        options={skills}
        maxVisible={4}
        tone="success"
        value={chosen}
        onChange={set}
      />
      <div
        role="status"
        style={{ background: 'var(--yuani-canvas)', borderRadius: 10, padding: 14, fontSize: 13 }}
      >
        已选 {chosen.length} 门 · {chosen.join('、') || '请选择课程方向'}
      </div>
    </Card>
  )
}
