import { useState } from 'react'
import { MountainSnow, Eye, PenLine } from 'lucide-react'
import { RichTextEditor, Card, Badge, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const start =
  '<h2>云海之上</h2><p><em>六月十二日 · 北岭步道</em></p>' +
  '<p>穿过最后一片<strong>冷杉林</strong>，雪线就在眼前。山谷里的云层像潮水一样慢慢退去。</p>' +
  '<blockquote>走到山口的时候，整条山脊刚好被晨光照亮。</blockquote>' +
  '<h3>沿途的停留</h3>' +
  '<ol><li>在木桥边装满水，抬头看一眼雪线。</li><li>过了冷杉林，在<mark>北侧观景台</mark>等日出。</li></ol>' +
  '<hr><p>下次还想再带一卷胶片。山口风大，记得带上手套。</p>'
function Mountains() {
  return (
    <svg width="100%" viewBox="0 0 400 106" aria-hidden style={{ display: 'block', borderRadius: 11 }}>
      <path fill="#f6d9b0" d="M0 0H400V106H0Z" />
      <circle cx="298" cy="37" r="28" fill="#fff7dc" />
      <path
        d="M35 20h66M68 14h25m234 9h50m-36-5h17"
        stroke="#fff8e2"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <path fill="#cb936c" d="M0 56L77 23 116 41 179 6 244 51 269 42 347 64 400 35V106H0Z" />
      <path fill="#f6e7cb" d="M132 32L179 6 230 41 198 28 204 40 178 24 163 32 171 20Z" />
      <path fill="#775e5a" d="M82 62L179 6 142 52 156 47 108 82Z" />
      <path fill="#467474" d="M0 31Q93 43 160 78Q208 48 256 65Q338 60 400 30V106H0Z" />
      <path fill="#b4cec1" d="M92 89Q168 61 337 67Q155 74 161 82L208 87 260 106H107Z" />
      <path fill="#1f4a4c" d="M0 56Q140 82 174 92T400 55V106H0Z" />
      {Array.from({ length: 28 }, (_, i) => (
        <path
          key={i}
          fill="#1f4a4c"
          transform={
            'translate(' +
            15 * i +
            ' ' +
            (101 - Math.abs(i - 13) * 2.7) +
            ') scale(' +
            (0.25 + ((i * i) % 17) / 22) +
            ')'
          }
          d="M-10 4L-6-8H-8L-3-15H-6L0-28L6-15H3L8-8H6L10 4Z"
        />
      ))}
      <path d="M235 18l10 4 6-7m13 13 6 2 5-5" stroke="#52392d" strokeWidth="2" fill="none" />
    </svg>
  )
}
export default function TravelJournal() {
  const [html, write] = useState(start)
  const [preview, show] = useState(false)
  return (
    <Card style={stack} className="ridge-journal">
      <style>{`
 .ridge-journal .yuani-rich:has([aria-readonly=true]){--yuani-editor-muted:#536b60;background:#f9f5ec;color:#283f41;font-family:serif;font-size:16px}
 .ridge-journal .yuani-rich:not(:focus-within):has([aria-readonly=true]){border-color:transparent}
 @media(prefers-reduced-motion:no-preference){
 .ridge-journal .journal-page[data-reading]{animation:journal-sheet .36s var(--yuani-ease-out)}
 @keyframes journal-sheet{from{opacity:.1;transform:translateY(7px) rotate(-.45deg)}}
 }`}</style>
      <div style={row}>
        <MountainSnow size={19} aria-hidden color="#246a61" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>山间日记</strong>
        <Badge tone={preview ? 'success' : 'neutral'}>{preview ? '阅读模式' : '草稿'}</Badge>
      </div>
      <Mountains />
      <div className="journal-page" data-reading={preview || undefined}>
        <RichTextEditor
          aria-label="日记正文"
          placeholder="记录沿途的风景"
          height={preview ? 380 : 320}
          showViewSwitch={!preview}
          showCount={!preview}
          value={html}
          onChange={write}
          readOnly={preview}
        />
      </div>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>
          {preview ? '第 06 页 · 雪山篇' : '可在源码中修改标题，或粘贴截图后预览。'}
        </span>
        <Button
          style={{ marginLeft: 'auto' }}
          variant={preview ? 'secondary' : 'primary'}
          onClick={() => show(!preview)}
          disabled={!preview && !html}
        >
          {preview ? <PenLine size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
          {preview ? '继续编辑' : '阅读模式'}
        </Button>
      </div>
    </Card>
  )
}
