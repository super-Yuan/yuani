import { useState, type CSSProperties } from 'react'
import { Statistic } from './Statistic.tsx'
import { scoreBuckets, type ScoreScale } from './feedbackModel.ts'
export type RatingDistributionProps = {
  mode: 'distribution'
  scores: readonly number[]
  scale?: ScoreScale
  selectedScore?: number | null
  onScoreSelect?: (score: number | null) => void
  title?: string
  readOnly?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export function RatingDistribution({
  scores,
  scale = '1-5',
  selectedScore,
  onScoreSelect,
  title = '评分分布',
  readOnly,
  className,
  style,
  'aria-label': aria,
}: RatingDistributionProps) {
  const [choice, select] = useState<number | null>(null)
  const selected = selectedScore === undefined ? choice : selectedScore
  const { buckets, total, average, ignored } = scoreBuckets(scores, scale)
  const max = scale === '0-10' ? 10 : 5
  function choose(score: number) {
    const next = score === selected ? null : score
    if (selectedScore === undefined) select(next)
    onScoreSelect?.(next)
  }
  return (
    <div
      className={['yfb-distribution', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={aria ?? title}
    >
      <div className="yfb-summary">
        {average === null ? (
          <strong>{title}</strong>
        ) : (
          <Statistic title={title} value={average} precision={1} suffix={<small> / {max}</small>} />
        )}
        <span>
          {total ? total + ' 份评分' : '暂无有效评分'}
          {ignored > 0 ? ' · 已忽略 ' + ignored + ' 项' : ''}
        </span>
      </div>
      <div className="yfb-scores">
        {buckets.map(({ score, count }, i) => {
          const ratio = total ? count / total : 0
          const active = selected === score
          const pct =
            (ratio * 100).toLocaleString('zh-CN', {
              maximumFractionDigits: 1,
            }) + '%'
          return (
            <button
              key={score}
              type="button"
              aria-pressed={active}
              aria-label={score + ' 分，' + count + ' 份，占 ' + pct}
              disabled={readOnly || (!count && !active)}
              onClick={() => choose(score)}
            >
              <span>{score} 分</span>
              <span className="yfb-track">
                <span style={{ transform: 'scaleX(' + ratio + ')' }}>
                  <i style={{ animationDelay: i * 32 + 'ms' }} />
                </span>
              </span>
              <b>{count}</b>
              <span>{pct}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
