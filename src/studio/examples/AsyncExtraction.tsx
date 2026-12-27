import { useState } from 'react'
import { Extraction, Checkbox } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 520,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const note = {
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.65,
  color: 'var(--yuani-muted)',
  overflowWrap: 'anywhere',
} as const
const fields = [
  { key: 'item', label: '采购品名', required: true },
  { key: 'quantity', label: '数量', required: true },
  { key: 'unit', label: '单价（元）', required: true },
]
export default function AsyncExtraction() {
  const [fail, simulate] = useState(false)
  const [result, save] = useState('')
  return (
    <div style={frame}>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Checkbox checked={fail} onChange={(e) => simulate(e.currentTarget.checked)} />
        下一次模拟失败
      </label>
      <Extraction
        aria-label="采购单解析"
        text="会议桌灯 × 12，每件 58 元。"
        fields={fields}
        confirmLabel="核对采购单"
        onExtract={async (text, _, signal) => {
          // 实际项目可在这里请求业务后端，并把 signal 传给 fetch。
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(resolve, 1200)
            signal.addEventListener(
              'abort',
              () => {
                window.clearTimeout(timer)
                reject(new Error('已取消'))
              },
              { once: true },
            )
          })
          if (signal.aborted) throw new Error('已取消')
          if (fail) {
            simulate(false)
            throw new Error('示例服务不可用')
          }
          const match = text.match(/(.+?)\s*×\s*(\d+)，每件\s*(\d+)/)
          if (!match) throw new Error('无法识别明细')
          return { item: match[1], quantity: match[2], unit: match[3] }
        }}
        onConfirm={(v) => {
          const amount = Number(v.quantity) * Number(v.unit)
          if (
            !Number.isFinite(amount) ||
            !Number.isInteger(Number(v.quantity)) ||
            Number(v.quantity) <= 0 ||
            amount <= 0
          ) {
            save('请核对数量和单价，数量应为正整数，单价应大于零。')
            return false
          }
          save(v.item + ' · 核对金额 ¥' + amount.toFixed(2))
        }}
      />
      <div role="status" style={note}>
        {result || '使用本地模拟服务，可在解析期间停止，或勾选失败测试后重试。'}
      </div>
    </div>
  )
}
