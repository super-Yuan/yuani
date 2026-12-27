import { ChevronLeft, ChevronRight } from 'lucide-react'
export function QualityPager({
  page,
  pages,
  onPage,
  label,
}: {
  page: number
  pages: number
  onPage: (index: number) => void
  label: string
}) {
  if (pages <= 1) return null
  return (
    <div className="yuani-dq-pager" role="group" aria-label={label}>
      <button type="button" disabled={page <= 0} onClick={() => onPage(page - 1)} aria-label="上一页">
        <ChevronLeft size={16} />
      </button>
      <span aria-live="polite">
        {page + 1} / {pages}
      </span>
      <button type="button" disabled={page + 1 >= pages} onClick={() => onPage(page + 1)} aria-label="下一页">
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
