import { useState } from 'react'
import { CompareLayout, Button, Badge } from '../../lib/Primitives.tsx'
const steps = ['确认需求', '收集素材', '准备脚本', '走查流程', '邀请评审', '修订文档', '小组试用', '正式上线']
export default function CompareResponses() {
  const [detailed, toggle] = useState(true)
  return (
    <CompareLayout
      title="上线计划对读"
      mainLabel="执行摘要"
      asideLabel="执行细则"
      bodyHeight={228}
      main={
        <>
          {steps.map((s, i) => (
            <div key={s} style={{ paddingBlock: 8 }}>
              <Badge>阶段 {i + 1}</Badge>
              <p>{s}</p>
            </div>
          ))}
        </>
      }
      aside={
        <>
          {steps.map((s, i) => (
            <div key={s} style={{ paddingBlock: 8 }}>
              <strong>
                {i + 1}. {s}
              </strong>
              <p>
                {
                  [
                    '梳理用户与交付范围',
                    '建立授权清单',
                    '记录旁白、镜头和预计时长',
                    '复核页面与事件',
                    '整理评审时间并发送邀请',
                    '逐项记录改动理由',
                    '邀请种子用户并回收问卷',
                    '发布正式版并观察首日反馈',
                  ][i]
                }
              </p>
              {detailed && (
                <small>
                  责任人 · {i % 2 ? '林言' : '周宁'}　预计 {i + 1} 小时
                </small>
              )}
            </div>
          ))}
        </>
      }
      footer={
        <Button variant="secondary" onClick={() => toggle(!detailed)}>
          {detailed ? '隐藏' : '显示'}执行人及工时
        </Button>
      }
    />
  )
}
