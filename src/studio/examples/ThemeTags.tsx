import { useState } from 'react'
import { Sparkles, Plus, Check } from 'lucide-react'
import { Button, Card, Flex, Input, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const pool = ['微风', '萤火', '苔藓', '溪流', '薄雾']
export default function ThemeTags() {
  const [words, record] = useState(['远山'])
  return (
    <Card style={stack}>
      <div style={row}>
        <Sparkles aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>灵感词库</strong>
        <Typography variant="caption" tone="muted">
          {words.length} / 6 个词
        </Typography>
      </div>
      <div className="yuani-field">
        <span>灵感词</span>
        <Input
          mode="tags"
          aria-label="灵感词"
          placeholder="输入或粘贴多个词"
          maxLength={10}
          maxCount={6}
          value={words}
          onChange={record}
        />
      </div>
      <Typography variant="caption" tone="muted">
        用逗号、分号或换行批量粘贴，重复的词会合并。
      </Typography>
      <Flex wrap gap={8}>
        {pool.map((word) => {
          const selected = words.includes(word)
          return (
            <Button
              key={word}
              variant="secondary"
              aria-label={(selected ? '移除' : '加入') + word}
              aria-pressed={selected}
              disabled={!selected && words.length === 6}
              onClick={() => record(selected ? words.filter((w) => w !== word) : [...words, word])}
              style={{
                paddingInline: 10,
                borderRadius: 18,
                ...(selected
                  ? {
                      background: 'var(--yuani-primary-soft)',
                      borderColor: 'transparent',
                      color: 'var(--yuani-primary-hover)',
                    }
                  : {}),
              }}
            >
              {selected ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
              {word}
            </Button>
          )
        })}
      </Flex>
      <div
        style={{ ...stack, background: '#f1eee6', color: '#254f45', borderRadius: 12, padding: 18, gap: 12 }}
      >
        <strong style={{ fontSize: 13, letterSpacing: 2 }}>今日书签</strong>
        <Flex
          wrap
          gap="10px 16px"
          animated
          style={{
            fontFamily: 'serif',
            fontSize: 20,
            overflowWrap: 'anywhere',
            lineHeight: 1.45,
            minHeight: 30,
          }}
        >
          {words.length ? (
            words.map((word, i) => (
              <span key={word} style={{ color: ['#254f45', '#9a4e30', '#50658c'][i % 3] }}>
                {word}
              </span>
            ))
          ) : (
            <span>等你写下第一个词</span>
          )}
        </Flex>
        <svg aria-hidden width="100%" viewBox="0 0 320 28">
          <g fill="none" stroke="#75947d">
            {[0, 1, 2, 3].map((n) => (
              <path
                key={n}
                d={
                  'M0 ' +
                  (18 + n * 3) +
                  ' Q67 ' +
                  (-7 + n * 4) +
                  ' 148 ' +
                  (14 + n * 4) +
                  ' T320 ' +
                  (6 + n * 4)
                }
              />
            ))}
          </g>
          <circle cx="271" cy="10" r={4 + words.length} fill="#c4764b" opacity=".92" />
        </svg>
      </div>
    </Card>
  )
}
