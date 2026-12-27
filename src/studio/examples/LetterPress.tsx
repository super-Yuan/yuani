import { useState } from 'react'
import { Mail, RotateCcw } from 'lucide-react'
import { RichTextEditor, Card, Segmented, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const original =
  '<p>小满，展信好。</p><p>风把院里第一朵山茶吹落了。我把它夹在书里，等你回来一起翻开。</p><p><i>阿禾 · 三月</i></p>'
const palettes = [
  { name: '花朝', sheet: '#fff6ec', rule: '#eed6bc', ink: '#944230', bloom: '#cb604a' },
  { name: '松间', sheet: '#eef8ed', rule: '#c5dfc8', ink: '#205c4b', bloom: '#21856f' },
  { name: '暮色', sheet: '#f2eefb', rule: '#ded2f0', ink: '#5b428a', bloom: '#7752ae' },
]
export default function LetterPress() {
  const [paper, change] = useState('花朝')
  const [version, reset] = useState(0)
  const { sheet, rule, ink, bloom } = palettes.find((p) => p.name === paper)!
  return (
    <Card style={stack} className="mail-studio">
      <style>{`
 .mail-studio .letter-paper .yuani-rich{--yuani-editor-ink:var(--letter-ink);--yuani-editor-muted:var(--letter-ink);--yuani-editor-hint:var(--letter-paper);--yuani-editor-paper:var(--letter-paper)}
 .mail-studio .yuani-rich:not(:focus-within){border-color:transparent}
 .mail-studio .yuani-rich-paper{font-family:serif;font-size:16px;padding:14px 6px}
 .mail-studio .yuani-rich-paper p{margin-bottom:0}
 @media(prefers-reduced-motion:no-preference){
 .mail-studio .letter-paper{transition:background-color .42s var(--yuani-ease-out)}
 .mail-studio .letter-stamp{animation:mail-stamp .42s cubic-bezier(.14,.85,.26,1.2);transform:rotate(6deg)}
 @keyframes mail-stamp{from{opacity:.25;transform:scale(1.25) rotate(-9deg)}}
 }`}</style>
      <div style={row}>
        <Mail size={18} aria-hidden color={ink} />
        <strong>慢邮信笺</strong>
        <span style={{ ...muted, marginLeft: 'auto' }}>选择信纸</span>
      </div>
      <Segmented
        block
        aria-label="信纸颜色"
        options={palettes.map((p) => p.name)}
        value={paper}
        onChange={change}
      />
      <div
        className="letter-paper"
        style={{
          ...{ '--letter-ink': ink, '--letter-paper': sheet },
          borderRadius: 12,
          backgroundColor: sheet,
          padding: '12px 14px',
          border: '1px solid ' + rule,
        }}
      >
        <div style={{ ...row, justifyContent: 'space-between', color: ink }}>
          <span style={{ fontFamily: 'serif', fontSize: 16, letterSpacing: 2 }}>寄往春天</span>
          <svg key={paper} className="letter-stamp" aria-hidden width="50" height="56" viewBox="0 0 50 56">
            <rect width="48" height="54" x="1" y="1" rx="3" fill="white" stroke={ink} strokeDasharray="2 2" />
            <rect x="5" y="5" width="40" height="46" fill={sheet} />
            <path
              d="M24 27v19m0-4q-9 0-12-9q12 0 12 9m0 3q2-10 13-11q-3 11-13 11"
              fill="#34745d"
              stroke="#34745d"
              strokeWidth="1.4"
            />
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cx="24"
                cy="16"
                rx="3.3"
                ry="6.5"
                fill={bloom}
                transform={'rotate(' + 45 * i + ' 24 22)'}
              />
            ))}
            <circle cx="24" cy="22" r="4" fill="#f9ca68" />
          </svg>
        </div>
        <RichTextEditor
          key={version}
          aria-label="书信正文"
          height={200}
          toolbar="compact"
          showViewSwitch={false}
          allowImages={false}
          showCount={false}
          defaultValue={original}
          placeholder="从称呼开始写吧"
        />
      </div>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>切换信纸会保留文字。</span>
        <Button style={{ marginLeft: 'auto' }} variant="secondary" onClick={() => reset(version + 1)}>
          <RotateCcw size={15} aria-hidden />
          重写信笺
        </Button>
      </div>
    </Card>
  )
}
