import { useState } from 'react'
import { Clapperboard, Moon, Mountain, Waves } from 'lucide-react'
import { Badge, Card, Rating } from '../../lib/Primitives.tsx'

const films = [
  { name: '月光邮局', year: 2024, icon: Moon, colors: '#303966,#8a94dc' },
  { name: '山野来信', year: 2023, icon: Mountain, colors: '#30746f,#8bc5ad' },
  { name: '海的另一面', year: 2025, icon: Waves, colors: '#295290,#72bdea' },
]

export default function MovieRating() {
  const [scores, rate] = useState([4, 5, 0])
  const count = scores.filter(Boolean).length
  const mean = count ? (scores.reduce((a, b) => a + b) / count).toFixed(1) : '—'
  return (
    <Card className="film-ratings">
      <style>{`
    .film-ratings{container-type:inline-size}
    .film-ratings > div{display:flex;align-items:center;gap:8px}
    .film-ratings > div:first-of-type{padding-bottom:8px;flex-wrap:wrap}
    .film-ratings > div:not(:first-of-type){padding-block:12px}
    .film-ratings > div:last-of-type{padding-bottom:0}
    .film-ratings > div:nth-of-type(n+3){border-top:1px solid var(--yuani-border)}
    .film-ratings small{display:block;color:var(--yuani-muted);font-size:12px;margin-top:3px}
    .film-ratings .yuani-rating{margin-left:auto}
    @container (max-width:340px){
      .film-ratings > div:not(:first-of-type){display:grid;grid-template-columns:40px minmax(0,1fr);gap:0 10px}
      .film-ratings .poster{grid-row:1/3}
      .film-ratings small{display:inline;margin-left:8px}
      .film-ratings .yuani-rating{margin-left:-3px}
    }
   `}</style>
      <div>
        <Clapperboard size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>我的片单</strong>
        <Badge tone="primary" role="status">
          {count} 部 · 均分 {mean}
        </Badge>
      </div>
      {films.map(({ name, icon: Icon, colors, year }, i) => (
        <div key={name}>
          <span
            className="poster"
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 38,
              height: 50,
              borderRadius: 7,
              background: 'linear-gradient(155deg,' + colors + ')',
              color: 'white',
            }}
          >
            <Icon size={19} aria-hidden />
          </span>
          <span>
            {name}
            <small>{year}</small>
          </span>
          <Rating
            aria-label={name + '评分'}
            value={scores[i]}
            onChange={(score) => rate(scores.map((v, n) => (n === i ? score : v)))}
          />
        </div>
      ))}
    </Card>
  )
}
