import { useState } from 'react'
import { BookOpen, MapPin, RotateCcw } from 'lucide-react'
import { Button, Card, Input, Typography, Flex } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const initial = ['海边', '骑行']
export default function TravelTags() {
  const [tags, edit] = useState(initial)
  const [revision, reset] = useState(0)
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>旅途手帐</strong>
        <Button
          variant="secondary"
          onClick={() => {
            edit(initial)
            reset((n) => n + 1)
          }}
        >
          <RotateCcw size={14} aria-hidden />
          恢复标签
        </Button>
      </div>
      <div style={{ overflow: 'hidden', borderRadius: 12, background: '#fdf4e8', color: '#74452c' }}>
        <svg
          width="100%"
          viewBox="0 0 392 128"
          role="img"
          aria-label="沿海公路与红白灯塔"
          style={{ display: 'block' }}
        >
          <rect width="392" height="128" fill="#b4dbea" />
          <circle cx="109" cy="46" r="27" fill="#fff0b5" />
          <path d="M0 49L68 56L116 73L184 58L306 73V90H0Z" fill="#75a2b2" />
          <path d="M0 71H392V128H0Z" fill="#267f90" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={'M' + ((i * 41) % 118) + ' ' + (80 + i * 6) + 'h' + (14 + i * 3)}
              strokeWidth="2"
              stroke="#f6eec1"
              opacity=".76"
            />
          ))}
          <path d="M121 128Q174 94 222 80T334 68L392 56V128Z" fill="#6a996c" />
          <path d="M158 128Q166 101 287 91T392 67V82Q377 95 288 102Q221 107 211 128Z" fill="#eeca93" />
          <path
            d="M193 128Q220 101 290 97Q361 94 392 76"
            stroke="#fff"
            strokeDasharray="12 6"
            strokeWidth="2"
            fill="none"
          />
          <path d="M267 77L275 25H295L303 77Z" fill="#fff4d2" />
          <path d="M273 39H297L299 53H271ZM269 65H301L303 77H267Z" fill="#ce5337" />
          <path d="M270 29H300V24H296V12H274V24H270Z" fill="#343e57" />
          <path d="M269 14L285 3L301 14Z" fill="#ce5337" />
          <path d="M278 17H292V24H278Z" fill="#ffd477" />
          <path
            d="M44 25Q52 22 60 29Q65 21 73 20M72 36Q78 34 82 39Q87 32 94 32"
            stroke="#265468"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <div style={{ ...stack, padding: 16, gap: 10 }}>
          <div style={row}>
            <MapPin size={15} aria-hidden />
            <strong>沿着公路去看灯塔</strong>
          </div>
          <Flex gap="4px 12px" wrap animated style={{ fontSize: 13, overflowWrap: 'anywhere' }}>
            {tags.length ? tags.map((tag) => <span key={tag}>#{tag}</span>) : <span>留下旅途中的关键词</span>}
          </Flex>
        </div>
      </div>
      <div className="yuani-field">
        <span className="yuani-field-heading">
          旅行标签
          <Typography variant="caption" tone="muted">
            {tags.length} / 5
          </Typography>
        </span>
        <Input
          mode="tags"
          key={revision}
          aria-label="旅行标签"
          value={tags}
          onChange={edit}
          maxCount={5}
          maxLength={8}
        />
      </div>
      <Typography variant="caption" tone="muted">
        输入后按回车添加，空白处按退格删除末项。
      </Typography>
    </Card>
  )
}
