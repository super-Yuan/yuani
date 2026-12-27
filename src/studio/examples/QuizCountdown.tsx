import { useState } from 'react'
import { Lightbulb, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Countdown } from '../../lib/Primitives.tsx'

const questions = [
  { a: '红光', b: '绿光', first: '#f00', second: '#0f0', answer: '黄色' },
  { a: '绿光', b: '蓝光', first: '#0f0', second: '#00f', answer: '青色' },
  { a: '红光', b: '蓝光', first: '#f00', second: '#00f', answer: '品红色' },
]
const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const
export default function QuizCountdown() {
  const [round, next] = useState(0)
  const [started, set] = useState(false)
  const [reply, pick] = useState('')
  const [left, tick] = useState(12)
  const current = questions[round % questions.length]
  const done = !!reply
  const pass = current.answer === reply
  function reset() {
    set(false)
    pick('')
    next((n) => n + 1)
    tick(12)
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .quiz-beam{transition:cx .62s var(--yuani-ease-out)}
    .quiz-answer{animation:quiz-solve .42s var(--yuani-ease-out)}
    @keyframes quiz-solve{from{opacity:.25;translate:0 6px}}
   }`}</style>
      <div style={row}>
        <Lightbulb aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>限时答题</strong>
        <Countdown
          key={round}
          duration={12}
          running={started && !done}
          onTick={tick}
          onFinish={() => pick('超时')}
          aria-label="答题剩余时间"
          style={{ fontSize: 18, color: left <= 3 ? 'var(--yuani-danger-text)' : 'var(--yuani-text)' }}
        />
      </div>
      <div style={{ borderRadius: 12, background: '#141a30', paddingBlock: 12 }}>
        <svg
          width="100%"
          height={92}
          viewBox="0 0 220 92"
          aria-hidden
          style={{ display: 'block', isolation: 'isolate' }}
        >
          <circle className="quiz-beam" cx={done ? 88 : 54} cy={46} r={41} fill={current.first} />
          <circle
            className="quiz-beam"
            cx={done ? 132 : 166}
            cy={46}
            r={41}
            fill={current.second}
            style={{ mixBlendMode: 'screen' }}
          />
          {!done && <path d="M103 46h14m-7-7v14" stroke="#fff" strokeWidth={2} strokeLinecap="round" />}
        </svg>
      </div>
      {!started ? (
        <>
          <span>光的三原色 · 12 秒内选出叠加后的颜色。</span>
          <Button onClick={() => set(true)}>开始答题</Button>
        </>
      ) : (
        <>
          <strong>
            等强度的{current.a}与{current.b}相加，会看到什么颜色？
          </strong>
          {done ? (
            <>
              <div
                className="quiz-answer"
                role="status"
                style={{ display: 'grid', gap: 8, justifyItems: 'start', fontSize: 13 }}
              >
                <Badge tone={pass ? 'success' : 'warning'}>
                  {pass ? '回答正确' : reply === '超时' ? '时间到了' : '回答错误'}
                </Badge>
                <span>
                  {reply !== '超时' && !pass ? '你选了' + reply + '。' : ''}按 RGB 加色原理，交叠区域呈
                  {current.answer}。
                </span>
              </div>
              <Button variant="secondary" onClick={reset}>
                <RotateCcw size={15} aria-hidden />
                再试一次
              </Button>
            </>
          ) : (
            <div style={row}>
              {['黄色', '青色', '品红色'].map((color) => (
                <Button
                  key={color}
                  style={{ flex: '1 0 auto', paddingInline: 8 }}
                  variant="secondary"
                  onClick={() => pick(color)}
                >
                  {color}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  )
}
