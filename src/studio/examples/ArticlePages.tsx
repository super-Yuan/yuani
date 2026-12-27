import { useId, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { Badge, Card, Checkbox, Pagination } from '../../lib/Primitives.tsx'

const titles = [
  '用颜色表达状态',
  '让表单报错更清晰',
  '留白的三种尺度',
  '从草稿到原型',
  '建立可复用的栅格',
  '选择合适的图标',
  '用动效解释层级',
  '为键盘设计动线',
  '长列表与虚拟滚动',
  '按钮的禁用时机',
  '设计清晰的空状态',
  '给数字留足空间',
  '当搜索没有结果',
  '调整导航的深度',
  '从阅读顺序开始',
  '移动端的触控范围',
  '文字对比度检查',
  '让用户随时撤销',
  '日历的边界日期',
  '组织筛选条件',
  '多语言下的布局',
  '深色模式的阴影',
  '什么时候用弹窗',
  '表格排序的反馈',
  '让等待有进度',
  '输入框的占位提示',
  '重新思考通知',
  '自动保存的时机',
  '卡片的信息密度',
  '把体验写进规范',
]

export default function ArticlePages() {
  const id = useId()
  const [page, change] = useState(1)
  const [read, mark] = useState<string[]>([])
  const first = (page - 1) * 3
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      .article-pages label { display:flex; align-items:center; gap:12px; min-height:52px; cursor:pointer; padding:6px 2px; }
      .article-pages label + label {border-top:1px solid var(--yuani-border)}
      .article-pages label:has(:checked) {color:var(--yuani-muted);text-decoration:line-through}
      .article-pages label:hover {color:var(--yuani-primary)}
      .article-pages label > span { font-size:12px; color:var(--yuani-muted); font-variant-numeric:tabular-nums }
      @media (prefers-reduced-motion:no-preference) {
        .article-pages label {animation: article-enter var(--yuani-duration-base) var(--yuani-ease-out) backwards;transition:color var(--yuani-duration-fast)}
        .article-pages label:nth-child(2) {animation-delay:32ms}
        .article-pages label:nth-child(3) {animation-delay:64ms}
        @keyframes article-enter {from {opacity:.2;translate:0 5px}}
      }
    `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <BookOpen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>设计周刊</strong>
        <Badge role="status" tone="primary">
          已读 {read.length} / {titles.length}
        </Badge>
      </div>
      <div id={id} className="article-pages" key={page}>
        {titles.slice(first, first + 3).map((title, i) => (
          <label key={title}>
            <span>{String(first + i + 1).padStart(2, '0')}</span>
            {title}
            <Checkbox
              aria-label={'已读' + title}
              style={{ marginLeft: 'auto' }}
              checked={read.includes(title)}
              onChange={(e) =>
                mark(e.target.checked ? [...read, title] : read.filter((item) => item !== title))
              }
            />
          </label>
        ))}
      </div>
      <Pagination
        total={titles.length}
        pageSize={3}
        page={page}
        onChange={change}
        aria-label="周刊分页"
        aria-controls={id}
      />
    </Card>
  )
}
