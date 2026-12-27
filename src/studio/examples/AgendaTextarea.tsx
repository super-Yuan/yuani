import { useState } from 'react'
import { CalendarDays, Plus, ListChecks, Pencil } from 'lucide-react'
import { Badge, Button, Card, Segmented, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const more = ['确认场地和设备', '整理落地分工', '预留下次讨论时间']
function time(minutes: number) {
  return String(10 + Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
}
export default function AgendaTextarea() {
  const [plan, edit] = useState('回顾本周进度\n评审夏季画册\n确认下一步')
  const [duration, set] = useState('10')
  const [preview, generate] = useState(false)
  const rows = plan
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
  const next = more.find((label) => !rows.includes(label))
  const addition = plan.trimEnd() + (plan.trim() ? '\n' : '') + (next ?? '')
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.agenda-line{animation:agenda-line-in .38s var(--yuani-ease-out) backwards}
 @keyframes agenda-line-in{from{translate:0 6px;opacity:.3}}}`}</style>
      <div style={row}>
        <CalendarDays size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>创意晨会</strong>
        <Badge tone="primary" role="status">
          {rows.length} 项 · {rows.length * Number(duration)} 分钟
        </Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>每项时长</span>
        <Segmented
          aria-label="每项时长"
          options={['5', '10', '15'].map((value) => ({ label: value + ' 分', value }))}
          value={duration}
          onChange={set}
        />
      </div>
      {preview ? (
        <div style={{ ...stack, gap: 8, maxHeight: 300, overflowY: 'auto' }}>
          {rows.map((label, i) => (
            <div
              key={i}
              style={{
                ...row,
                flexWrap: 'nowrap',
                padding: 12,
                borderRadius: 10,
                background: 'var(--yuani-canvas)',
                animationDelay: Math.min(i, 5) * 45 + 'ms',
              }}
              className="agenda-line"
            >
              <span
                style={{ color: 'var(--yuani-primary)', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}
              >
                {time(i * Number(duration))}
              </span>
              <span style={{ overflowWrap: 'anywhere', minWidth: 0 }}>{label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="yuani-field">
          <div className="yuani-field-heading">
            会议议题<span style={muted}>每行一项</span>
          </div>
          <Input
            mode="textarea"
            aria-label="会议议题"
            autoSize
            maxRows={6}
            maxLength={180}
            value={plan}
            onChange={edit}
            placeholder="输入讨论主题"
          />
          <span
            role="status"
            style={{ ...muted, color: rows.length > 12 ? 'var(--yuani-danger-text)' : muted.color }}
          >
            {rows.length > 12
              ? '最多可安排 12 项议题。'
              : rows.length
                ? '10:00 开始，预计 ' + time(rows.length * Number(duration)) + ' 结束。'
                : '请至少输入一个议题。'}
          </span>
        </div>
      )}
      <div style={row}>
        {!preview && (
          <Button
            variant="secondary"
            disabled={!next || addition.length > 180 || rows.length >= 12}
            onClick={() => edit(addition)}
          >
            <Plus size={14} aria-hidden />
            添加议题
          </Button>
        )}
        <Button
          style={{ flex: '1 0 auto' }}
          disabled={!rows.length || rows.length > 12}
          onClick={() => generate(!preview)}
        >
          {preview ? (
            <>
              <Pencil size={14} aria-hidden />
              编辑议题
            </>
          ) : (
            <>
              <ListChecks size={15} aria-hidden />
              生成议程
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
