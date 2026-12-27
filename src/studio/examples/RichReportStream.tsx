import { useState } from 'react'
import { Card, Button, StreamText } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
  width: '100%',
  maxWidth: 590,
  margin: 'auto',
} as const
const initial = [
  '### 抽样验收报告',
  '抽检 40 条工单，其中 36 条命中。通过率 $r = \\frac{36}{40} \\times 100\\% = 90\\%$。',
  '| 渠道 | 抽检 | 命中 |\n|:---|---:|---:|\n| 咨询 | 24 | 22 |\n| 售后 | 16 | 14 |',
  '\x60\x60\x60js\nconst pass = 36 / 40\nconst eligible = pass >= 0.9\n\x60\x60\x60',
  '建议复查 4 条未命中的记录。',
]
const alternatives = [
  '### 首轮质检结论',
  '每 10 条有 9 条命中。未命中比例 $1-r = 10\\%$。',
  '| 渠道 | 未命中 |\n|:---|---:|\n| 咨询 | 2 |\n| 售后 | 2 |',
  '\x60\x60\x60js\nconst missing = 40 - 36\n\x60\x60\x60',
  '咨询与售后各有 2 条未命中，建议按渠道分派复查。',
]
export default function RichReportStream() {
  const [content, write] = useState(initial.join('\n\n'))
  const [key, replay] = useState(0)
  const [edited, mark] = useState(0)
  return (
    <Card style={frame}>
      <StreamText
        key={key}
        content={content}
        format="markdown"
        speed={90}
        controls
        onRegenerate={({ start, end, index, text }) => {
          const next = text === initial[index] ? alternatives[index] : initial[index]
          write(content.slice(0, start) + next + content.slice(end))
          mark(index + 1)
        }}
      />
      <small role="status">
        {edited ? '仅替换第 ' + edited + ' 段' : '播放结束后选择段落。示例用本地备选文本替换原文。'}
      </small>
      <Button
        variant="secondary"
        onClick={() => {
          write(initial.join('\n\n'))
          replay(key + 1)
          mark(0)
        }}
      >
        重播报告
      </Button>
    </Card>
  )
}
