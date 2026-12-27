import { useState } from 'react'
import { CheckCheck, LockKeyhole } from 'lucide-react'
import { Badge, Card, Checkbox } from '../../lib/Primitives.tsx'

const steps = ['补全个人资料', '加入项目频道', '阅读团队协作手册']

export default function LaunchChecklist() {
  const [done, setDone] = useState([true, false, false])
  const [confirmed, setConfirmed] = useState(false)
  const ready = done.every(Boolean)
  const progress = done.filter(Boolean).length + Number(confirmed)
  const total = steps.length + 1

  return (
    <Card className="yuani-onboarding" role="group" aria-label="入职清单" style={{ width: '100%' }}>
      <style>{`
        .yuani-onboarding > div:first-of-type, .yuani-onboarding label {
          display: flex; align-items: center; gap: var(--yuani-space-3);
        }
        .yuani-onboarding > div:first-of-type { justify-content: space-between; }
        .yuani-onboarding strong { font-size: var(--yuani-text-lg); }
        .yuani-onboarding [role=progressbar] {
          height: 6px; margin: var(--yuani-space-4) 0; border-radius: 6px;
          overflow: hidden; background: var(--yuani-border);
        }
        .yuani-onboarding [role=progressbar] > div { height: 100%; transform-origin: left; }
        .yuani-onboarding label { min-height: 44px; cursor: pointer; }
        .yuani-onboarding label > span { position: relative; }
        .yuani-onboarding label > span::after {
          content: ''; position: absolute; inset: 50% 0 auto;
          height: 1px; background: currentColor; transform-origin: left; transform: scaleX(0);
        }
        .yuani-onboarding :checked + span { color: var(--yuani-muted); }
        .yuani-onboarding :checked + span::after { transform: scaleX(1); }
        .yuani-onboarding label:last-child {
          border-top: 1px solid var(--yuani-border); padding-top: var(--yuani-space-2);
          margin-top: var(--yuani-space-2); flex-wrap: wrap; row-gap: var(--yuani-space-1);
        }
        .yuani-onboarding label:has(:disabled) { color: var(--yuani-muted); cursor: not-allowed; }
        .yuani-onboarding small { margin-left: auto; font-size: var(--yuani-text-xs); }
        .yuani-onboarding small svg { vertical-align: -2px; margin-right: var(--yuani-space-1); }
        @media (prefers-reduced-motion: no-preference) {
          .yuani-onboarding [role=progressbar] > div, .yuani-onboarding label > span::after {
            transition: transform var(--yuani-duration-slow) var(--yuani-ease-out),
                        background-color var(--yuani-duration-base);
          }
        }
      `}</style>
      <div>
        <strong>入职清单</strong>
        <Badge role="status" tone={confirmed ? 'success' : 'primary'}>
          {confirmed ? (
            <>
              <CheckCheck aria-hidden size={14} /> 已完成
            </>
          ) : (
            `已完成 ${progress} / ${total}`
          )}
        </Badge>
      </div>
      <div
        role="progressbar"
        aria-label="入职进度"
        aria-valuemin={0}
        aria-valuenow={progress}
        aria-valuemax={total}
      >
        <div
          style={{
            transform: `scaleX(${progress / total})`,
            backgroundColor: confirmed ? 'var(--yuani-success)' : 'var(--yuani-primary)',
          }}
        />
      </div>
      {steps.map((step, index) => (
        <label key={step}>
          <Checkbox
            checked={done[index]}
            onChange={(e) => {
              setDone(done.map((value, i) => (i === index ? e.target.checked : value)))
              setConfirmed(false)
            }}
          />
          <span>{step}</span>
        </label>
      ))}
      <label>
        <Checkbox disabled={!ready} checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        确认准备就绪
        {!ready && (
          <small>
            <LockKeyhole aria-hidden size={13} />
            完成前三项后解锁
          </small>
        )}
      </label>
    </Card>
  )
}
