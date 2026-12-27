import { useState } from 'react'
import { Card, Badge, AiCommand } from '../../lib/Primitives.tsx'
const counts = [12, 14, 9, 18, 15, 11, 17]
export default function AiCommandSearch() {
  const [result, save] = useState('试试搜索「趋势」或「sum」。')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>分析指令</strong>
        <Badge tone="primary">键盘导航</Badge>
      </div>
      <AiCommand
        context="本周新增用户"
        items={[
          {
            id: 'sum',
            label: '汇总人数',
            keywords: 'sum total',
            description: '统计本周新增用户总量',
            icon: 'chart',
            group: '计算',
          },
          {
            id: 'trend',
            label: '分析趋势',
            keywords: 'trend',
            description: '比较首日与末日',
            icon: 'sparkles',
            group: '分析',
          },
          {
            id: 'max',
            label: '查找峰值',
            keywords: 'max',
            description: '定位新增最多的一天',
            icon: 'search',
            group: '分析',
          },
        ]}
        onExecute={(id) =>
          save(
            id === 'sum'
              ? '本周新增 ' + counts.reduce((sum, n) => sum + n, 0) + ' 人'
              : id === 'max'
                ? '峰值 · 周' +
                  '一二三四五六日'[counts.indexOf(Math.max(...counts))] +
                  '新增 ' +
                  Math.max(...counts) +
                  ' 人'
                : '末日比首日多 ' + (counts[6] - counts[0]) + ' 人',
          )
        }
      />
      <span role="status">{result}</span>
    </Card>
  )
}
