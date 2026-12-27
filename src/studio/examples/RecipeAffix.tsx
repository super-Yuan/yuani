import { useState, useRef } from 'react'
import { ChefHat, ChevronDown, Check, RotateCcw } from 'lucide-react'
import { Affix, Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const steps = [
  ['准备食材', '2 片吐司、1 个鸡蛋、80 毫升牛奶、少许黄油和喜欢的水果。'],
  ['混合蛋液', '把鸡蛋和牛奶放入浅盘，搅打至颜色均匀。'],
  ['浸泡吐司', '把面包放入浅盘，两面分别浸泡约 15 秒，轻轻沥掉多余蛋液。'],
  ['煎出金边', '平底锅里融化黄油，用中小火将吐司两面煎至金黄，蛋液完全凝固。'],
  ['搭配水果', '摆上蓝莓和切好的橙子，趁热享用。'],
]
export default function RecipeAffix() {
  const panel = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const [step, advance] = useState(0)
  const [stuck, stick] = useState(false)
  const ready = step === steps.length
  function jump(index: number) {
    const node = panel.current!
    const start = intro.current!.offsetHeight
    const before = Array.from(node.querySelectorAll('li'))
      .slice(0, index)
      .reduce((sum, item) => sum + item.offsetHeight, 0)
    node.scrollTo({
      top: index < 0 ? 0 : start + before,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <ChefHat size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>烘焙手册</strong>
        <Button variant="secondary" onClick={() => jump(stuck ? -1 : step)}>
          {stuck ? '回到封面' : '跳到步骤'}
          <ChevronDown style={{ transform: stuck ? 'rotate(180deg)' : undefined }} size={15} aria-hidden />
        </Button>
      </div>
      <div
        ref={panel}
        tabIndex={0}
        role="region"
        aria-label="烘焙步骤"
        style={{
          maxHeight: 336,
          overflow: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--yuani-border) transparent',
          borderRadius: 12,
          outlineColor: 'var(--yuani-primary)',
        }}
      >
        <div
          ref={intro}
          style={{
            ...row,
            position: 'relative',
            overflow: 'hidden',
            minHeight: 84,
            background: '#ffe7be',
            borderRadius: 12,
            paddingInline: 16,
            color: '#693716',
          }}
        >
          <div style={{ ...stack, gap: 4, zIndex: 1 }}>
            <strong style={{ fontSize: 17 }}>法式吐司</strong>
            <span style={{ fontSize: 13 }}>15 分钟 · 2 人份</span>
          </div>
          <svg
            viewBox="0 0 172 100"
            aria-hidden
            preserveAspectRatio="xMaxYMid meet"
            style={{ position: 'absolute', height: '100%', right: 0, width: '48%' }}
          >
            <circle cx="95" cy="51" r="62" fill="#e5ae73" />
            <circle cx="93" cy="47" r="61" fill="#fffcf2" />
            <circle cx="93" cy="47" r="49" fill="#ffeecf" />
            {[-1, 1].map((dir) => (
              <g key={dir} transform={'translate(' + (93 + dir * 17) + ' 51) rotate(' + dir * 20 + ')'}>
                <path
                  d="M-25 -13Q-35 -35 0 -35Q35 -35 25 -13V24Q25 28 21 28H-21Q-25 28 -25 24Z"
                  stroke="#c36d2e"
                  strokeWidth="5"
                  fill="#f3ad50"
                />
                <path
                  d="M-17 -16Q-24 -27 -4 -27M-14 13L-1 8"
                  fill="none"
                  stroke="#ffda80"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <rect fill="#ffe69a" x="101" y="25" rx="4" width="23" height="21" transform="rotate(22 112 35)" />
            <path d="M27 28q-2 21 24 20Q49 29 27 28" fill="#539477" />
            <g fill="#3b4e82">
              <circle cx="38" cy="54" r="8" />
              <circle cx="54" cy="48" r="7" />
              <circle cx="51" cy="65" r="8" />
            </g>
          </svg>
        </div>
        <Affix onChange={stick} style={{ ...stack, padding: '12px 6px', gap: 10 }}>
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <Badge tone={ready ? 'success' : 'primary'} role="status">
              {ready ? '早餐完成' : '第 ' + (step + 1) + ' 步 / ' + steps.length}
            </Badge>
            <Button
              variant={ready ? 'secondary' : 'primary'}
              onClick={() => {
                const next = ready ? 0 : step + 1
                advance(next)
                jump(ready ? -1 : next)
              }}
            >
              {ready ? (
                <>
                  <RotateCcw size={15} aria-hidden />
                  重新开始
                </>
              ) : step === steps.length - 1 ? (
                '完成'
              ) : (
                '下一步'
              )}
            </Button>
          </div>
          <Progress
            value={step}
            max={steps.length}
            showLabel={false}
            aria-label="制作进度"
            tone={ready ? 'success' : 'primary'}
          />
        </Affix>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {steps.map(([name, detail], i) => (
            <li
              key={name}
              aria-current={i === step ? 'step' : undefined}
              style={{ ...stack, gap: 6, padding: '14px 8px', borderBottom: '1px solid var(--yuani-border)' }}
            >
              <strong style={{ ...row, color: i === step ? 'var(--yuani-primary)' : undefined }}>
                {i < step ? (
                  <Check aria-label="已完成" color="var(--yuani-success-text)" size={16} />
                ) : (
                  '0' + (i + 1)
                )}{' '}
                {name}
              </strong>
              <span style={{ ...muted, lineHeight: 1.7 }}>{detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <span style={muted}>{stuck ? '步骤栏已固定，可继续翻阅食谱。' : '向下滚动，制作进度会留在上方。'}</span>
    </Card>
  )
}
