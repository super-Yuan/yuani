import { useId, useRef, useState } from 'react'
import { Check, CircleHelp, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Radio } from '../../lib/Primitives.tsx'

const options = ['复选框', '单选框', '开关']

export default function QuizRadio() {
  const group = useId()
  const first = useRef<HTMLInputElement>(null)
  const [answer, choose] = useState('')
  const [submitted, submit] = useState(false)
  const correct = answer === '单选框'

  return (
    <Card className="quiz-example">
      <style>{`
        .quiz-example > div:first-of-type, .quiz-example label {
          display: flex; align-items: center; gap: 10px;
        }
        .quiz-example label {
          cursor: pointer; min-height: 40px; margin-inline: -8px;
          padding-inline: 8px; border-radius: var(--yuani-radius-md);
        }
        .quiz-example label:has(:enabled:not(:checked)):hover { background: var(--yuani-canvas); }
        .quiz-example label:has(:checked) { color: var(--yuani-primary); background: var(--yuani-primary-soft); }
        .quiz-example label:has(:disabled) { cursor: default; }
        .quiz-example p { margin: 12px 0; line-height: 1.7; }
        .quiz-example [role=status] { font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        @media (prefers-reduced-motion: no-preference) {
          .quiz-example label { transition: background-color var(--yuani-duration-base), color var(--yuani-duration-base); }
          .quiz-example [role=status] p { animation: quiz-answer var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes quiz-answer { from { opacity: 0; translate: 0 4px; } }
        }
      `}</style>
      <div>
        <CircleHelp size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>组件小测</strong>
        <Badge tone="primary" style={{ marginLeft: 'auto' }}>
          单选题
        </Badge>
      </div>
      <p id={group}>三个选项互斥、全部可见时，适合用哪个控件？</p>
      <div role="radiogroup" aria-labelledby={group}>
        {options.map((item, i) => (
          <label key={item}>
            <Radio
              ref={i === 0 ? first : undefined}
              name={group}
              value={item}
              checked={item === answer}
              disabled={submitted}
              onChange={() => choose(item)}
            />
            {item}
          </label>
        ))}
      </div>
      <div role="status">
        {submitted && (
          <p>
            <Badge tone={correct ? 'success' : 'warning'}>{correct ? '回答正确' : '再想一想'}</Badge>{' '}
            同名单选框只保留一项选择，勾选新项会自动取消原选择。
          </p>
        )}
      </div>
      <Button
        style={{ width: '100%', marginTop: 12 }}
        disabled={!answer}
        variant={submitted ? 'secondary' : 'primary'}
        onClick={() => {
          if (!submitted) return submit(true)
          submit(false)
          choose('')
          requestAnimationFrame(() => first.current?.focus())
        }}
      >
        {submitted ? (
          <>
            <RotateCcw size={15} />
            重新答题
          </>
        ) : (
          <>
            <Check size={15} />
            提交答案
          </>
        )}
      </Button>
    </Card>
  )
}
