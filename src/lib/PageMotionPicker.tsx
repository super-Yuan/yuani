import { useDomainText } from './domainLocale.ts'
import { Checkbox, Select } from './Elements.tsx'
import { pageMotionEffects, pageMotionPresets, type PageMotion, type PageMotionEffect } from './pagePlan.ts'

const labels: Record<PageMotion, [string, string]> = {
  rise: ['轻盈上浮', 'Rise'],
  fade: ['柔和淡入', 'Fade in'],
  slide: ['横向滑入', 'Slide in'],
  scale: ['轻微缩放', 'Scale'],
  pop: ['弹性入场', 'Pop'],
}

const interactions: Record<PageMotionEffect, [string, string]> = {
  path: ['路径动画 · 操作反馈', 'Motion path · confirmations'],
  shared: ['共享元素 · 切换选中行', 'Shared element · row selection'],
  scroll: ['滚动联动 · 浏览进度', 'Scroll · reading progress'],
  spring: ['物理弹簧 · 列表与详情', 'Spring · list and detail'],
  number: ['数字翻牌 · 记录总数', 'Number flip · record count'],
  timeline: ['时间轴 · 标题与工具栏', 'Timeline · title and toolbar'],
}

export function PageMotionPicker({
  value,
  effects = [],
  disabled,
  onChange,
}: {
  value?: PageMotion
  effects?: readonly PageMotionEffect[]
  disabled?: boolean
  onChange: (value: PageMotion | undefined, effects: PageMotionEffect[]) => void
}) {
  const { english } = useDomainText()
  const title = english ? 'Page motion' : '页面动效'
  return (
    <>
      <span>{title}</span>
      <Select
        aria-label={title}
        value={value ?? 'none'}
        disabled={disabled}
        onChange={(e) => onChange(pageMotionPresets.find((key) => key === e.currentTarget.value), [...effects])}
      >
        <option value="none">{english ? 'No entrance preset' : '不使用入场预设'}</option>
        {pageMotionPresets.map((key) => (
          <option key={key} value={key}>
            {labels[key][english ? 1 : 0]}
          </option>
        ))}
      </Select>
      <small>
        {english
          ? 'Applies to list updates, record details and save confirmations.'
          : '应用于列表更新、查看详情和保存反馈。'}
      </small>
      <div
        role="group"
        aria-label={english ? 'Interaction effects' : '交互动效'}
        style={{ display: 'grid', gap: 4, minWidth: 0, fontSize: 'var(--yuani-text-sm)' }}
      >
        {pageMotionEffects.map((name) => (
          <label
            key={name}
            style={{ display: 'flex', alignItems: 'center', gap: 9, minHeight: 34, cursor: disabled ? 'default' : 'pointer' }}
          >
            <Checkbox
              checked={effects.includes(name)}
              disabled={disabled}
              onChange={() => onChange(value, pageMotionEffects.filter((key) =>
                key === name ? !effects.includes(key) : effects.includes(key),
              ))}
            />
            {interactions[name][english ? 1 : 0]}
          </label>
        ))}
      </div>
    </>
  )
}
