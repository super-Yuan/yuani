import { useState } from 'react'
import { Shapes } from 'lucide-react'
import {
  Card,
  Button,
  Icon,
  iconNames,
  type IconName,
  Input,
  Scrollbar,
  Typography,
  Tooltip,
  Segmented,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const labels: Record<IconName, string> = {
  'arrow-down': '向下',
  'arrow-left': '向左',
  'arrow-right': '向右',
  'arrow-up': '向上',
  bell: '通知',
  bookmark: '书签',
  'calendar-days': '日历',
  camera: '相机',
  check: '对勾',
  'circle-alert': '警告',
  'circle-check': '成功',
  'circle-help': '帮助',
  clock: '时钟',
  cloud: '云',
  'cloud-rain': '雨',
  'cloud-sun': '多云',
  compass: '指南针',
  copy: '复制',
  download: '下载',
  'external-link': '外链',
  eye: '预览',
  'file-text': '文件',
  folder: '文件夹',
  heart: '喜欢',
  house: '首页',
  image: '图片',
  info: '信息',
  leaf: '树叶',
  link: '链接',
  'loader-circle': '加载',
  mail: '邮件',
  'map-pin': '地点',
  menu: '菜单',
  minus: '减号',
  moon: '月亮',
  mountain: '山峰',
  music: '音乐',
  pause: '暂停',
  pencil: '编辑',
  play: '播放',
  plus: '加号',
  'refresh-cw': '刷新',
  search: '搜索',
  send: '发送',
  settings: '设置',
  'share-2': '分享',
  sparkles: '灵感',
  star: '星星',
  sun: '太阳',
  'train-front': '列车',
  'trash-2': '删除',
  upload: '上传',
  user: '用户',
  users: '团队',
  'volume-2': '音量',
  x: '关闭',
}
export default function FindIcon() {
  const [name, pick] = useState<IconName>('compass'),
    [query, setQuery] = useState(''),
    [size, resize] = useState('32')
  const result = iconNames.filter((key) => (key + labels[key]).includes(query.trim().toLowerCase()))
  return (
    <Card style={stack}>
      <div style={row}>
        <Shapes size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>图标检索</strong>
        <Typography variant="caption" tone="muted" role="status">
          {result.length} / {iconNames.length} 枚
        </Typography>
      </div>
      <div style={{ ...row, padding: 12, background: 'var(--yuani-primary-soft)', borderRadius: 12 }}>
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 56,
            height: 56,
            color: 'var(--yuani-primary)',
            background: 'var(--yuani-surface)',
            borderRadius: 12,
          }}
        >
          <Icon name={name} size={+size} label={labels[name]} />
        </div>
        <div style={{ display: 'grid', gap: 5, flex: '1 1 116px' }}>
          <strong>{labels[name]}</strong>
          <code style={{ fontSize: 12, overflowWrap: 'anywhere' }}>
            {'<Icon name="' + name + '" size={' + size + '} />'}
          </code>
        </div>
      </div>
      <Segmented
        aria-label="图标尺寸"
        block
        options={['24', '32', '40'].map((value) => ({ value, label: value + ' px' }))}
        value={size}
        onChange={resize}
      />
      <div style={{ display: 'flex', gap: 10 }}>
        <Input
          aria-label="查找图标"
          placeholder="试试「相机」或 star"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        <Button disabled={!query} style={{ flex: 'none' }} variant="secondary" onClick={() => setQuery('')}>
          清空
        </Button>
      </div>
      <Scrollbar height={164} aria-label="图标库">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(42px,1fr))',
            gap: 10,
            padding: 4,
          }}
        >
          {result.map((item) => (
            <Tooltip key={item} content={labels[item]}>
              <Button
                style={{
                  width: '100%',
                  height: 42,
                  padding: 0,
                  borderColor: name === item ? 'transparent' : 'var(--yuani-border)',
                }}
                aria-label={'选择' + labels[item]}
                aria-pressed={name === item}
                variant={name === item ? 'primary' : 'secondary'}
                onClick={() => pick(item)}
              >
                <Icon name={item} />
              </Button>
            </Tooltip>
          ))}
        </div>
        {!result.length && (
          <Typography tone="muted" role="status">
            没有匹配的图标，试试更短的关键词。
          </Typography>
        )}
      </Scrollbar>
    </Card>
  )
}
