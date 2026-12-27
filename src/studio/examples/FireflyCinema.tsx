import { useState, useRef } from 'react'
import {
  Clapperboard,
  ArrowRight,
  ArrowLeft,
  Music2,
  Download,
  Ellipsis,
  Film,
  Check,
  RotateCcw,
} from 'lucide-react'
import {
  Card,
  Button,
  AudioPlayer,
  VideoPlayer,
  List,
  Tree,
  Table,
  Dropdown,
  RichTextEditor,
  CodeEditor,
  Input,
  Segmented,
  type TreeNode,
  type VirtualTableHandle,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

import { music, moonlight, crossing } from '../../demo/media.ts'

const chapters = ['选片排映', '声音与字幕', '演职员表', '片尾设计', '放映预览']
const original = [moonlight, crossing]
const credits: TreeNode[] = [
  {
    value: 'art',
    label: '美术',
    children: [
      { value: 'yang', label: '小杨' },
      { value: 'tan', label: '阿檀' },
    ],
  },
  { value: 'sound', label: '声音', children: [{ value: 'an', label: '安安' }] },
]
const frames = Array.from({ length: 288 }, (_, i) => ({
  id: i,
  second: i / 24,
  label: String(Math.floor(i / 24)).padStart(2, '0') + ' · ' + String(i % 24).padStart(2, '0'),
}))
const defaults = JSON.stringify({ title: '周五夜场', color: '#2355bd' }, null, 2)
function parseConfig(code: string) {
  try {
    const item = JSON.parse(code)
    if (
      typeof item?.title === 'string' &&
      item.title.trim() &&
      item.title.length <= 18 &&
      typeof item.color === 'string' &&
      /^#[0-9a-f]{6}$/i.test(item.color)
    )
      return { title: item.title.trim(), color: item.color as string }
  } catch {
    return
  }
}
function describe(items: readonly TreeNode[]): string {
  return items
    .map((node) => node.label + (node.children?.length ? ' · ' + describe(node.children) : ''))
    .join('、')
}
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }
const mini = { minHeight: 29, padding: '2px 9px', fontSize: 13 }
export default function FireflyCinema() {
  const [stage, page] = useState(0)
  const [order, sort] = useState(original)
  const [clip, watch] = useState(moonlight)
  const [track, pick] = useState(music[0].title)
  const song = music.find((s) => s.title === track)!
  const [crew, organize] = useState(credits)
  const [message, write] = useState('<p>感谢你和我们一起，<b>看见微小的光。</b></p>')
  const [code, config] = useState(defaults)
  const [at, mark] = useState(48)
  const [line, edit] = useState('每一段旅途，都从一点光开始。')
  const [saved, done] = useState(false)
  const table = useRef<VirtualTableHandle>(null)
  const [closing, showCredits] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const theme = parseConfig(code)
  const captions = line.trim() ? [{ start: at / 24, end: Math.min(12, at / 24 + 3), text: line.trim() }] : []
  function go(n: number) {
    if (n === 4) watch(order[0])
    showCredits(false)
    page(n)
    done(false)
    heading.current?.focus({ preventScroll: true })
  }
  function save() {
    const data = {
      theme,
      films: order.map((f) => f.title),
      intro: song.title,
      captions,
      credits: crew,
      closing: message,
    }
    const a = document.createElement('a')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    a.href = url
    a.download = '萤火放映单.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    done(true)
  }
  return (
    <Card style={stack} className="firefly-cinema">
      <style>{`
 .firefly-cinema .film-step{position:relative}
 .film-marker {display:block;width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 4px #ffdb6d26;background:#ffdf6e}
 .film-strips{display:flex;gap:6px;height:4px}
 .film-strips span{flex:1;border-radius:6px;background:var(--yuani-border);overflow:hidden}
 .film-strips i{display:block;height:100%;background:var(--yuani-primary);transform-origin:left;transform:scaleX(0)}
 .film-strips span[data-active] i{transform:scaleX(1)}
 .firefly-cinema .film-more{display:grid;place-items:center;border-radius:8px;border:1px solid var(--yuani-border);width:32px;height:30px;cursor:pointer;background:var(--yuani-surface)}
 .firefly-cinema .film-more:hover{color:var(--yuani-primary);background:var(--yuani-primary-soft)}
 @media(prefers-reduced-motion:no-preference){
 .firefly-cinema .film-step{animation:yuani-movie-fade .38s cubic-bezier(.2,.8,.2,1)}
 .film-strips i{transition:transform .38s cubic-bezier(.2,.8,.2,1)}
 .film-marker{animation:yuani-glow 1.85s ease-in-out infinite alternate}
 @keyframes yuani-glow{to{box-shadow:0 0 0 6px #ffdb6d35,0 0 12px #ffdc84}}
 @keyframes yuani-movie-fade{from{opacity:0;transform:translateY(9px)}}
 }
 `}</style>
      <header style={{ ...row, gap: 9 }}>
        <Clapperboard size={19} color="var(--yuani-primary)" aria-hidden />
        <h3 ref={heading} tabIndex={-1} style={{ fontSize: 17, margin: 0, outline: 'none' }}>
          萤火放映室
        </h3>
        <span aria-live="polite" style={{ ...muted, marginLeft: 'auto' }}>
          {chapters[stage]}
        </span>
      </header>
      <div className="film-strips" aria-hidden>
        {chapters.map((s, i) => (
          <span key={s} data-active={i <= stage || undefined}>
            <i />
          </span>
        ))}
      </div>
      <div key={stage} style={stack} className="film-step">
        {stage === 0 && (
          <>
            <VideoPlayer {...clip} subtitle="原创动画 · 12 秒" />
            <div style={{ ...stack, gap: 10 }}>
              <span style={muted}>拖动手柄排序，点按或右键打开影片菜单。</span>
              <List
                mode="sortable"
                aria-label="放映顺序"
                items={order}
                onChange={sort}
                rowKey={(f) => f.title}
                renderItem={(film, i) => (
                  <div style={{ ...row, gap: 9, flexWrap: 'nowrap' }}>
                    <strong style={{ ...muted, fontVariantNumeric: 'tabular-nums' }}>0{i + 1}</strong>
                    <span
                      style={{
                        color: clip === film ? 'var(--yuani-primary)' : undefined,
                        fontWeight: 600,
                        marginRight: 'auto',
                      }}
                    >
                      {film.title}
                    </span>
                    <Dropdown
                      mode="context"
                      openOnClick
                      className="film-more"
                      aria-label={film.title + '菜单'}
                      items={[
                        { value: 'watch', label: '预览短片', icon: <Film size={15} /> },
                        {
                          value: 'first',
                          label: '设为开场',
                          disabled: i === 0,
                          icon: <Clapperboard size={15} />,
                        },
                      ]}
                      onSelect={(key) => {
                        watch(film)
                        if (key === 'first') sort([film, ...order.filter((x) => x !== film)])
                      }}
                    >
                      <Ellipsis size={18} aria-hidden />
                    </Dropdown>
                  </div>
                )}
              />
            </div>
          </>
        )}
        {stage === 1 && (
          <>
            <Segmented
              aria-label="开场曲"
              block
              options={music.map((m) => ({ label: m.title.slice(0, 2), value: m.title }))}
              value={track}
              onChange={pick}
            />
            <AudioPlayer {...song} subtitle="入场音乐 · 独立试听" artwork={<Music2 size={23} />} />
            <Input mode="group" before="字幕" aria-label="开场字幕">
              <Input
                aria-label="字幕文案"
                value={line}
                maxLength={32}
                placeholder="输入一行字幕"
                onChange={(e) => edit(e.currentTarget.value)}
              />
            </Input>
            <div style={{ ...row, ...muted }}>
              <span style={{ marginRight: 'auto' }} role="status">
                {line.trim() ? '第 ' + (at + 1) + ' 帧起，最长 3 秒' : '不显示字幕'}
              </span>
              <Button variant="secondary" style={mini} onClick={() => table.current?.scrollToIndex(at)}>
                定位字幕
              </Button>
            </div>
            <Table
              mode="virtual"
              ref={table}
              aria-label="字幕起始帧"
              height={170}
              rowHeight={42}
              rows={frames}
              rowKey={(f) => f.id}
              columns={[
                { key: 'frame', title: '帧号', render: (f) => f.id + 1 },
                {
                  key: 'time',
                  title: '秒 · 帧',
                  render: (f) => (
                    <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>{f.label}</span>
                  ),
                },
                {
                  key: 'select',
                  title: '起点',
                  align: 'right',
                  render: (f) => (
                    <Button
                      aria-label={'从第 ' + (f.id + 1) + ' 帧开始'}
                      aria-pressed={at === f.id}
                      style={mini}
                      variant={at === f.id ? 'primary' : 'secondary'}
                      onClick={() => mark(f.id)}
                    >
                      {at === f.id ? '已选' : '选择'}
                    </Button>
                  ),
                },
              ]}
            />
          </>
        )}
        {stage === 2 && (
          <>
            <div style={{ ...row, borderRadius: 12, padding: 16, background: '#142b52', color: '#fff' }}>
              <span className="film-marker" />
              <strong>幕后名单</strong>
              <span style={{ marginLeft: 'auto', fontSize: 12 }}>片尾鸣谢</span>
            </div>
            <Tree
              mode="draggable"
              items={crew}
              onChange={organize}
              defaultExpanded={['art', 'sound']}
              aria-label="演职员分组"
            />
            <span style={muted}>把成员拖到组名上可调整分工，预览时会保留组内顺序。</span>
          </>
        )}
        {stage === 3 && (
          <>
            <strong>片尾寄语</strong>
            <RichTextEditor
              height={105}
              aria-label="片尾寄语"
              toolbar="compact"
              showViewSwitch={false}
              allowImages={false}
              showCount={false}
              value={message}
              onChange={write}
            />
            <div style={row}>
              <strong style={{ marginRight: 'auto' }}>场次与主题色</strong>
              <Button style={mini} variant="secondary" onClick={() => config(defaults)}>
                <RotateCcw size={14} aria-hidden />
                还原配置
              </Button>
            </div>
            <CodeEditor
              height={122}
              language="json"
              theme="dark"
              aria-label="放映配置"
              value={code}
              onChange={config}
              aria-invalid={!theme}
            />
            {theme ? (
              <span role="status" style={{ ...row, ...muted }}>
                <i style={{ width: 18, height: 18, borderRadius: 6, background: theme.color }} />
                {theme.title}
              </span>
            ) : (
              <span role="alert" style={{ fontSize: 13, color: 'var(--yuani-danger-text)' }}>
                请填写有效 JSON，title 为 1 至 18 字，color 为六位十六进制色值（含 #）。
              </span>
            )}
          </>
        )}
        {stage === 4 && theme && (
          <>
            <div style={{ ...row, borderLeft: '4px solid ' + theme.color, paddingLeft: 11 }}>
              <strong style={{ fontSize: 17, marginRight: 'auto', overflowWrap: 'anywhere' }}>
                {theme.title}
              </strong>
              <span style={muted}>两部短片 · 24 秒</span>
            </div>
            <Segmented
              block
              aria-label="预览影片"
              options={[...order.map((f) => f.title), '片尾']}
              value={closing ? '片尾' : clip.title}
              onChange={(v) => {
                showCredits(v === '片尾')
                if (v !== '片尾') watch(order.find((f) => f.title === v)!)
              }}
            />
            <div className="film-step" style={stack} key={closing ? 'closing' : clip.title}>
              {closing ? (
                <>
                  <div
                    style={{ ...stack, borderRadius: 14, padding: 16, background: '#142b52', color: 'white' }}
                  >
                    <div style={row}>
                      <span className="film-marker" />
                      <strong>片尾鸣谢</strong>
                    </div>
                    {crew.map((team) => (
                      <span style={{ fontSize: 13 }} key={team.value}>
                        {describe([team])}
                      </span>
                    ))}
                  </div>
                  <RichTextEditor
                    height={90}
                    aria-label="寄语预览"
                    toolbar={false}
                    showCount={false}
                    readOnly
                    value={message}
                  />
                  <AudioPlayer {...song} subtitle="入场音乐" />
                </>
              ) : (
                <VideoPlayer {...clip} captions={captions} />
              )}
            </div>
            <small role="status" style={muted}>
              {saved
                ? '放映单已导出，可在本地查看 JSON。'
                : '放映单保存影片顺序、字幕和片尾配置，媒体文件保留原配乐。'}
            </small>
          </>
        )}
      </div>
      <div style={{ ...row, gap: 8 }}>
        {stage > 0 && (
          <Button variant="secondary" onClick={() => go(stage - 1)}>
            <ArrowLeft size={15} aria-hidden />
            上一步
          </Button>
        )}
        {stage === 0 && <span style={muted}>共 2 部 · 24 秒</span>}
        <Button
          style={{ marginLeft: 'auto' }}
          disabled={stage === 3 && !theme}
          onClick={() => (stage === 4 ? save() : go(stage + 1))}
        >
          {['声音与字幕', '演职员表', '片尾设计', '放映预览', '下载放映单'][stage]}
          {stage < 4 ? (
            <ArrowRight size={15} aria-hidden />
          ) : saved ? (
            <Check size={15} aria-hidden />
          ) : (
            <Download size={15} aria-hidden />
          )}
        </Button>
      </div>
    </Card>
  )
}
